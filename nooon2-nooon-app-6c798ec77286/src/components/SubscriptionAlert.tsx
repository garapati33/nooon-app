/* eslint-disable react/no-unescaped-entities */
"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { createStripePortal } from "@/utils/stripe/server";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";

interface SubscriptionAlertProps {
  title: string;
  description: string;
  show: boolean;
  hotelId: string;
  currentUsage?: {
    used: number;
    limit: number | string;
    unit: string;
  };
  customPlan?: boolean;
}

export function SubscriptionAlert({
  title,
  description,
  show,
  hotelId,
  currentUsage,
  customPlan,
}: SubscriptionAlertProps) {
  const router = useRouter();

  const handleUpgrade = () => {
    router.push(`/dashboard/hotel/${hotelId}/subscription`);
  };

  if (!show) return null;

  return (
    <Alert variant="destructive" className="mb-4">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="flex items-center justify-between">
        <span>
          {currentUsage ? (
            <>
              You've used {currentUsage.used} of {currentUsage.limit}{" "}
              {currentUsage.unit} this month.{" "}
            </>
          ) : null}
          {description}
        </span>
        {!customPlan && (
          <Button
            variant="outline"
            className="ml-4 bg-white hover:bg-white/90"
            onClick={handleUpgrade}
          >
            Upgrade Now
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
