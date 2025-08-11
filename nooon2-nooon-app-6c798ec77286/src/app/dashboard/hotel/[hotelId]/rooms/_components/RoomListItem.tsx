"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { cn } from "@/lib/common/utils";
import { HotelRoom } from "@/utils/db/db";
import { AlignJustify } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useServerAction } from "zsa-react";
import { deleteHotelRoomAction } from "@/actions/hotel/hotelRoomActions";
import { toast } from "sonner";
import { getCurrencySymbol } from "@/lib/common/getCurrencySymbol";
import Image from "@/components/image";

type RoomListItemProps = {
  room: HotelRoom;
};

export function RoomListItem(props: RoomListItemProps) {
  const { room } = props;
  const [isOpen, setIsOpen] = useState(false);

  const { execute } = useServerAction(deleteHotelRoomAction, {
    onSuccess: () => {
      return toast.success("Hotel room deleted successfully.");
    },
    onError: ({ err }) => {
      return toast.error(`Failed to delete hotel room. Reason: ${err.message}`);
    },
  });

  return (
    <AlertDialog>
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
                <span className="sr-only">Toggle hotel quick actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <Link
                href={`/dashboard/hotel/${room.hotelId}/rooms/${room.id}/edit`}
              >
                <DropdownMenuItem>Edit</DropdownMenuItem>
              </Link>
              <AlertDialogTrigger className="w-full">
                <DropdownMenuItem>Remove</DropdownMenuItem>
              </AlertDialogTrigger>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="h-40 w-full">
          <Image
            fill
            src={room.imageUrl[0] ?? ""}
            alt="Image of hotel"
            className="h-40 w-full rounded-none"
          />
        </div>
        <Link href={`/dashboard/hotel/${room.hotelId}/rooms/${room.id}/edit`}>
          <CardHeader>
            <div className="flex w-full justify-between">
              <CardTitle className="truncate">{room.name}</CardTitle>
            </div>
            <CardDescription>
              {getCurrencySymbol(room.currency)}
              {room.pricePerNight} / night
            </CardDescription>
          </CardHeader>
        </Link>
      </Card>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete hotel
            room.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={async () =>
              await execute({ id: room.id, hotelId: room.hotelId })
            }
          >
            Confirm
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
