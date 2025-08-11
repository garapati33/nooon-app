"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CountrySelector } from "@/components/CountrySelector";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  CreditCard,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  DollarSign,
} from "lucide-react";

interface PaymentSetupDialogProps {
  influencerId: string;
  stripeConnectAccountId?: string | null;
  onboardingCompleted?: boolean;
  trigger?: React.ReactNode;
}

export function PaymentSetupDialog({
  influencerId,
  stripeConnectAccountId,
  onboardingCompleted = false,
  trigger,
}: PaymentSetupDialogProps) {
  const [loading, setLoading] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<string>("US");

  const handleConnectStripe = async () => {
    setLoading(true);
    try {
      console.log(
        "🔄 Starting Stripe onboarding for influencer:",
        influencerId,
        "Country:",
        selectedCountry,
      );

      const response = await fetch(
        `/api/influencers/${influencerId}/stripe/onboarding`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            country: selectedCountry,
          }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.details ||
            errorData.error ||
            "Failed to create onboarding link",
        );
      }

      const { url } = await response.json();

      if (!url) {
        throw new Error("No onboarding URL received from server");
      }

      window.location.href = url;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      alert(`Failed to start Stripe onboarding: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleReturnToStripe = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/influencers/${influencerId}/stripe/dashboard`,
        {
          method: "POST",
        },
      );

      if (!response.ok) {
        throw new Error("Failed to create dashboard link");
      }

      const { url } = await response.json();
      window.open(url, "_blank");
    } catch (error) {
      console.error("Stripe dashboard failed:", error);
      alert("Failed to open Stripe dashboard. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const defaultTrigger = (
    <Button variant="outline" className="gap-2">
      <CreditCard className="h-4 w-4" />
      Payment Setup
    </Button>
  );

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger || defaultTrigger}</DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Payment Setup For Content Sales
          </DialogTitle>
          <DialogDescription>
            Connect your bank account to receive payments from content sales
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {!stripeConnectAccountId ? (
            // First time setup
            <>
              <div className="text-sm text-gray-600">
                <p className="mb-3">
                  To receive payments from content sales, you need to connect
                  your bank account through Stripe.
                </p>
                <ul className="list-inside list-disc space-y-1 text-xs">
                  <li>Secure bank account connection</li>
                  <li>Automatic payouts when content is purchased</li>
                  <li>Track earnings and transaction history</li>
                  <li>Tax reporting and compliance</li>
                </ul>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Select Your Country
                </label>
                <CountrySelector
                  value={selectedCountry}
                  onValueChange={setSelectedCountry}
                  placeholder="Choose your country"
                />
              </div>

              <Button
                onClick={handleConnectStripe}
                disabled={loading}
                className="w-full"
              >
                {loading ? "Setting up..." : "Connect Bank Account"}
              </Button>
            </>
          ) : !onboardingCompleted ? (
            // Onboarding started but not completed
            <>
              <div className="text-sm text-gray-600">
                <p className="mb-2">
                  Your Stripe account setup is in progress. Complete the setup
                  to start receiving payments.
                </p>
              </div>
              <Button
                onClick={handleConnectStripe}
                disabled={loading}
                className="w-full"
                variant="outline"
              >
                {loading ? "Loading..." : "Complete Setup"}
              </Button>
            </>
          ) : (
            // Fully set up
            <>
              <div className="text-sm text-gray-600">
                <p className="mb-2">
                  ✅ Your payment account is connected and ready to receive
                  payouts!
                </p>
                <div className="rounded-lg bg-green-50 p-3">
                  <h4 className="mb-1 font-medium text-green-800">
                    How payouts work:
                  </h4>
                  <ul className="space-y-1 text-xs text-green-700">
                    <li>
                      • Automatic transfer when hotels purchase your content
                    </li>
                    <li>• 80% goes to you, 20% platform fee</li>
                    <li>• Payments typically arrive in 2-7 business days</li>
                  </ul>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleReturnToStripe}
                  disabled={loading}
                  variant="outline"
                  className="flex-1"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  {loading ? "Loading..." : "Stripe Dashboard"}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
