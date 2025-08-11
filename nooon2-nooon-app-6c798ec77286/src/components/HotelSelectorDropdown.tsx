import { Button } from "@/components/ui/button";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandEmpty,
} from "./ui/command";
import { CheckIcon, ChevronsUpDown } from "lucide-react";
import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import Link from "next/link";
import { getHotelById, getHotelsByMember } from "@/actions/hotel/hotelActions";

type HotelDropDownProps = {
  hotelId: string;
};

export async function HotelSelectorDropdown(props: HotelDropDownProps) {
  const { hotelId } = props;

  const [currentHotel, error] = await getHotelById({ hotelId });
  const [usersHotels, error2] = await getHotelsByMember();

  if (!currentHotel || error || !usersHotels || error2) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          className="w-full justify-between md:w-[300px]"
        >
          <div className="truncate">{currentHotel.name}</div>
          <div>
            <ChevronsUpDown className="w-4 opacity-50" />
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-[300px] p-0">
        <Command>
          <CommandInput placeholder="Search hotel..." />
          <CommandEmpty>No hotel found.</CommandEmpty>
          <CommandList>
            <CommandGroup>
              {usersHotels.map((hotel) => (
                <CommandItem asChild key={hotel.id}>
                  <Link href={`/dashboard/hotel/${hotel.id}`} className="gap-2">
                    {currentHotel.name === hotel.name && (
                      <CheckIcon size={16} />
                    )}
                    <p>{hotel.name}</p>
                  </Link>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function HotelSelectorDropdownFallback() {
  return (
    <Button variant="outline" className="w-full justify-between md:w-[300px]">
      <div className="truncate">Loading...</div>
      <div>
        <ChevronsUpDown className="w-4 opacity-50" />
      </div>
    </Button>
  );
}
