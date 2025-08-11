import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCurrencySymbol } from "@/lib/common/getCurrencySymbol";
import { cn } from "@/lib/common/utils";
import { Benefit, BenefitToCampaign, UserType } from "@prisma/client";
import Image from "@/components/image";

type ViewCampaignBenefitsProps = {
  benefits: (BenefitToCampaign & { benefit: Benefit })[];
  userType?: UserType;
};

export async function ViewCampaignBenefits(props: ViewCampaignBenefitsProps) {
  const { benefits, userType } = props;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Additional Benefits</CardTitle>
        <CardDescription>Benefits included in the custom deal.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col flex-wrap gap-4 md:flex-row">
        {benefits.map((benefit) => (
          <div
            key={benefit.benefit.id}
            className={cn(
              "relative flex flex-col items-center justify-center gap-2 rounded-lg p-4",
            )}
          >
            <div className="relative size-16 md:size-32">
              <Image
                src={benefit.benefit.imageUrl!}
                alt={benefit.benefit.name}
                fill
                className="rounded-full"
              />
            </div>
            <div>
              <p className="font-semibold">
                {benefit.benefit.name} X {benefit.amount}
              </p>
              {userType !== "INFLUENCER" && (
                <p className="text-center font-medium">
                  {getCurrencySymbol(benefit.benefit.currency)}
                  {benefit.benefit.price}
                </p>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
