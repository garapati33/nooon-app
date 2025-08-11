import { Card, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function BenefitListLoading() {
  return (
    <>
      <Card className="w-72">
        <Skeleton className="h-40 w-full rounded-none" />
        <CardHeader>
          <Skeleton className="h-[18px] md:h-8" />
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-5 w-[200px]" />
        </CardHeader>
      </Card>
      <Card className="w-72">
        <Skeleton className="h-40 w-full rounded-none" />
        <CardHeader>
          <Skeleton className="h-[18px] md:h-8" />
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-5 w-[200px]" />
        </CardHeader>
      </Card>
      <Card className="w-72">
        <Skeleton className="h-40 w-full rounded-none" />
        <CardHeader>
          <Skeleton className="h-[18px] md:h-8" />
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-5 w-[200px]" />
        </CardHeader>
      </Card>
    </>
  );
}
