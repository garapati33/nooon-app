import { NavItem } from "@/components/NavItem";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import { NavigationSheet } from "@/features/layout/components/NavigationSheet";
import { SideBarNavigation } from "@/features/layout/components/SideBarNavigation";
import { Header } from "@/features/layout/components/Header";
import { ReactNode } from "react";

export default function OrganizationsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <SideBarNavigation>
        <NavItem href="/dashboard/hotels">Hotels</NavItem>
        <NavItem href="/dashboard/organizations">Organizations</NavItem>
      </SideBarNavigation>
      <div className="flex flex-col">
        <Header>
          <ProfileDropdown />
          <NavigationSheet>
            <NavItem href="/dashboard/hotels">Hotels</NavItem>
            <NavItem href="/dashboard/organizations">Organizations</NavItem>
          </NavigationSheet>
        </Header>
        <main className="flex flex-1 flex-col gap-4 bg-white p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
