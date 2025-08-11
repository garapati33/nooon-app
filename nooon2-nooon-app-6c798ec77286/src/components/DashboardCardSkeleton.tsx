import { Card, CardFooter, CardHeader } from "./ui/card";
import { Skeleton } from "./ui/skeleton";

export function DashboardCardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-6 w-12" />
      </CardHeader>
      <CardFooter>
        <Skeleton className="h-9 w-full" />
      </CardFooter>
    </Card>
  );
}
