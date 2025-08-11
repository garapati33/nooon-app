import { getCurrentInfluencer } from "@/actions/influencerActions";
import { NavItem } from "@/components/NavItem";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import { Header } from "@/features/layout/components/Header";
import { SideBarNavigation } from "@/features/layout/components/SideBarNavigation";
import Image from "@/components/image";
import { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getCreatedDealCampaignCount } from "@/actions/campaign/influencerCampaignActions";

export default async function InfluencerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [availableDealCount, availableDealCountError] =
    await getCreatedDealCampaignCount();

  const [influencer, error] = await getCurrentInfluencer();

  if (!influencer || error) notFound();

  const hasProfile = !!influencer.instagram;
  if (hasProfile) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <SideBarNavigation>
          <>
            <NavItem href="/dashboard/influencer" isRoot>
              Dashboard
              {availableDealCount !== null &&
                availableDealCount > 0 &&
                !error ? (
                <span className="rounded-full bg-primary pb-0.5 pl-2 pr-2 pt-0.5 text-xs font-bold text-white">
                  {availableDealCount}
                </span>
              ) : null}
            </NavItem>
            <NavItem href="/dashboard/influencer/deals">
              Deals{" "}
              {availableDealCount !== null && availableDealCount > 0 && !error ? (
                <span className="rounded-full bg-primary pb-0.5 pl-2 pr-2 pt-0.5 text-xs font-bold text-white">
                  {availableDealCount}
                </span>
              ) : null}
            </NavItem>
            <NavItem href="/dashboard/influencer/earnings">Earnings</NavItem>
            <NavItem href="/dashboard/influencer/edit">Edit Profile</NavItem>
          </>
        </SideBarNavigation>
        <div className="flex flex-col">
          <Header>
            <>
              <ProfileDropdown />
            </>
          </Header>
          <main className="flex flex-1 flex-col gap-3 bg-white p-3 sm:gap-4 sm:p-4 lg:p-6">
            {children}
          </main>
        </div>
      </div>
    );
  } else {
    return (
      <div className="w-full bg-card px-3 py-8 sm:px-4 sm:py-12">
        <Image
          src="/1nooon-logo-white.png"
          fromPublicFolder
          className="mx-auto"
          width={140}
          height={25}
          alt="Nooon Life Logo"
        />
        <main className="mx-auto mt-6 max-w-[1032px] space-y-3 rounded-2xl bg-white px-3 py-3 sm:mt-9 sm:space-y-4 sm:px-4 sm:py-4 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    );
  }
}
