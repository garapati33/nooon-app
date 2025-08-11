import { countInfluencers } from "@/actions/workerActions";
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

export async function InfluencerCard() {
  const influencers = await countInfluencers();

  return (
    <Card>
      <CardHeader>
        <CardDescription>Influencers</CardDescription>
        <CardTitle>{influencers[0]}</CardTitle>
      </CardHeader>
      <CardFooter className="gap-4">
        <Link
          href={`/dashboard/worker/influencers`}
          className={cn(
            buttonVariants({ size: "sm" }),
            "ml-auto gap-2 bg-primary",
          )}
        >
          INFLUENCERS
          <ArrowRight />
        </Link>
      </CardFooter>
    </Card>
  );
}
