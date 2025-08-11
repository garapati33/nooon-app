import { getProducts } from "@/actions/payment/productActions";
import { SubscriptionPlans } from "@/components/subscription/SubscriptionPlans";
import { SubscriptionStatus } from "./_components/SubscriptionStatus";
import { getUserSubscription } from "@/utils/stripe/subscription";
import { type PageProps } from "@/lib/types/page-props";
import { ManageSubscriptionButton } from "@/components/subscription/ManageSubscriptionButton";
import { SubscriptionAlert } from "@/components/SubscriptionAlert";
import { prisma } from "@/utils/db/db";
import { ProductWithMetadata } from "@/components/subscription/SubscriptionPlans";

export default async function DashboardSubscriptionPage({
  params,
}: PageProps<["hotelId"]>) {
  const products = await getProducts();
  const currentSubscription = await getUserSubscription(params.hotelId); // Calculate remaining time for the subscription
  let showAlert = false;
  if (currentSubscription?.currentPeriodEnd) {
    const endDate = new Date(currentSubscription.currentPeriodEnd);
    const now = new Date();
    const timeDiff = endDate.getTime() - now.getTime();
    const daysLeft = timeDiff / (1000 * 3600 * 24);

    if (daysLeft <= 7) {
      showAlert = true;
    }
  }

  const hotel = await prisma.hotel.findUnique({
    where: { id: params.hotelId },
    select: {
      id: true,
      name: true,
      customPlan: true,
      customCampaignLimit: true,
      customRoomLimit: true,
      customBenefitLimit: true,
    },
  });
  return (
    <div className="container flex min-h-[calc(100vh-80px)] flex-col items-center py-6 md:py-10">
      <div className="w-full max-w-[1320px] space-y-6 md:space-y-8">
        {showAlert && !hotel?.customPlan && (
          <SubscriptionAlert
            title="Subscription Expiring Soon"
            description="Your subscription is about to expire. Please renew or upgrade your plan."
            show={showAlert}
            hotelId={params.hotelId}
          />
        )}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <SubscriptionStatus currentSubscription={currentSubscription} />
          {currentSubscription && (
            <ManageSubscriptionButton hotelId={params.hotelId} />
          )}
        </div>
        <h1 className="text-center text-xl font-bold md:text-2xl">
          Subscription Plans
        </h1>
        <div className="px-2 md:px-0">
          <SubscriptionPlans
            products={products as ProductWithMetadata[]}
            isOnboarding={false}
            hotelId={params.hotelId}
            currentSubscription={currentSubscription}
          />
        </div>
      </div>
    </div>
  );
}
