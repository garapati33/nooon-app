"use client";

import { Button } from "@/components/ui/button";
import { ChevronsUpDown } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { ListOrganizationsType } from "@/actions/organizationActions";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type OrganizationSelectorDropdownProps = {
  organizations: ListOrganizationsType;
  organizationId: string;
  defaultSelectedOrganization: string;
};

export function OrganizationSelectorDropdown(
  props: OrganizationSelectorDropdownProps,
) {
  const { organizations, organizationId, defaultSelectedOrganization } = props;
  const [open, setOpen] = useState(false);

  const searchParams = useSearchParams();
  const { replace } = useRouter();
  const pathname = usePathname();

  const handleSearch = useCallback(
    (orgId: string) => {
      const params = new URLSearchParams(searchParams);
      params.set("page", "1");

      if (orgId !== "all") {
        params.set("organizationId", orgId);
      } else {
        params.delete("organizationId");
      }
      replace(`${pathname}?${params.toString()}`);
    },
    [pathname, replace, searchParams],
  );

  useEffect(() => {
    if (defaultSelectedOrganization === "") return;
    handleSearch(defaultSelectedOrganization);
  }, [defaultSelectedOrganization, handleSearch]);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          className="w-full justify-between md:w-[300px]"
        >
          <div className="truncate">
            {organizations.find((org) => org.id === organizationId)?.name}
          </div>
          <ChevronsUpDown className="w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-[300px] p-0">
        <Command>
          <CommandInput placeholder="Search organizations..." />
          <CommandEmpty>No organization found.</CommandEmpty>
          <CommandList>
            <CommandGroup>
              {organizations?.map((org) => (
                <CommandItem
                  key={org.id}
                  value={org.id}
                  onSelect={(currentValue) => {
                    handleSearch(currentValue);
                    setOpen(false);
                  }}
                >
                  {org.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
