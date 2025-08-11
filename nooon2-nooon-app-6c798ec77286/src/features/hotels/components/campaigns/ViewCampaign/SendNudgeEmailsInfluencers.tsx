"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Mail, Send } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useServerAction } from "zsa-react";
import { 
  sendNudgeEmails, 
  getInfluencersWithoutApplicationCount 
} from "@/actions/campaign/workerCampaignActions";

interface SendNudgeEmailsProps {
  campaignId: string;
  hotelName: string;
}

export function SendNudgeEmails({ campaignId, hotelName }: SendNudgeEmailsProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [influencerCount, setInfluencerCount] = useState<number>(0);

  // Get count of influencers without applications
  const { execute: getCount, isPending: isCountLoading } = useServerAction(
    getInfluencersWithoutApplicationCount,
    {
      onSuccess: (result) => {
        setInfluencerCount(result.data);
      },
      onError: ({ err }) => {
        toast.error(`Failed to get influencer count: ${err.message}`);
      },
    }
  );

  // Send nudge emails
  const { execute: sendEmails, isPending: isSending } = useServerAction(
    sendNudgeEmails,
    {
      onSuccess: (result) => {
        setDialogOpen(false);
        toast.success(
          `Successfully sent ${result.data.emailsSent} nudge emails!`,
          {
            description: `Emails sent to: ${result.data.influencerNames.join(", ")}`,
          }
        );
        // Refresh the count
        getCount({ campaignId });
      },
      onError: ({ err }) => {
        toast.error(`Failed to send nudge emails: ${err.message}`);
      },
    }
  );

  // Get initial count when component mounts
  useEffect(() => {
    getCount({ campaignId });
  }, [campaignId, getCount]);

  const handleSendEmails = () => {
    sendEmails({ campaignId, hotelName });
  };

  // Don't show button if no influencers needs nudging
  if (influencerCount === 0) {
    return null;
  }

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Mail className="h-4 w-4" />
          Send Nudge Emails ({influencerCount})
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Send Nudge Emails
          </DialogTitle>
          <DialogDescription>
            Send reminder emails to {influencerCount} influencer{influencerCount !== 1 ? 's' : ''} who have received deals but haven&apos;t applied yet for this campaign.
          </DialogDescription>
        </DialogHeader>
       
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost" disabled={isSending}>
              Cancel
            </Button>
          </DialogClose>
          <Button 
            onClick={handleSendEmails} 
            disabled={isSending || isCountLoading}
            className="gap-2"
          >
            {isSending ? (
              <>Sending...</>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Send {influencerCount} Email{influencerCount !== 1 ? 's' : ''}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}