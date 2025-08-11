"use client";

import Link from "next/link";
import { useServerAction } from "zsa-react";
import { deleteHotelAction } from "@/actions/hotel/hotelActions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { Ellipsis } from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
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
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import Image from "@/components/image";
import { ListHotelsForOrganizationType } from "../_actions/list-hotels-for-organization";
import { ListOrganizationsWithHotelsType } from "@/actions/organizationActions";

type HotelTableRowProps = {
  hotel: ListOrganizationsWithHotelsType[0]["hotels"][0];
};

export function HotelTableRow(props: HotelTableRowProps) {
  const { hotel } = props;

  const router = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const { execute } = useServerAction(deleteHotelAction, {
    onSuccess: () => {
      return toast.success("Hotel deleted successfully!");
    },
    onError: ({ err }) => {
      return toast.error(`Something went wrong. Reason: ${err.message}`);
    },
  });

  // To make sure we can still use actions
  const handleRouteChange = () => {
    if (isDropdownOpen || isAlertOpen) return;
    return router.push(`/dashboard/hotel/${hotel.id}/`);
  };

  return (
    <TableRow
      className="cursor-pointer"
      key={hotel.id}
      onClick={handleRouteChange}
    >
      <TableCell className="hidden md:table-cell md:w-40">
        <Image
          height={80}
          width={80}
          alt={hotel.name}
          src={hotel.imageUrl ?? ""}
          className="size-20 rounded-xl border object-cover"
        />
      </TableCell>
      <TableCell className="font-medium">{hotel.name}</TableCell>
      <TableCell className="hidden md:table-cell">
        <Badge variant="secondary">{hotel._count.campaigns}</Badge>
      </TableCell>
      <TableCell className="hidden md:table-cell">
        <Badge variant="secondary">{hotel._count.rooms}</Badge>
      </TableCell>
      <TableCell className="hidden md:table-cell">
        <Badge variant="secondary">{hotel._count.memberships}</Badge>
      </TableCell>
      <TableCell className="text-right">
        <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
          <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Ellipsis />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <Link href={`/dashboard/hotel/${hotel.id}/edit`}>
                <DropdownMenuItem>Edit Hotel</DropdownMenuItem>
              </Link>
              <AlertDialogTrigger className="w-full">
                <DropdownMenuItem>Remove</DropdownMenuItem>
              </AlertDialogTrigger>
            </DropdownMenuContent>
          </DropdownMenu>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete hotel
                from the platform and all of it&apos;s data..
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={async () =>
                  await execute({ id: hotel.id, hotelId: hotel.id })
                }
              >
                Confirm
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </TableCell>
    </TableRow>
  );
}
