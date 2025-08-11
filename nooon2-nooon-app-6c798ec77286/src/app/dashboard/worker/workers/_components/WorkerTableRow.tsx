"use client";

import { deleteWorkerAction, ListWorkersType } from "@/actions/workerActions";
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
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useServerAction } from "zsa-react";

type WorkerTableRowProps = {
  worker: ListWorkersType[0];
  userId: string;
  isOnlyUser: boolean;
};

export function WorkerTableRow(props: WorkerTableRowProps) {
  const { worker, userId, isOnlyUser } = props;

  const { execute: executeDelete } = useServerAction(deleteWorkerAction, {
    onSuccess: () => {
      return toast.success("Nooon worker deleted successfully.");
    },
    onError: ({ err }) => {
      return toast.error(
        `Failed to delete nooon worker. Reason: ${err.message}`,
      );
    },
  });

  const onDelete = async (userId: string) => {
    await executeDelete({
      userId: userId,
    });
  };

  return (
    <TableRow key={worker.id}>
      <TableCell className="hidden md:table-cell">
        <Avatar>
          <AvatarImage src={worker.user.avatarUrl} />
          <AvatarFallback>{getInitials(worker.user.name)}</AvatarFallback>
        </Avatar>
      </TableCell>
      <TableCell>{worker.user.name}</TableCell>
      <TableCell>{worker.user.email}</TableCell>
      {!isOnlyUser && (
        <TableCell className="text-right">
          {worker.user.id !== userId && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Trash2 />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete
                    worker from the platform.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => onDelete(worker.userId)}>
                    Confirm
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </TableCell>
      )}
    </TableRow>
  );
}
