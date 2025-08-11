import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Suspense } from "react";
import { CampaignCard } from "../../../features/workers/components/cards/CampaignCard";
import { InfluencerCard } from "@/features/workers/components/cards/InfluencersCard";
import { OrganizationsCard } from "@/features/workers/components/cards/OrganizationsCard";
import { DashboardCardSkeleton } from "@/components/DashboardCardSkeleton";
import { getCurrentWorker } from "@/actions/workerActions";
import { HotelsCard } from "@/features/workers/components/cards/HotelCard";
export default async function WorkersRootPage() {
  const [worker, error] = await getCurrentWorker();

  if (!worker || error) return null;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Hello, {worker.user.name}</CardTitle>
          <CardDescription>Statistics for today:</CardDescription>
        </CardHeader>
      </Card>
      <div className="grid grid-cols-3 gap-4">
        <Suspense fallback={<DashboardCardSkeleton />}>
          <CampaignCard />
        </Suspense>
        <Suspense fallback={<DashboardCardSkeleton />}>
          <InfluencerCard />
        </Suspense>
        <Suspense fallback={<DashboardCardSkeleton />}>
          <HotelsCard />
        </Suspense>
        <Suspense fallback={<DashboardCardSkeleton />}>
          <OrganizationsCard />
        </Suspense>
      </div>
    </>
  );
}
