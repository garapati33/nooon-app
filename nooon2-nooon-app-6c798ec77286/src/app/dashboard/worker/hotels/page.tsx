import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Suspense } from "react";
import HotelTable from "./_components/HotelTable";
import { DashboardCardSkeleton } from "@/components/DashboardCardSkeleton";
import { getHotels } from "@/actions/workerActions";
import { Hotel } from "@prisma/client";

export default async function HotelsListPage() {
  const [hotels] = await getHotels();

  return (
    <div className="p-4">
      <Suspense fallback={<DashboardCardSkeleton />}>
        <HotelTable hotels={hotels || []} />
      </Suspense>
    </div>
  );
}
