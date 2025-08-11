import { listAvailableCampaignsForInfluencer } from "@/actions/campaign/influencerCampaignActions";
import { DealStatus } from "@prisma/client";
import DealsTableRow from "./DealsTableRow";

type DealsTableProps = {
  query: string;
  currentPage: number;
  status?: DealStatus;
};

export default async function DealsTable(props: DealsTableProps) {
  const { query, status, currentPage } = props;

  const [campaigns, error] = await listAvailableCampaignsForInfluencer({
    query,
    status,
    currentPage,
  });

  if (error || !campaigns) return null;

  return <DealsTableRow campaigns={campaigns} />;
}
