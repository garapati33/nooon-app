import { SearchInput } from "@/components/SearchInput";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/common/utils";
import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { PageProps } from "@/lib/types/page-props";
import { Suspense } from "react";
import {
  OrganizationsWithHotelsCards,
  OrganizationsWithHotelsCardsSkeleton,
} from "./_components/OrganizationsWithHotelsCards";
import { type Metadata } from "next";

export const metadata: Metadata = {
  title: "Hotels",
};

export default async function HotelsRootPage({
  searchParams,
}: PageProps<[], { query?: string; page?: string; organizationId?: string }>) {
  // TODO, LOW PRIO: Implement queries and organization selector.
  const query = searchParams?.query || "";
  const currentPage = Number(searchParams?.page) || 1;
  const organizationId = searchParams?.organizationId || "";

  return (
    <>
      <div className="flex flex-col gap-2 md:flex-row md:gap-4">
        <SearchInput placeholder="Search Hotel" />
        <Link
          href="/dashboard/hotels/new"
          className={cn(buttonVariants(), "gap-2 bg-primary md:ml-auto")}
        >
          ADD NEW HOTEL
          <PlusIcon size={20} color="white" />
        </Link>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>View all hotels.</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            Manage your hotels. Create campaigns, benefits, rooms and gain
            influencers.
          </CardDescription>
        </CardHeader>
      </Card>
      <Suspense fallback={<OrganizationsWithHotelsCardsSkeleton />}>
        <OrganizationsWithHotelsCards />
      </Suspense>
    </>
  );
}
