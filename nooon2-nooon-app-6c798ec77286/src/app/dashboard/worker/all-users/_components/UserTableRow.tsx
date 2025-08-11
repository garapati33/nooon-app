"use client";

import { deleteUserAction } from "@/actions/workerActions";
import {
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TableCell, TableRow } from "@/components/ui/table";
import { AccessStatus, User } from "@prisma/client";

import { Ellipsis } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { useServerAction } from "zsa-react";
import { DeleteUserDialog } from "./DeleteUserDialog";

type UsersTableRowProps = {
  user: User;
};

export function UsersTableRow(props: UsersTableRowProps) {
  const { user } = props;

  const { execute } = useServerAction(deleteUserAction, {
    onSuccess: () => {
      return toast.success("User deleted successfully.");
    },
    onError: ({ err }) => {
      return toast.error(`Failed to delete User. Reason: ${err.message}`);
    },
  });

  const onDelete = async (id: string) => {
    await execute({ userId: id });
  };

  return (
    <TableRow key={user.id}>
      <TableCell>{user.email}</TableCell>
      <TableCell>{user.name}</TableCell>
      <TableCell>{user.createdAt.toDateString()}</TableCell>
      <TableCell>{user.userType}</TableCell>
      <TableCell className="text-right">
        <DeleteUserDialog user={user} onDelete={onDelete} />
      </TableCell>
    </TableRow>
  );
}
