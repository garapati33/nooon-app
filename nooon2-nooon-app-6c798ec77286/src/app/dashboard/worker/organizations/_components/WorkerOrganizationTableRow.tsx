"use client";

import { TableCell, TableRow } from "@/components/ui/table";
import Link from "next/link";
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
import { Button } from "@/components/ui/button";
import { useServerAction } from "zsa-react";
import { toast } from "sonner";
import { editOrganizationStatusAction } from "@/actions/organizationActions";
import { editOrganizationStatusSchema } from "@/schemas/organizationSchema";
import { z } from "zod";
import { AccessStatus } from "@/utils/db/db";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { ListOrganizationsForWorkersType } from "@/actions/workerActions";

type WorkerOrganizationTableRowProps = {
  organization: ListOrganizationsForWorkersType[0];
};

export function WorkerOrganizationTableRow(
  props: WorkerOrganizationTableRowProps,
) {
  const { organization } = props;
  const [status, setStatus] = useState<AccessStatus | undefined>(undefined);

  const { execute: executeEditOrganizationStatus } = useServerAction(
    editOrganizationStatusAction,
    {
      onSuccess: () => {
        return toast.success("Successfully edited organization status.");
      },
      onError: ({ err }) => {
        return toast.error(
          `Failed to edit organization status. Reason: ${err.message}`,
        );
      },
    },
  );

  const onSubmit = async (
    values: z.infer<typeof editOrganizationStatusSchema>,
  ) => {
    return await executeEditOrganizationStatus({
      ...values,
    });
  };

  return (
    <TableRow key={organization.id}>
      <TableCell className="hidden md:table-cell"></TableCell>
      <TableCell>{organization.name}</TableCell>
      <TableCell className="hidden md:table-cell">
        {organization.description}
      </TableCell>
      <TableCell className="hidden md:table-cell"></TableCell>
      <TableCell className="hidden md:table-cell"></TableCell>
      <TableCell>
        <AlertDialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                {organization.status} <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <AlertDialogTrigger>
                <DropdownMenuItem onClick={() => setStatus("ACCEPTED")}>
                  Accepted
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatus("PENDING")}>
                  Pending
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatus("REJECTED")}>
                  Rejected
                </DropdownMenuItem>
              </AlertDialogTrigger>
            </DropdownMenuContent>
          </DropdownMenu>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                Organization status determines if organization can access the
                platform. Select &apos;Accepted&apos; only after verifying
                organization&apos;s information. Select &apos;Rejected&apos;
                only if the organization is not allowed on the platform.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={async () =>
                  await onSubmit({
                    id: organization.id,
                    status: status,
                  })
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
