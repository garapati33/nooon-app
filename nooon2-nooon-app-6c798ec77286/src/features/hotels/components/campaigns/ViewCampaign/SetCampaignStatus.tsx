"use client";

import { useState } from "react";
import { setCampaignStatus } from "@/actions/campaign/workerCampaignActions";
import { Button } from "@/components/ui/button";
import { CampaignStatus } from "@prisma/client";
import { toast } from "sonner";
import { useServerAction } from "zsa-react";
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

type SetCampaignStatusProps = {
  campaignId: string;
  status: CampaignStatus;
  dealId?: string;
};

export function SetCampaignStatus(props: SetCampaignStatusProps) {
  const { campaignId, status, dealId } = props;

  const [isConfirmOpen, setIsConfirmOpen] = useState<boolean>(false);

  const { execute, isPending } = useServerAction(setCampaignStatus, {
    onSuccess: () => {
      setIsConfirmOpen(false);
      return toast.success("Campaign status updated successfully!");
    },
    onError: ({ err }) => {
      return toast.error(`Something went wrong. Reason: ${err.message}`);
    },
  });

  const onSubmit = async () => {
    await execute({
      campaignId,
      campaignStatus: status,
      ...(dealId && { dealId }),
    });
  };

  return (
    <>
      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Are you sure to change the status to {status}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={onSubmit}
              disabled={isPending}
              className="bg-primary"
            >
              {isPending ? "Changing status..." : "Change status"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Button
        onClick={() => setIsConfirmOpen(true)}
        disabled={isPending}
        variant="outline"
      >
        SET: {status}
      </Button>
    </>
  );
}
