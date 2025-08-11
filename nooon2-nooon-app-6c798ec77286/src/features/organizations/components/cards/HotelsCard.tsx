import { countHotels } from "@/actions/organizationActions";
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

type HotelsCardProps = {
  organizationId: string;
};

export async function HotelsCard(props: HotelsCardProps) {
  const { organizationId } = props;

  const [hotels] = await countHotels({ organizationId });

  return (
    <Card>
      <CardHeader>
        <CardDescription>Hotels</CardDescription>
        <CardTitle>{hotels}</CardTitle>
      </CardHeader>
      <CardFooter className="gap-4">
        <Link
          href={"/dashboard/hotels"}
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
