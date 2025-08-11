import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { type Metadata } from "next";
import { OrganizationTableSkeleton } from "./_components/OrganizationTableSkeleton";
import { Suspense } from "react";
import { PageProps } from "@/lib/types/page-props";
import { OrganizationsTable } from "./_components/OrganizationTable";

export const metadata: Metadata = {
  title: "Organizations",
};

export default async function OrganizationsRootPage({
  searchParams,
}: PageProps<[], { query?: string; page?: string }>) {
  // TODO, LOW PRIO: Implement queries
  const query = searchParams?.query || "";
  const currentPage = Number(searchParams?.page) || 1;

  return (
    <Card className="flex-1">
      <CardHeader>
        <CardTitle>Your Organization</CardTitle>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<OrganizationTableSkeleton />}>
          <OrganizationsTable query={query} currentPage={currentPage} />
        </Suspense>
      </CardContent>
    </Card>
  );
}
