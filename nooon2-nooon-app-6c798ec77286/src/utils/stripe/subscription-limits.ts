import { type Hotel } from "@prisma/client";

type HotelLimits = {
  id: string;
  customPlan: boolean;
  customCampaignLimit: number | null;
  customRoomLimit: number | null;
  customBenefitLimit: number | null;
};

export function getSubscriptionLimits(
  subscription: any | null,
  hotel: HotelLimits,
) {
  // If custom plan is enabled, treat it as having access regardless of subscription
  if (hotel.customPlan) {
    return {
      campaignsPerMonth: hotel.customCampaignLimit || 1,
      roomsPerMonth: hotel.customRoomLimit || 1,
      benefitsPerMonth: hotel.customBenefitLimit || 4,
      hasAccess: true, // Always true for custom plan
    };
  }

  // Use subscription metadata for limits if available
  if (subscription?.status === "active") {
    const metadata = subscription.price.product.metadata;
    return {
      campaignsPerMonth:
        metadata.campaign === "unlimited"
          ? Infinity
          : parseInt(metadata.campaign),
      roomsPerMonth:
        metadata.room === "unlimited" ? Infinity : parseInt(metadata.room),
      benefitsPerMonth:
        metadata.benefit === "unlimited"
          ? Infinity
          : parseInt(metadata.benefit),
      hasAccess: true,
    };
  }

  // No access if no custom plan and no active subscription
  return {
    campaignsPerMonth: 1,
    roomsPerMonth: 1000,
    benefitsPerMonth: 4,
    hasAccess: true,
  };
}

// Keep these simple
export function canCreateNewCampaign(
  subscription: any,
  hotel: Hotel,
  currentCount: number,
) {
  if (hotel.customPlan != null) {
    return true;
  }
  const limits = getSubscriptionLimits(subscription, hotel);
  return limits.hasAccess && currentCount < limits.campaignsPerMonth;
}

export function canAddNewRoom(
  subscription: any,
  hotel: Hotel,
  currentCount: number,
) {
  const limits = getSubscriptionLimits(subscription, hotel);
  return limits.hasAccess && currentCount < limits.roomsPerMonth;
}

export function canAddNewBenefit(
  subscription: any,
  hotel: Hotel,
  currentCount: number,
) {
  const limits = getSubscriptionLimits(subscription, hotel);
  return limits.hasAccess && currentCount < limits.benefitsPerMonth;
}

export function getAllowedInfluencerTiers(
  subscription: any | null,
  hotel: Hotel,
): string[] {
  const limits = getSubscriptionLimits(subscription, hotel);
  return ["micro", "mid", "mega"];
}
