"use client";

import { Label } from "@/components/ui/label";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { capitalize } from "@/lib/common/capitalize";

type StatusFilterProps<T> = {
  options: T[];
};

export function StatusFilter<T extends string>({
  options,
}: StatusFilterProps<T>) {
  const searchParams = useSearchParams();
  const { replace } = useRouter();
  const pathname = usePathname();

  const handleSearch = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", "1");

    if (term !== "all" && term !== "date") {
      params.set("status", term);
    } else {
      params.delete("status");
    }
    replace(`${pathname}?${params.toString()}`);
  });

  return (
    <>
      <Label htmlFor="search" className="sr-only">
        Search
      </Label>
      <div className="relative">
        <Select
          onValueChange={(value) => handleSearch(value)}
          defaultValue="date"
        >
          <SelectTrigger className="h-8 w-full text-sm sm:h-10">
            <SelectValue placeholder="Filter by Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">All</SelectItem>

              {/* Date created is set as the default value */}
              <SelectItem value="date">Date created</SelectItem>
              {Object.values(options).map((status) => (
                <SelectItem value={status} key={status}>
                  {capitalize(status.split("_").join(" ").toLowerCase())}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </>
  );
}
