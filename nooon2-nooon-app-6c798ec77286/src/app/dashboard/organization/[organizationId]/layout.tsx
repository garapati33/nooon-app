import { NavItem } from "@/components/NavItem";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft } from "lucide-react";
import { ReactNode } from "react";
import { SideBarNavigation } from "@/features/layout/components/SideBarNavigation";
import { NavigationSheet } from "@/features/layout/components/NavigationSheet";
import { Header } from "@/features/layout/components/Header";

export default async function OrganizationLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: { organizationId: string };
}) {
  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <SideBarNavigation>
        <NavItem href="/dashboard/organizations">
          <ArrowLeft size={16} /> All Organizations
        </NavItem>
        <Separator className="!my-4" />
        <NavItem
          href={`/dashboard/organization/${params.organizationId}`}
          isRoot
        >
          Organization Dashboard
        </NavItem>
        <NavItem
          href={`/dashboard/organization/${params.organizationId}/members`}
        >
          Members
        </NavItem>
      </SideBarNavigation>
      <div className="flex flex-col">
        <Header>
          <ProfileDropdown />
          <NavigationSheet>
            <NavItem
              href={`/dashboard/organization/${params.organizationId}`}
              isRoot
            >
              Organization Dashboard
            </NavItem>
            <NavItem
              href={`/dashboard/organization/${params.organizationId}/members`}
            >
              Members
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
