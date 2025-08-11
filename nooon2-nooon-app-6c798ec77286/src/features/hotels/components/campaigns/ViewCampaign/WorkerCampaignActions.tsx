import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SetCampaignStatus } from "./SetCampaignStatus";
import { CampaignStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";

type WorkerCampaignActionsProps = {
  campaignId: string;
  campaignStatus: CampaignStatus;
  dealId?: string;
};

//TODO: Add ability for workers to delete campaign here?
export function WorkerCampaignActions(props: WorkerCampaignActionsProps) {
  const { campaignId, campaignStatus, dealId } = props;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Admin Actions</CardTitle>
        <CardDescription>
          Here you can manage the campaign status. You can not undo these
          actions.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex gap-2">
        {campaignStatus === "AWAITING_BOOKING" && (
          <SetCampaignStatus
            campaignId={campaignId}
            status="BOOKED"
            dealId={dealId}
          />
        )}
        {campaignStatus === "BOOKED" && (
          <>
            <Button variant="secondary" disabled>
              BOOKED
            </Button>
            <SetCampaignStatus
              campaignId={campaignId}
              dealId={dealId}
              status="COMPLETED"
            />
          </>
        )}
        {campaignStatus === "COMPLETED" && (
          <>
            <Button variant="secondary" disabled>
              BOOKED
            </Button>
            <Button variant="secondary" disabled>
              COMPLETED
            </Button>{" "}
          </>
        )}
        {/* <SetCampaignStatus campaignId={campaignId} status="CANCELED" /> */}
      </CardContent>
    </Card>
  );
}
