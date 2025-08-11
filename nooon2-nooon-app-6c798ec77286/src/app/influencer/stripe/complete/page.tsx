import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getUserId } from "@/utils/getUserId";
import { prisma } from "@/utils/db/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, AlertCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { stripe } from "@/utils/stripe/config";

interface StripeCompletePageProps {
  searchParams: {
    influencerId?: string;
  };
}

async function StripeCompleteContent({
  influencerId,
}: {
  influencerId: string;
}) {
  const userId = await getUserId();

  // Verify the influencer belongs to the current user
  const influencer = await prisma.influencer.findFirst({
    where: {
      id: influencerId,
      userId: userId,
    },
  });

  if (!influencer || !influencer.stripeConnectAccountId) {
    redirect("/dashboard");
  }

  // Check the actual Stripe account status
  let accountStatus: "completed" | "incomplete" | "error" = "error";
  let errorMessage = "";

  try {
    const account = await stripe.accounts.retrieve(
      influencer.stripeConnectAccountId,
    );

    // Check if the account can receive payouts
    const canReceivePayouts =
      account.charges_enabled && account.payouts_enabled;

    if (canReceivePayouts) {
      accountStatus = "completed";

      // Only mark as completed if not already marked
      if (!influencer.stripeOnboardingCompleted) {
        await prisma.influencer.update({
          where: { id: influencerId },
          data: { stripeOnboardingCompleted: true },
        });
      }
    } else {
      accountStatus = "incomplete";
    }
  } catch (error) {
    console.error("Error checking Stripe account status:", error);
    accountStatus = "error";
    errorMessage = error instanceof Error ? error.message : "Unknown error";
  }

  if (accountStatus === "completed") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <CardTitle className="text-green-800">
              Payment Setup Complete!
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            <div className="text-sm text-gray-600">
              <p className="mb-3">
                🎉 Your bank account has been successfully connected to Stripe.
              </p>
              <div className="rounded-lg bg-green-50 p-3 text-left">
                <h4 className="mb-2 font-medium text-green-800">
                  What happens next:
                </h4>
                <ul className="space-y-1 text-xs text-green-700">
                  <li>✓ You can now receive payments from content sales</li>
                  <li>✓ Automatic payouts when hotels purchase your content</li>
                  <li>✓ nooon takes a 20% commission on all content sold</li>
                  <li>✓ Payments typically arrive in 2-7 business days</li>
                </ul>
              </div>
            </div>
            <div className="space-y-2">
              <Link href="/dashboard/influencer">
                <Button className="w-full">Go to Dashboard</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (accountStatus === "incomplete") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
            <CardTitle className="text-yellow-800">
              Setup Not Complete
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            <div className="text-sm text-gray-600">
              <p className="mb-3">
                It looks like you have not finished setting up your payment
                account.
              </p>
              <div className="rounded-lg bg-yellow-50 p-3 text-left">
                <h4 className="mb-2 font-medium text-yellow-800">
                  To start earning from content sales:
                </h4>
                <ul className="space-y-1 text-xs text-yellow-700">
                  <li>• Complete your Stripe account setup</li>
                  <li>• Verify your bank account information</li>
                  <li>• Provide required business/tax information</li>
                </ul>
              </div>
            </div>
            <div className="space-y-2">
              <Link href="/dashboard/influencer">
                <Button className="w-full">Continue Setup Later</Button>
              </Link>
              <p className="text-xs text-gray-500">
                You can complete your payment setup anytime from your dashboard
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error case
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <AlertCircle className="h-6 w-6 text-red-600" />
          </div>
          <CardTitle className="text-red-800">Setup Error</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <div className="text-sm text-gray-600">
            <p className="mb-3">
              There was an issue checking your payment setup status.
            </p>
            {errorMessage && (
              <div className="rounded-lg bg-red-50 p-3 text-left">
                <p className="text-xs text-red-700">{errorMessage}</p>
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Link href="/dashboard/influencer">
              <Button className="w-full">Return to Dashboard</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function StripeCompletePage({
  searchParams,
}: StripeCompletePageProps) {
  const { influencerId } = searchParams;

  if (!influencerId) {
    redirect("/dashboard");
  }

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
            <p>Completing setup...</p>
          </div>
        </div>
      }
    >
      <StripeCompleteContent influencerId={influencerId} />
    </Suspense>
  );
}
