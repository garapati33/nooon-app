"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { DayPicker, DateRange } from "react-day-picker";
import { Button } from "./button";
import { cn } from "@/lib/common/utils";
import { buttonVariants } from "@/components/ui/button";
import { format } from "date-fns";

export type CalendarProps = React.ComponentProps<typeof DayPicker> & {
  multiRange?: boolean;
  ranges?: DateRange[];
  dateRanges?: DateRange[];
  onRangesChange?: (ranges: DateRange[]) => void;
  onSelect?: (range: DateRange | undefined) => void;
};

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  multiRange = false,
  ranges = [],
  dateRanges = [],
  onRangesChange,
  onSelect,
  ...props
}: CalendarProps) {
  const [selectedRange, setSelectedRange] = React.useState<
    DateRange | undefined
  >();

  const handleSelect = (range: DateRange | undefined): any => {
    if (!multiRange) {
      onSelect?.(range);
      return;
    }

    if (range?.from && range?.to) {
      const newRanges = [...ranges, range];
      onRangesChange?.(newRanges);
      setSelectedRange(undefined);
    } else {
      setSelectedRange(range);
    }
  };

  const removeRange = (index: number) => {
    const newRanges = ranges.filter((_, i) => i !== index);
    onRangesChange?.(newRanges);
  };

  const allRanges = selectedRange ? [...ranges, selectedRange] : ranges;

  return (
    <div className="space-y-4">
      <DayPicker
        showOutsideDays={showOutsideDays}
        className={cn("p-3", className)}
        classNames={{
          months:
            "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
          month: "space-y-4",
          caption: "flex justify-center pt-1 relative items-center",
          caption_label: "text-sm font-medium",
          nav: "space-x-1 flex items-center",
          nav_button: cn(
            buttonVariants({ variant: "outline" }),
            "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
          ),
          nav_button_previous: "absolute left-1",
          nav_button_next: "absolute right-1",
          table: "w-full border-collapse space-y-1",
          head_row: "flex",
          head_cell:
            "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
          row: "flex w-full mt-2",
          cell: cn(
            "relative p-0 text-center text-sm focus-within:relative focus-within:z-20",
            props.mode === "range"
              ? "[&:has([aria-selected])]:bg-accent [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-range-start)]:rounded-l-md first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md"
              : "[&:has([aria-selected])]:bg-accent",
          ),
          day: cn(
            buttonVariants({ variant: "ghost" }),
            "h-9 w-9 p-0 font-normal aria-selected:opacity-100",
          ),
          day_selected: "bg-accent-gray text-accent-foreground rounded-full", // Updated style
          day_today: "bg-gray-600 text-white",
          day_outside: "text-muted-foreground opacity-50",
          day_disabled: "text-muted-foreground opacity-50",
          day_range_middle:
            "aria-selected:bg-accent aria-selected:text-accent-foreground",
          day_hidden: "invisible",
          ...classNames,
        }}
        components={{
          IconLeft: () => <ChevronLeft className="h-4 w-4" />,
          IconRight: () => <ChevronRight className="h-4 w-4" />,
        }}
        selected={
          multiRange
            ? selectedRange
            : props.selected
              ? props.selected
              : undefined
        }
        // @ts-ignore
        onSelect={handleSelect}
        modifiers={{
          selected: allRanges,
        }}
        disabled={{ before: new Date() }}
        {...props}
      />

      {multiRange && ranges.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Selected Ranges:</h4>
          <div className="flex flex-wrap gap-2">
            {ranges.map((range, index) => (
              <div
                key={index}
                className="flex items-center gap-2 rounded-lg bg-accent p-2 text-sm"
              >
                <span>
                  {range?.from ? format(range.from, "MM/dd/yyyy") : ""} -{" "}
                  {range?.to ? format(range.to, "MM/dd/yyyy") : ""}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0"
                  onClick={() => removeRange(index)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

Calendar.displayName = "Calendar";

export { Calendar };
