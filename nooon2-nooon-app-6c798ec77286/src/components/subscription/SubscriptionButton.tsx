/* eslint-disable react/no-unescaped-entities */
"use client";

import { Button } from "@/components/ui/button";
import { getStripe } from "@/utils/stripe/client";
import { checkoutWithStripe } from "@/utils/stripe/server";
import { Price, Product } from "@prisma/client";
import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";

import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { createStripePortal } from "@/utils/stripe/server";

interface SubscriptionButtonProps {
  priceId: string;
  hotelId: string;
  children: React.ReactNode;
  checkoutPrice: Price;
  isCurrentPlan?: boolean;
  product: Product;
  currentTier: number;
  currentSubscriptionId: string;
}

export function SubscriptionButton({
  priceId,
  hotelId,
  children,
  checkoutPrice,
  isCurrentPlan,
  product,
  currentTier,
  currentSubscriptionId,
}: SubscriptionButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(false);

  const planTier = product.name.toLowerCase().includes("standard")
    ? 1
    : product.name.toLowerCase().includes("master")
      ? 2
      : 3;

  const getButtonText = () => {
    if (isCurrentPlan) return "Current Plan";
    if (!currentSubscriptionId) return isOnboarding ? "Subscribe" : "Select";
    if (currentTier >= planTier) return "Downgrade";
    return "Upgrade";
  };
  const isOnboarding = pathname?.includes("/onboarding/");
  const isDisabled = isCurrentPlan || (currentTier === 3 && planTier < 3);

  const handleSubscribe = async () => {
    setIsLoading(true);
    try {
      if (currentSubscriptionId && !isOnboarding) {
        const url = await createStripePortal(window.location.pathname);
        if (typeof url === "string" && url.startsWith("http")) {
          window.location.href = url;
        } else {
          router.push(url);
        }
        return;
      }

      const redirectPath = isOnboarding
        ? `/dashboard?onboarding=complete`
        : `/dashboard/subscription?success=true`;

      const { errorRedirect, sessionId } = await checkoutWithStripe(
        checkoutPrice,
        redirectPath,
      );

      if (errorRedirect) {
        router.push(errorRedirect);
        return;
      }

      if (sessionId) {
        const stripe = await getStripe();
        stripe?.redirectToCheckout({ sessionId });
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Button
        onClick={handleSubscribe}
        className="mt-6 h-8 w-40 rounded-full"
        disabled={isLoading || isCurrentPlan}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          getButtonText()
        )}
      </Button>
    </>
  );
}
