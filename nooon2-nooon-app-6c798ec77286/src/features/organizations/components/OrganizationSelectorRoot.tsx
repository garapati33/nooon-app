import { listOrganizations } from "@/actions/organizationActions";
import { OrganizationSelectorDropdown } from "./OrganizationSelector";
import { Button } from "@/components/ui/button";
import { ChevronsUpDown } from "lucide-react";

type OrganizationSelectorRootProps = {
  organizationId: string;
};

export async function OrganizationSelectorRoot(
  props: OrganizationSelectorRootProps,
) {
  const { organizationId } = props;
  const [organizations, error] = await listOrganizations();

  if (!organizations || error) return null;

  const defaultSelectedOrganization =
    organizations.length > 0 ? organizations[0].id : organizationId;

  return (
    <OrganizationSelectorDropdown
      organizations={organizations}
      organizationId={organizationId}
      defaultSelectedOrganization={defaultSelectedOrganization}
    />
  );
}

export function OrganizationSelectorFallback() {
  return (
    <Button variant="outline" className="w-full justify-between md:w-[300px]">
      Loading...
      <ChevronsUpDown className="w-4 opacity-50" />
    </Button>
  );
}
