import { countDeals } from "@/actions/influencerActions";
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

export async function DealsCard() {
  const [deals] = await countDeals();

  return (
    <Card>
      <CardHeader>
        <CardDescription>Deals</CardDescription>
        <CardTitle>{deals}</CardTitle>
      </CardHeader>
      <CardFooter className="gap-4">
        <Link
          href={`/dashboard/influencer/deals`}
          className={cn(
            buttonVariants({ size: "sm" }),
            "ml-auto gap-2 bg-primary",
          )}
        >
          DEALS
          <ArrowRight />
        </Link>
      </CardFooter>
    </Card>
  );
}
