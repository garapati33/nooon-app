import { SearchInput } from "@/components/SearchInput";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Pagination from "@/components/Pagination";
import { PageProps } from "@/lib/types/page-props";
import { OrganizationMembersTable } from "./_components/OrganizationMembersTable";
import { Suspense } from "react";
import { countOrganizationMembers } from "./_actions/list-organization-members";
import { OrganizationMembersTableSkeleton } from "./_components/OrganizationMembersTableSkeleton";
import {
  NewOrganizationMemberDialog,
  NewOrganizationMemberDialogFallback,
} from "./_components/NewOrganizationMemberDialog";

export default async function OrganizationMembersPage({
  params,
  searchParams,
}: PageProps<["organizationId"], { query?: string; page?: string }>) {
  const currentPage = Number(searchParams?.page) || 1;
  const query = searchParams?.query || "";

  const [totalPages] = await countOrganizationMembers({
    organizationId: params.organizationId,
    query,
  });

  return (
    <>
      {/* Filters, Query Params */}
      <div className="flex flex-col gap-2 md:flex-row md:gap-4">
        <SearchInput placeholder="Search Member" className="min-w-40" />
        <Suspense
          key={params.organizationId}
          fallback={<NewOrganizationMemberDialogFallback />}
        >
          <NewOrganizationMemberDialog organizationId={params.organizationId} />
        </Suspense>
      </div>

      {/* Members */}
      <Card className="flex-1">
        <CardHeader>
          <CardTitle>View All Organization Members</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            If you&apos;re an admin you can add, delete and change membership
            levels of all members of the hotel. Members can only view the member
            list.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense
            fallback={<OrganizationMembersTableSkeleton />}
            key={query + currentPage + params.organizationId}
          >
            <OrganizationMembersTable
              organizationId={params.organizationId}
              currentPage={currentPage}
              query={query}
            />
          </Suspense>
        </CardContent>
        <CardFooter>
          <Pagination currentPage={currentPage} totalPages={totalPages || 1} />
        </CardFooter>
      </Card>
    </>
  );
}
