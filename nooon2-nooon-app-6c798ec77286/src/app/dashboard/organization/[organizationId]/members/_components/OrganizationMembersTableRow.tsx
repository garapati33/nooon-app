"use client";

import { TableCell, TableRow } from "@/components/ui/table";
import { ListOrganizationMembersType } from "../_actions/list-organization-members";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/common/getInitials";
import { useServerAction } from "zsa-react";
import {
  deleteOrganizationMemberAction,
  updateOrganizationMemberAction,
} from "@/actions/organizationMembershipActions";
import { toast } from "sonner";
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
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { MembershipRole } from "@prisma/client";
import { MembershipSelector } from "@/components/MembershipSelector";

type OrganizationMembersTableRowProps = {
  member: ListOrganizationMembersType["members"][0];
  currentUserId: string;
  currentUserRole: MembershipRole;
};

export function OrganizationMembersTableRow(
  props: OrganizationMembersTableRowProps,
) {
  const { member, currentUserId, currentUserRole } = props;

  const { execute: executeDeleteOrganizationMembership } = useServerAction(
    deleteOrganizationMemberAction,
    {
      onSuccess: () => {
        return toast.success("Organization member deleted successfully.");
      },
      onError: ({ err }) => {
        return toast.error(
          `Failed to delete organization member. Reason: ${err.message}`,
        );
      },
    },
  );

  const { execute: executeUpdateOrganizationMembership } = useServerAction(
    updateOrganizationMemberAction,
    {
      onSuccess: () => {
        return toast.success("Organization member role updated successfully.");
      },
      onError: ({ err }) => {
        return toast.error(
          `Failed to update organization member role. Reason: ${err.message}`,
        );
      },
    },
  );

  const onSelectRole = async (role: MembershipRole) => {
    executeUpdateOrganizationMembership({
      organizationId: member.organizationId,
      userId: member.userId,
      role: role,
    });
  };

  const onDelete = async () => {
    await executeDeleteOrganizationMembership({
      organizationId: member.organizationId,
      userId: member.userId,
    });
  };

  const isSelf = member.userId === currentUserId;
  const isAdmin = currentUserRole === "ADMIN";
  const disabled = isSelf || !isAdmin; // cannot edit self, or if not admin

  return (
    <TableRow key={`${member.user.user.id}_${member.updatedAt}`}>
      <TableCell>
        <Avatar>
          <AvatarImage src={member.user.user.avatarUrl} />
          <AvatarFallback>{getInitials(member.user.user.name)}</AvatarFallback>
        </Avatar>
      </TableCell>
      <TableCell>{member.user.user.name}</TableCell>
      <TableCell>{member.user.user.email}</TableCell>
      <TableCell>
        <MembershipSelector
          member={member}
          onSelectRole={onSelectRole}
          disabled={disabled}
        />
      </TableCell>
      <TableCell className="text-right">
        <AlertDialog>
          <AlertDialogTrigger asChild disabled={disabled}>
            <Button variant="ghost" size="icon">
              <Trash2 />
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
