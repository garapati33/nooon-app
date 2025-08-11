"use client";

import { TableCell, TableRow } from "@/components/ui/table";
import Link from "next/link";
import Image from "@/components/image";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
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
import { Button } from "@/components/ui/button";
import { Ellipsis } from "lucide-react";
import { getInitials } from "@/lib/common/getInitials";
import { ListInfluencersForWorkersType } from "@/actions/workerActions";
import { useServerAction } from "zsa-react";
import { deleteInfluencerAction } from "@/actions/influencerActions";
import { toast } from "sonner";
import { AccessStatus } from "@prisma/client";

type WorkerInfluencerTableRowProps = {
  influencer: ListInfluencersForWorkersType[0];
  query: string;
  status?: AccessStatus;
  currentPage: number;
};

export function WorkerInfluencerTableRow(props: WorkerInfluencerTableRowProps) {
  const { influencer, query, status, currentPage } = props;

  const { execute } = useServerAction(deleteInfluencerAction, {
    onSuccess: () => {
      return toast.success("Influencer deleted successfully.");
    },
    onError: ({ err }) => {
      return toast.error(`Failed to delete influencer. Reason: ${err.message}`);
    },
  });

  const onDelete = async (id: string) => {
    await execute({ id: id });
  };

  return (
    <TableRow key={influencer.id}>
      <TableCell className="hidden md:table-cell">
        {influencer?.profile_picture ? (
          <div className="h-10 w-10">
            <Image
              src={influencer.profile_picture}
              alt={influencer.user.name}
              fill
              className="rounded-full object-cover"
            />
          </div>
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
            {getInitials(influencer.user.name)}
          </div>
        )}
      </TableCell>
      <TableCell>{influencer.user.name}</TableCell>
      <TableCell>{influencer.status}</TableCell>
      <TableCell className="hidden md:table-cell">
        {influencer.follower_count}
      </TableCell>
      <TableCell className="hidden md:table-cell">
        {influencer.location}
      </TableCell>
      <TableCell className="text-right">
        <AlertDialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Ellipsis />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <Link
                href={{
                  pathname: `/dashboard/worker/influencers/${influencer.id}`,
                  query: { query, status, page: currentPage },
                }}
              >
                <DropdownMenuItem>Edit Profile</DropdownMenuItem>
              </Link>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem>Remove</DropdownMenuItem>
              </AlertDialogTrigger>
            </DropdownMenuContent>
          </DropdownMenu>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete
                influencer from the platform.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => onDelete(influencer.userId)}>
                Confirm
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </TableCell>
    </TableRow>
  );
}
