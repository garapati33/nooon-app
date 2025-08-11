import { countOrganizations } from "@/actions/workerActions";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/common/utils";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export async function OrganizationsCard() {
  const organizations = await countOrganizations();

  return (
    <Card>
      <CardHeader>
        <CardDescription>Organizations</CardDescription>
        <CardTitle>{organizations[0]}</CardTitle>
      </CardHeader>
      <CardFooter className="gap-4">
        <Link
          href={`/dashboard/worker/organizations`}
          className={cn(
            buttonVariants({ size: "sm" }),
            "ml-auto gap-2 bg-primary",
          )}
        >
          ORGANIZATIONS
          <ArrowRight />
        </Link>
      </CardFooter>
    </Card>
  );
}
