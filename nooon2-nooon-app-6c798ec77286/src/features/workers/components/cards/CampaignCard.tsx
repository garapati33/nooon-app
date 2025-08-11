import { countCampaigns } from "@/actions/workerActions";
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

export async function CampaignCard() {
  const campaigns = await countCampaigns();

  return (
    <Card>
      <CardHeader>
        <CardDescription>Campaigns</CardDescription>
        <CardTitle>{campaigns[0]}</CardTitle>
      </CardHeader>
      <CardFooter className="gap-4">
        <Link
          href={`/dashboard/worker/campaigns`}
          className={cn(
            buttonVariants({ size: "sm" }),
            "ml-auto gap-2 bg-primary",
          )}
        >
          CAMPAIGNS
          <ArrowRight />
        </Link>
      </CardFooter>
    </Card>
  );
}
