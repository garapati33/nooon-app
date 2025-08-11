"use client";
import { Product, Price } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/common/utils";
import { SubscriptionButton } from "@/components/subscription/SubscriptionButton";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { getUserSubscription } from "@/utils/stripe/subscription";
import { handleOnboardingSkip } from "@/actions/onboardingActions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../ui/alert-dialog";

interface PlanFeature {
  text: string;
  included: boolean;
}

interface ProductMetadata {
  campaign?: string;
  analytics?: string;
  benefit?: string;
  influencer?: string;
  rooms?: string;
  prices?: any;
  [key: string]: any;
}

export interface ProductWithMetadata extends Product {
  metadata: ProductMetadata;
  prices: Price[];
}

interface SubscriptionPlanProps {
  name: string;
  description: string;
  price: number;
  interval: "month" | "year";
  features: PlanFeature[];
  priceId: string;
  hotelId: string;
  isOnboarding?: boolean;
  className?: string;
  checkoutPrice: Price;
  product: ProductWithMetadata;
  currentTier: number;
  currentSubscriptionId: string;
}

interface SubscriptionPlansProps {
  products: (ProductWithMetadata & { prices: Price[] })[];
  isOnboarding?: boolean;
  hotelId: string;
  currentSubscription?: Awaited<ReturnType<typeof getUserSubscription>>;
}

const PlanCard = ({
  name,
  description,
  price,
  interval,
  features,
  priceId,
  checkoutPrice,
  hotelId,
  isOnboarding,
  className,
  isCurrentPlan,
  product,
  currentTier,
  currentSubscriptionId,
}: SubscriptionPlanProps & { isCurrentPlan?: boolean }) => (
  <div
    className={cn(
      "relative rounded-[20px] border border-gray-200 bg-white p-4",
      className,
    )}
  >
    <div className="space-y-2">
      <div>
        <h3 className="text-sm font-semibold">{name}</h3>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </div>

      <div className="flex items-baseline gap-1 py-2">
        <span className="text-2xl font-bold sm:text-3xl">{price}€</span>
        <span className="text-xs text-muted-foreground">/{interval}</span>
      </div>
      <div className="flex justify-center">
        <SubscriptionButton
          priceId={priceId}
          hotelId={hotelId}
          isCurrentPlan={isCurrentPlan}
          checkoutPrice={checkoutPrice}
          product={product}
          currentTier={currentTier}
          currentSubscriptionId={currentSubscriptionId}
        >
          <span className="text-xs">
            {isOnboarding
              ? "Subscribe"
              : isCurrentPlan
                ? "Current Plan"
                : "Upgrade"}
          </span>
        </SubscriptionButton>
      </div>
    </div>

    <Separator className="my-4" />

    <ul className="space-y-2">
      {features.map((feature, index) => (
        <li key={index} className="flex items-start gap-1.5">
          <span className="text-xs text-primary">✓</span>
          <span className="text-xs leading-tight">{feature.text}</span>
        </li>
      ))}
    </ul>
  </div>
);

const GroupFunctionalityCard = () => (
  <div className="flex h-fit flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-8">
    <div>
      <h3 className="text-xl font-semibold">Group functionality</h3>
      <p className="mt-2 text-sm text-muted-foreground">
        If you are looking to manage more than one hotel through our platform
        please contact sales and we will get you set up and build a custom
        pricing for you
      </p>
    </div>
    <Button className="mt-8 w-full rounded-full bg-primary">Book a call</Button>
  </div>
);

export function SubscriptionPlans({
  products,
  isOnboarding = false,
  hotelId,
  currentSubscription,
}: SubscriptionPlansProps) {
  const router = useRouter();
  const [isYearly, setIsYearly] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const sortedProducts = [...products]
    .filter((product) => product.metadata.app)
    .sort((a, b) => {
      const order: Record<string, number> = {
        Standard: 1,
        Master: 2,
        Superior: 3,
      };

      const aName = a.name.split(" ")[0];
      const bName = b.name.split(" ")[0];

      return (order[aName] || 999) - (order[bName] || 999);
    });

  const getCurrentTier = () => {
    if (!currentSubscription?.price?.product?.name) return null;
    const name = currentSubscription.price.product.name.toLowerCase();
    return name.includes("standard")
      ? 1
      : name.includes("master")
        ? 2
        : name.includes("superior")
          ? 3
          : null;
  };

  const currentTier = getCurrentTier();

  const handleSkip = async () => {
    setIsLoading(true);
    try {
      await handleOnboardingSkip();
      router.push("/dashboard/hotels");
    } catch (error) {
      console.error("Error skipping subscription:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid auto-rows-auto grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-4">
        {sortedProducts.map((product) => {
          const isCurrentPlan =
            currentSubscription?.price?.productId === product.id;

          const features = [
            {
              text: `${product.metadata.campaign || "N/A"} campaigns per month`,
              included: true,
            },
            {
              text: `${product.metadata.analytics || "N/A"} analytics`,
              included: true,
            },
            {
              text: `${product.metadata.benefit || "N/A"} benefits`,
              included: true,
            },
            { text: `${product.metadata.room || "N/A"} rooms`, included: true },
            ...(product.name.includes("Master") ||
            product.name.includes("Superior")
              ? [
                  { text: "Content leasing", included: true },
                  { text: "Faster matching", included: true },
                  { text: "Website plug in", included: true },
                ]
              : []),
            ...(product.name.includes("Superior")
              ? [
                  { text: "Priority matching", included: true },
                  {
                    text: "Influencer strategy consulting 1hr",
                    included: true,
                  },
                ]
              : []),
          ];

          return (
            <div key={product.id} className="col-span-1">
              <PlanCard
                name={product.name}
                description={product.description || ""}
                price={
                  isYearly
                    ? (product.prices?.find((p) => p.interval === "year")
                        ?.unitAmount ?? 0) / 100
                    : (product.prices?.find((p) => p.interval === "month")
                        ?.unitAmount ?? 0) / 100
                }
                checkoutPrice={
                  isYearly
                    ? product.prices?.find((p) => p.interval === "year") ||
                      product.prices?.[0]
                    : product.prices?.find((p) => p.interval === "month") ||
                      product.prices?.[0]
                }
                interval={isYearly ? "year" : "month"}
                features={features}
                priceId={
                  isYearly
                    ? product.prices?.find((p) => p.interval === "year")?.id ||
                      ""
                    : product.prices?.find((p) => p.interval === "month")?.id ||
                      ""
                }
                hotelId={hotelId}
                isCurrentPlan={isCurrentPlan}
                isOnboarding={isOnboarding}
                product={product}
                currentTier={currentTier || 0}
                currentSubscriptionId={currentSubscription?.id || ""}
              />
            </div>
          );
        })}

        {isOnboarding && (
          <div className="col-span-1">
            <GroupFunctionalityCard />
          </div>
        )}
      </div>

      <div className="flex flex-col items-center space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            20% discount on yearly
          </span>
          <Switch
            checked={isYearly}
            onCheckedChange={setIsYearly}
            className="data-[state=checked]:bg-primary"
          />
          <span className="text-xs font-medium">Yearly</span>
        </div>

        {isOnboarding && (
          <>
            <div className="flex gap-4">
              {/* <Button
                onClick={handleSkip}
                variant="outline"
                className="rounded-full px-8"
                disabled={isLoading}
              >
                {isLoading ? "Processing..." : "Skip Subscription"}
              </Button> */}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="rounded-full px-8"
                    disabled={isLoading}
                  >
                    {isLoading ? "Processing..." : "Skip Subscription"}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Continue with Free Plan?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      You can create and publish one campaign for free. To
                      unlock additional campaigns, upgrade your subscription.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleSkip}>
                      Continue
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              <Button variant="outline" className="rounded-full px-8">
                book a consultation
              </Button>
            </div>

            <p className="max-w-[800px] text-center text-sm text-muted-foreground">
              You can choose a subscription plan later and book a consultation
              call with us to discuss what would be the best plan for your
              establishment
            </p>
          </>
        )}
      </div>
    </div>
  );
}
