"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PaymentSetupDialog } from "./PaymentSetupDialog";
import {
  CreditCard,
  CheckCircle,
  DollarSign,
  TrendingUp,
  Sparkles,
} from "lucide-react";

interface PaymentSetupBannerProps {
  influencerId: string;
  stripeConnectAccountId?: string | null;
  onboardingCompleted?: boolean;
}

export function PaymentSetupBanner({
  influencerId,
  stripeConnectAccountId,
  onboardingCompleted = false,
}: PaymentSetupBannerProps) {
  // Don't show banner if everything is set up
  if (onboardingCompleted && stripeConnectAccountId) {
    return null;
  }

  const getStatusInfo = () => {
    if (!stripeConnectAccountId) {
      return {
        title: "✨ Ready to Monetize Your Content?",
        description:
          "Set up payments to start earning from your photos and videos when hotels license them",
        buttonText: "Enable Payments",
        icon: Sparkles,
        bgColor: "bg-gradient-to-r from-blue-50 to-indigo-50",
        borderColor: "border-blue-200",
      };
    } else if (!onboardingCompleted) {
      return {
        title: "🎯 Almost Ready to Earn",
        description:
          "Complete your payment setup to start receiving money from content licensing",
        buttonText: "Finish Setup",
        icon: CreditCard,
        bgColor: "bg-gradient-to-r from-purple-50 to-blue-50",
        borderColor: "border-purple-200",
      };
    }
  };

  const statusInfo = getStatusInfo();
  if (!statusInfo) return null;

  const Icon = statusInfo.icon;

  return (
    <Card className={`${statusInfo.bgColor} ${statusInfo.borderColor} border`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-start gap-3">
            <div className="rounded-full bg-white p-2 shadow-sm">
              <Icon className="h-5 w-5 text-blue-600" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-medium text-gray-900">
                {statusInfo.title}
              </h3>
              <p className="max-w-2xl text-sm text-gray-600">
                {statusInfo.description}
              </p>
              <div className="flex items-center gap-3 text-xs text-gray-500">
                <div className="flex items-center gap-1">
                  <DollarSign className="h-3 w-3" />
                  <span>80% earnings</span>
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  <span>Auto payouts</span>
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" />
                  <span>Secure</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <PaymentSetupDialog
              influencerId={influencerId}
              stripeConnectAccountId={stripeConnectAccountId}
              onboardingCompleted={onboardingCompleted}
              trigger={
                <Button
                  variant="outline"
                  size="sm"
                  className="border-blue-200 text-blue-700 hover:bg-blue-50"
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  {statusInfo.buttonText}
                </Button>
              }
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
