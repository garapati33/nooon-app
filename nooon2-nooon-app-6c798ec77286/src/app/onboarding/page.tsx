import Image from "@/components/image";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  updateOnboardingStage,
  getOnboardingStatus,
} from "@/actions/onboardingActions";
import { OnboardingStage } from "@prisma/client";
import { redirect } from "next/navigation";
import { listBenefits } from "@/actions/hotel/hotelBenefitActions";
import { getCurrencySymbol } from "@/lib/common/getCurrencySymbol";
import { cn } from "@/lib/common/utils";
import Link from "next/link";

export default async function Onboarding() {
  const [data] = await getOnboardingStatus();
  const stage = data?.onboardingStage || OnboardingStage.NEW_ACCOUNT;
  const hotelId = data?.onboardingHotelId;

  const [benefits] = await listBenefits({
    hotelId: hotelId as string,
    query: "",
    currentPage: 1,
  });

  async function handleProceed(formData: FormData) {
    "use server";

    let nextStage: OnboardingStage;
    let redirectPath: string | null = null;

    switch (stage) {
      case "NEW_ACCOUNT":
        nextStage = "ORGANIZATION_CREATED";
        redirectPath = "/onboarding/organization?isOnboarding=true";
        break;
      case "ORGANIZATION_CREATED":
        nextStage = "HOTEL_CREATED";
        redirectPath = `/onboarding/hotel/?isOnboarding=true`;
        break;
      case "HOTEL_CREATED":
        nextStage = "BENEFITS_CREATED";
        redirectPath = `/onboarding/room/${hotelId}?isOnboarding=true`;
        break;
      case "BENEFITS_CREATED":
        nextStage = "ROOM_CREATED";
        redirectPath = `/onboarding/room/${hotelId}?isOnboarding=true`;
        break;
      case "ROOM_CREATED":
        nextStage = "CAMPAIGN_CREATED";
        redirectPath = `/onboarding/campaign/${hotelId}?isOnboarding=true`;
        break;
      case "CAMPAIGN_CREATED":
        nextStage = "COMPLETED";
        redirectPath = `/onboarding/subscription/${hotelId}?isOnboarding=true`;
        break;
      case "COMPLETED":
        nextStage = "COMPLETED";
        redirectPath = "/dashboard/hotels";
        break;
      default:
        return;
    }
    if (stage === "HOTEL_CREATED") {
      await updateOnboardingStage({ stage: OnboardingStage.BENEFITS_CREATED });
    }
    if (redirectPath) {
      redirect(redirectPath);
    }
  }

  const renderContent = () => {
    switch (stage) {
      case "NEW_ACCOUNT":
        return {
          title:
            "Fantastic, lets get your account created and have a smooth onboarding",
          subtitle: "Setup your hotel organization to get started",
        };
      case "ORGANIZATION_CREATED":
        return {
          title: "Now, let's add your first hotel",
          subtitle: "Add details about your hotel property",
        };
      case "HOTEL_CREATED":
        return {
          title: "Create benefits for influencers",
          subtitle:
            "Benefits are experiences like dinners, SPA visits or massages that you want to give to the influencer so that they can create content about them and drive sales and awareness.",
        };
      case "BENEFITS_CREATED":
        return {
          title: "Lets set up your first room category",
          subtitle:
            "Room categories are the different types of rooms that you have in your hotel. For example, you might have a category for 'Deluxe Rooms' and another for 'Suites'.",
        };
      case "ROOM_CREATED":
        return {
          title: "Let's create your first campaign",
          subtitle:
            "Create a campaign to start influencer collaborations. We'll create campaign deals for influencers and you can then select which influencer and deal to utilize.",
        };
      case "CAMPAIGN_CREATED":
        return {
          title: "Choose your subscription plan",
          subtitle: "Select the plan that best suits your needs",
        };
      default:
        return {
          title:
            "Congratulations! Your hotel has been submitted for verification",
          subtitle:
            "Our team will review your hotel details and once approved, you'll be able to publish your campaign.",
        };
    }
  };

  const content = renderContent();

  return (
    <div className="h-screen w-full bg-card p-12">
      <Image
        src="/1nooon-logo-white.png"
        fromPublicFolder
        className="mx-auto"
        width={140}
        height={25}
        alt="Nooon Life Logo"
      />
      <div className="mx-auto mt-9 max-w-[1320px] space-y-4 rounded-2xl bg-white px-4 py-16 md:px-24">
        <h2 className="text-center text-2xl font-medium text-secondary md:text-2xl">
          {content.title}
        </h2>
        <p className="text-center text-muted-foreground">{content.subtitle}</p>

        {stage === "HOTEL_CREATED" && (
          <>
            {benefits && benefits.length > 0 && (
              <p className="text-center text-lg font-medium">Your benefits</p>
            )}

            <>
              {benefits?.length === 0 || benefits == null ? (
                <div className="flex justify-center">
                  Create your first benefit
                </div>
              ) : (
                <div className="flex justify-center gap-4">
                  Create Another Benefit
                </div>
              )}
            </>

            <div className="flex justify-center">
              <Link
                href={`/onboarding/benefits/${hotelId}?isOnboarding=true`}
                className={cn(
                  buttonVariants({
                    className: "rounded-full bg-primary px-12",
                  }),
                )}
              >
                Create
              </Link>
            </div>

            <div className="flex flex-row justify-center gap-8">
              {benefits?.map((benefit) => {
                return (
                  <div
                    className="flex flex-col items-center justify-center gap-2"
                    key={benefit.id}
                  >
                    <div className="relative size-32">
                      <Image
                        alt={benefit.name}
                        src={benefit.imageUrl as string}
                        fill
                        className="rounded-full object-cover"
                      />
                    </div>
                    <div className="text-center">
                      <p className="font-semibold">{benefit.name}</p>
                      <p className="font-medium">
                        {getCurrencySymbol(benefit.currency)}
                        {benefit.price}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
        {(stage !== "HOTEL_CREATED" || (benefits && benefits.length > 0)) && (
          <form action={handleProceed} className="flex justify-center">
            <Button type="submit" className="rounded-full bg-primary px-12">
              Proceed
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
