import { getInternalAndAwaitingCampaigns } from "@/actions/campaign/workerCampaignActions";
import { NavItem } from "@/components/NavItem";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import { Header } from "@/features/layout/components/Header";
import { NavigationSheet } from "@/features/layout/components/NavigationSheet";
import { SideBarNavigation } from "@/features/layout/components/SideBarNavigation";
import { ReactNode } from "react";

export default async function WorkerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const awaitingAndInternalCount = await getInternalAndAwaitingCampaigns();

  return (
    // desktop view
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <SideBarNavigation>
        <NavItem href="/dashboard/worker" isRoot>
          Dashboard
        </NavItem>
        <NavItem href="/dashboard/worker/campaigns">
          Campaigns{" "}
          {awaitingAndInternalCount > 0 ? (
            <span className="rounded-full bg-primary pb-0.5 pl-2 pr-2 pt-0.5 text-xs font-bold text-white">
              {awaitingAndInternalCount}
            </span>
          ) : null}
        </NavItem>
        <NavItem href="/dashboard/worker/influencers">Influencers</NavItem>
        <NavItem href="/dashboard/worker/hotels">Hotels</NavItem>
        <NavItem href="/dashboard/worker/organizations">Organizations</NavItem>
        <NavItem href="/dashboard/worker/workers">Workers</NavItem>
        <NavItem href="/dashboard/worker/all-users">All Users</NavItem>
        <NavItem href="/dashboard/worker/payouts">Payouts</NavItem>
      </SideBarNavigation>

      {/* mobile view */}
      <div className="flex flex-col">
        <Header>
          <ProfileDropdown />
          <NavigationSheet>
            <NavItem href="/dashboard/worker" isRoot>
              Dashboard
            </NavItem>
            <NavItem href="/dashboard/worker/campaigns">
              Campaigns{" "}
              {awaitingAndInternalCount > 0 ? (
                <span className="rounded-full bg-primary pb-0.5 pl-2 pr-2 pt-0.5 text-xs font-bold text-white">
                  {awaitingAndInternalCount}
                </span>
              ) : null}
            </NavItem>
            <NavItem href="/dashboard/worker/influencers">Influencers</NavItem>
            <NavItem href="/dashboard/worker/hotels">Hotels</NavItem>
            <NavItem href="/dashboard/worker/organizations">
              Organizations
            </NavItem>
            <NavItem href="/dashboard/worker/workers">Workers</NavItem>
            <NavItem href="/dashboard/worker/payouts">Payouts</NavItem>
          </NavigationSheet>
        </Header>
        <main className="flex flex-1 flex-col gap-4 bg-white p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
