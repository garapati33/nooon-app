import { countHotels } from "@/actions/workerActions";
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

export async function HotelsCard() {
  const hotels = await countHotels();

  return (
    <Card>
      <CardHeader>
        <CardDescription>Hotels</CardDescription>
        <CardTitle>{hotels[0]}</CardTitle>
      </CardHeader>
      <CardFooter className="gap-4">
        <Link
          href={`/dashboard/worker/hotels`}
          className={cn(
            buttonVariants({ size: "sm" }),
            "ml-auto gap-2 bg-primary",
          )}
        >
          HOTELS
          <ArrowRight />
        </Link>
      </CardFooter>
    </Card>
  );
}
