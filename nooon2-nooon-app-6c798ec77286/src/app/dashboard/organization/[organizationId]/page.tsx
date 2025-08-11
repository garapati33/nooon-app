import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Hourglass } from "lucide-react";
import { type PageProps } from "@/lib/types/page-props";
import { getOrganization } from "@/actions/organizationActions";
import { Suspense } from "react";
import { HotelsCard } from "@/features/organizations/components/cards/HotelsCard";
import { MembersCard } from "@/features/organizations/components/cards/MembersCard";
import { DashboardCardSkeleton } from "@/components/DashboardCardSkeleton";

export default async function OrganizationIdPage({
  params,
}: PageProps<["organizationId"]>) {
  const { organizationId } = params;
  const [organization, error] = await getOrganization({
    organizationId,
  });

  if (error && error.message === "Organization awaiting approval.") {
    return (
      <div className="text-center">
        <Card>
          <CardHeader className="flex flex-col items-center">
            <Hourglass size={40} className="mb-5 mt-5" />
            <CardTitle>Thank you for joining Nooon!</CardTitle>
          </CardHeader>
          <CardContent className="mb-10">
            Just a moment! Your organization is being verified by Nooon. You can
            soon access the platform and start creating campaigns.
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!organization || error) return null;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Dashboard - {organization.name}</CardTitle>
          <CardDescription>{organization.description}</CardDescription>
        </CardHeader>
      </Card>
      <div className="grid grid-cols-4 gap-4">
        <Suspense fallback={<DashboardCardSkeleton />}>
          <HotelsCard organizationId={organizationId} />
        </Suspense>
        <Suspense fallback={<DashboardCardSkeleton />}>
          <MembersCard organizationId={organizationId} />
        </Suspense>
      </div>
    </>
  );
}
