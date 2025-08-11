"use client";

import { useEffect, useState } from "react";
import { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { CalendarIcon, X } from "lucide-react";
import { format } from "date-fns";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DateRangePickerProps {
  initialRange?: DateRange;
  onRangeSelect?: (range: DateRange | undefined) => void;
  allowMultiple?: boolean;
  availableDateRanges?: DateRange[];
  selectedRange?: DateRange;
}

export function DateRangePicker({
  availableDateRanges,
  onRangeSelect,
  selectedRange,
}: DateRangePickerProps) {
  const [mounted, setMounted] = useState(false);
  const [currentRange, setCurrentRange] = useState<DateRange | undefined>(
    selectedRange || undefined,
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleRangeSelect = (range: DateRange | undefined) => {
    setCurrentRange(range);
    onRangeSelect?.(range);
  };

  // Create enabled dates from available ranges
  const enabledDates = availableDateRanges?.map((range) => ({
    from: range.from ? new Date(range.from) : undefined,
    to: range.to ? new Date(range.to) : undefined,
  }));

  if (!mounted) return null;

  return (
    <div className="space-y-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-start text-left font-normal"
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {currentRange?.from ? (
              <span>
                {format(currentRange.from, "MMM dd, yyyy")} -{" "}
                {currentRange.to
                  ? format(currentRange.to, "MMM dd, yyyy")
                  : "Select end date"}
              </span>
            ) : (
              <span>Select dates</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={enabledDates?.[0]?.from || undefined}
            selected={currentRange}
            onSelect={handleRangeSelect}
            numberOfMonths={2}
            disabled={(date) => {
              return !enabledDates?.some(
                (range) =>
                  range.from &&
                  range.to &&
                  date >= range.from &&
                  date <= range.to,
              );
            }}
            modifiers={{
              available: enabledDates || [],
            }}
            modifiersStyles={{
              available: {
                backgroundColor: "var(--accent-subtle)",
              },
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
