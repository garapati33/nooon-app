import { NavItem } from "@/components/NavItem";
import { ReactNode, Suspense } from "react";
import { SideBarNavigation } from "@/features/layout/components/SideBarNavigation";
import { NavigationSheet } from "@/features/layout/components/NavigationSheet";
import { Header } from "@/features/layout/components/Header";
import {
  HotelSelectorDropdown,
  HotelSelectorDropdownFallback,
} from "@/components/HotelSelectorDropdown";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import { PageProps } from "@/lib/types/page-props";
import { type Metadata } from "next";
import { getHotelById } from "@/actions/hotel/hotelActions";
import { getMatchingCampaignCount } from "@/actions/campaign/hotelCampaignActions";

// Add default query parameters for analytics including both impressions and plays
const analyticsDefaultParams =
  "?metrics=likes,reach,shares,comments,impressions,plays,saved";

export async function generateMetadata({
  params,
}: {
  params: { hotelId: string };
}): Promise<Metadata> {
  const [hotel] = await getHotelById({ hotelId: params.hotelId });
  return {
    title: `${hotel?.name} | ${hotel?.organization.name}`,
  };
}

export default async function HotelLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: { hotelId: string };
}) {
  // get count of "MATCHING"
  const matchingCount = await getMatchingCampaignCount(params.hotelId);

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      {/* Navigation for desktop view */}
      <SideBarNavigation>
        <NavItem href={`/dashboard/hotel/${params.hotelId}`} isRoot>
          Hotel Dashboard
        </NavItem>
        <NavItem href={`/dashboard/hotel/${params.hotelId}/rooms`}>
          Rooms
        </NavItem>
        <NavItem href={`/dashboard/hotel/${params.hotelId}/benefits`}>
          Benefits
        </NavItem>
        {/* need to conditionally render 'badge' based on current 'matching' state campaigns for a given hotel */}
        <NavItem href={`/dashboard/hotel/${params.hotelId}/campaigns`}>
          Campaigns
          {matchingCount > 0 ? (
            <span className="rounded-full bg-primary pb-0.5 pl-2 pr-2 pt-0.5 text-xs font-bold text-white">
              {matchingCount}
            </span>
          ) : null}
        </NavItem>
        <NavItem href={`/dashboard/hotel/${params.hotelId}/content`}>
          Content Marketplace
        </NavItem>
        <NavItem href={`/dashboard/hotel/${params.hotelId}/subscription`}>
          Subscription
        </NavItem>
        <NavItem href={`/dashboard/hotel/${params.hotelId}/members`}>
          Members
        </NavItem>
        <NavItem
          href={`/dashboard/hotel/${params.hotelId}/analytics${analyticsDefaultParams}`}
        >
          Analytics
        </NavItem>
        <NavItem href={`/dashboard/hotel/${params.hotelId}/edit`}>Edit</NavItem>
      </SideBarNavigation>

      {/* Navigation for mobile view */}
      <div className="flex flex-col">
        <Header>
          <Suspense fallback={<HotelSelectorDropdownFallback />}>
            <HotelSelectorDropdown hotelId={params.hotelId} />
          </Suspense>
          <ProfileDropdown />
          <NavigationSheet>
            <NavItem href={`/dashboard/hotel/${params.hotelId}`} isRoot>
              Hotel Dashboard
            </NavItem>
            <NavItem href={`/dashboard/hotel/${params.hotelId}/rooms`}>
              Rooms
            </NavItem>
            <NavItem href={`/dashboard/hotel/${params.hotelId}/benefits`}>
              Benefits
            </NavItem>
            <NavItem href={`/dashboard/hotel/${params.hotelId}/campaigns`}>
              Campaigns
              {matchingCount > 0 ? (
                <span className="rounded-full bg-primary pb-0.5 pl-2 pr-2 pt-0.5 text-xs font-bold text-white">
                  {matchingCount}
                </span>
              ) : null}
            </NavItem>
            <NavItem href={`/dashboard/hotel/${params.hotelId}/content`}>
              Content
            </NavItem>
            <NavItem href={`/dashboard/hotel/${params.hotelId}/subscription`}>
              Subscription
            </NavItem>
            <NavItem href={`/dashboard/hotel/${params.hotelId}/members`}>
              Members
            </NavItem>
            <NavItem
              href={`/dashboard/hotel/${params.hotelId}/analytics${analyticsDefaultParams}`}
            >
              Analytics
            </NavItem>
            <NavItem href={`/dashboard/hotel/${params.hotelId}/edit`}>
              Edit
            </NavItem>
          </NavigationSheet>
        </Header>
        <main className="flex flex-1 flex-col gap-4 bg-white p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
