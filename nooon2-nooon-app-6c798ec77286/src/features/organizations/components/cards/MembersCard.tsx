import { countMembers } from "@/actions/organizationActions";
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

type MembersCardProps = {
  organizationId: string;
};

export async function MembersCard(props: MembersCardProps) {
  const { organizationId } = props;

  const [membersCount] = await countMembers({
    organizationId,
  });

  return (
    <Card>
      <CardHeader>
        <CardDescription>Members</CardDescription>
        <CardTitle>{membersCount}</CardTitle>
      </CardHeader>
      <CardFooter className="gap-4">
        <Link
          href={`/dashboard/organization/${organizationId}/members`}
          className={cn(
            buttonVariants({ size: "sm" }),
            "ml-auto gap-2 bg-primary",
          )}
        >
          MEMBERS
          <ArrowRight />
        </Link>
      </CardFooter>
    </Card>
  );
}
