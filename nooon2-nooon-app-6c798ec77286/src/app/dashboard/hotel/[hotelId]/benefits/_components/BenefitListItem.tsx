"use client";

import Link from "next/link";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Benefit } from "@prisma/client";
import { useServerAction } from "zsa-react";
import { deleteBenefitAction } from "@/actions/hotel/hotelBenefitActions";
import { toast } from "sonner";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { AlignJustify } from "lucide-react";
import { cn } from "@/lib/common/utils";
import { getCurrencySymbol } from "@/lib/common/getCurrencySymbol";
import Image from "@/components/image";

type BenefitListItemProps = {
  benefit: Benefit;
};

export function BenefitListItem(props: BenefitListItemProps) {
  const { benefit } = props;
  const [isOpen, setIsOpen] = useState(false);

  const { execute } = useServerAction(deleteBenefitAction, {
    onSuccess: () => {
      return toast.success("Benefit deleted successfully!");
    },
    onError: ({ err }) => {
      return toast.error(`Error in deleting benefit. Reason: ${err.message}`);
    },
  });

  const [isAlertOpen, setIsAlertOpen] = useState(false);

  return (
    <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
      <Card className="group relative w-72 cursor-pointer overflow-hidden transition-all duration-150 hover:bg-gray-50">
        <div
          className={cn(
            "opacity-0 group-hover:opacity-100",
            isOpen ? "opacity-100" : "",
          )}
        >
          <DropdownMenu onOpenChange={setIsOpen}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="secondary"
                size="icon"
                className="absolute right-2 top-2 rounded-full focus-visible:hidden"
              >
                <AlignJustify className="h-5 w-5" />
                <span className="sr-only">Toggle benefit quick actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <Link
                href={`/dashboard/hotel/${benefit.hotelId}/benefits/${benefit.id}/edit`}
              >
                <DropdownMenuItem>Edit</DropdownMenuItem>
              </Link>
              <AlertDialogTrigger className="w-full">
                <DropdownMenuItem>Remove</DropdownMenuItem>
              </AlertDialogTrigger>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="h-40">
          <Image
            src={benefit.imageUrl ?? ""}
            alt={benefit.name}
            fill
            className="h-40 w-full rounded-none"
          />
        </div>
        <Link
          href={`/dashboard/hotel/${benefit.hotelId}/benefits/${benefit.id}/edit`}
        >
          <CardHeader>
            <div className="flex w-full justify-between">
              <CardTitle className="truncate">{benefit.name}</CardTitle>
            </div>
            <CardDescription>
              {getCurrencySymbol(benefit.currency)}
              {benefit.price} / night
            </CardDescription>
            <CardDescription className="truncate">
              {benefit.description}
            </CardDescription>
          </CardHeader>
        </Link>
      </Card>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete benefit
            from the hotel.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={async () =>
              await execute({ id: benefit.id, hotelId: benefit.hotelId })
            }
          >
            Confirm
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
