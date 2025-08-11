import { CampaignStatus, DealStatus } from "@prisma/client";

export const campaignStatusStepsWithLabels = [
  { value: CampaignStatus.INTERNAL, label: "New" },
  { value: CampaignStatus.MATCHING, label: "Matching" },
  { value: CampaignStatus.AWAITING_BOOKING, label: "Awaiting Booking" },
  { value: CampaignStatus.BOOKED, label: "Booked" },
  { value: CampaignStatus.COMPLETED, label: "Completed" },
];

export const dealStatusStepsWithLabels = [
  { value: DealStatus.PROPOSED, label: "Proposed" },
  { value: DealStatus.ACCEPTED, label: "Accepted" },
  { value: DealStatus.COMPLETED, label: "Completed" },
];
