import { listOrganizationsWithHotels } from "@/actions/organizationActions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { HotelTable } from "./HotelTable";
import { Skeleton } from "@/components/ui/skeleton";

// TODO, LOW PRIO: Current implementation doesn't work for multiple organizations
export async function OrganizationsWithHotelsCards() {
  const [orgsAndHotels, error] = await listOrganizationsWithHotels({
    currentPage: 1, // Not used
    query: "", // Not used
  });

  if (!orgsAndHotels || error) return null;

  // Current implementation doesn't work for multiple organizations
  if (orgsAndHotels.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="mb-1">No Organization.</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            Create an organization to start using Nooon!
          </CardDescription>
        </CardHeader>
        <CardContent></CardContent>
      </Card>
    );
  }

  // Current implementation doesn't work for multiple organizations
  // if (orgsAndHotels[0]?.status === "PENDING") {
  //   return (
  //     <div className="text-center">
  //        <Card>
  //       <Subscriptions products={products} />
  //     </Card>
  //     </div>
  //   );
  // }

  // Current implementation doesn't work for multiple organizations
  if (orgsAndHotels[0].hotels.length === 0)
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Hotels</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            Start by creating a new hotel.
          </CardDescription>
        </CardHeader>
      </Card>
    );

  // If organization exists
  return (
    <>
      {orgsAndHotels?.map((org) => (
        <Card key={org.id}>
          <CardHeader>
            <CardTitle>{org.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <HotelTable hotels={org.hotels} />
          </CardContent>
        </Card>
      ))}
    </>
  );
}

// For the fallback used in <Suspense>
export function OrganizationsWithHotelsCardsSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-[18px] w-1/2 md:h-8" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-[300px]" />
      </CardContent>
    </Card>
  );
}
