"use client";

import {
  ListHotelMembersType,
  deleteHotelMembershipAction,
  updateHotelMemberAction,
} from "@/actions/hotel/hotelMembershipActions";
import { MembershipSelector } from "@/components/MembershipSelector";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { getInitials } from "@/lib/common/getInitials";
import { MembershipRole } from "@prisma/client";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useServerAction } from "zsa-react";

type HotelMemberTableRowProps = {
  member: ListHotelMembersType["members"][0];
  currentUserId: string;
  currentUserRole: MembershipRole;
};

export function HotelMemberTableRow(props: HotelMemberTableRowProps) {
  const { member, currentUserId, currentUserRole } = props;

  const { execute: executeDeleteHotelMembership } = useServerAction(
    deleteHotelMembershipAction,
    {
      onSuccess: () => {
        return toast.success("Hotel member deleted successfully.");
      },
      onError: ({ err }) => {
        return toast.error(
          `Failed to delete hotel member. Reason: ${err.message}`,
        );
      },
    },
  );

  const { execute: executeUpdateHotelMembership } = useServerAction(
    updateHotelMemberAction,
    {
      onSuccess: () => {
        return toast.success("Hotel member role updated successfully.");
      },
      onError: ({ err }) => {
        return toast.error(
          `Failed to update hotel member role. Reason: ${err.message}`,
        );
      },
    },
  );

  const isSelf = member.userId === currentUserId;
  const isAdmin = currentUserRole === "ADMIN";
  const disabled = isSelf || !isAdmin; // cannot edit self, or if not admin

  const onUpdateRole = async (role: MembershipRole) => {
    if (disabled) return;
    await executeUpdateHotelMembership({
      hotelId: member.hotelId,
      userId: member.userId,
      role,
    });
  };

  const onDelete = async () => {
    if (disabled) return;
    await executeDeleteHotelMembership({
      hotelId: member.hotelId,
      userId: member.userId,
    });
  };

  return (
    <TableRow key={member.userId}>
      <TableCell className="hidden md:table-cell">
        <Avatar>
          <AvatarImage src={member.user.user.avatarUrl} />
          <AvatarFallback>{getInitials(member.user.user.name)}</AvatarFallback>
        </Avatar>
      </TableCell>
      <TableCell>{member.user.user.name}</TableCell>
      <TableCell className="hidden md:table-cell">
        {member.user.user.email}
      </TableCell>
      <TableCell>
        <MembershipSelector
          member={member}
          onSelectRole={onUpdateRole}
          disabled={disabled}
        />
      </TableCell>
      <TableCell className="text-right">
        <AlertDialog>
          <AlertDialogTrigger asChild disabled={disabled}>
            <Button variant="ghost" size="icon">
              <Trash2 size={20} />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete
                membership from selected user.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction disabled={disabled} onClick={onDelete}>
                Confirm
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </TableCell>
    </TableRow>
  );
}
