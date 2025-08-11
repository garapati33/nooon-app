import * as React from "react";
import { CheckIcon, ChevronDown, XIcon } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/common/utils";

interface Option {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
}

interface GroupedOption {
  label: string;
  options: Option[];
}

interface SearchableSelectProps {
  value?: string;
  onValueChange: (value: string) => void;
  options?: Option[];
  groupedOptions?: GroupedOption[];
  placeholder?: string;
  modalPopover?: boolean;
  disabled?: boolean;
  className?: string;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  value,
  onValueChange,
  options = [],
  groupedOptions = [],
  placeholder = "Select an option",
  modalPopover = false,
  disabled = false,
  className,
}) => {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const selectedOption =
    options.find((o) => o.value === value) ||
    groupedOptions.flatMap((g) => g.options).find((o) => o.value === value);

  const filteredFlatOptions = options.filter((o) =>
    o.label.toLowerCase().includes(search.toLowerCase())
  );

  const filteredGroupedOptions = groupedOptions
    .map((group) => ({
      ...group,
      options: group.options.filter((o) =>
        o.label.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter((g) => g.options.length > 0);

  const hasGrouped = groupedOptions.length > 0;

  return (
    <Popover open={open} onOpenChange={setOpen} modal={modalPopover}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "flex w-full items-center justify-between bg-card/15 text-left",
            disabled && "cursor-not-allowed opacity-50",
            className
          )}
          disabled={disabled}
        >
          {selectedOption ? (
            <span>{selectedOption.label}</span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command>
          <CommandInput
            placeholder="Search..."
            value={search}
            onValueChange={setSearch}
            className="h-9"
          />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>

            {hasGrouped ? (
              filteredGroupedOptions.map((group) => (
                <CommandGroup key={group.label} heading={group.label}>
                  {group.options.map((option) => (
                    <CommandItem
                      key={option.value}
                      onSelect={() => {
                        onValueChange(option.value);
                        setOpen(false);
                      }}
                    >
                      {option.label}
                      {value === option.value && (
                        <CheckIcon className="ml-auto h-4 w-4" />
                      )}
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))
            ) : (
              <CommandGroup>
                {filteredFlatOptions.map((option) => (
                  <CommandItem
                    key={option.value}
                    onSelect={() => {
                      onValueChange(option.value);
                      setOpen(false);
                    }}
                  >
                    {option.label}
                    {value === option.value && (
                      <CheckIcon className="ml-auto h-4 w-4" />
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {value && (
              <>
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem
                    onSelect={() => {
                      onValueChange("");
                      setOpen(false);
                    }}
                    className="text-muted-foreground"
                  >
                    <XIcon className="mr-2 h-4 w-4" />
                    Clear selection
                  </CommandItem>
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
