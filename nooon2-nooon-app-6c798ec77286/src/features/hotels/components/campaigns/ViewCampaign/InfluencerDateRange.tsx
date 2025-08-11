"use client";

import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { normalizeDate } from "@/lib/common/normalizeDate";
import { useMediaQuery } from "@/lib/hooks/use-media-query";
import { DateRange } from "react-day-picker";

type InfluencerDateRangeProps = {
  startDate: Date;
  endDate: Date;
  maxNights: number;
  setDate: (date: DateRange | undefined) => void;
  date: DateRange | undefined;
  dateRanges: DateRange[];
};

export function InfluencerDateRange(props: InfluencerDateRangeProps) {
  const { maxNights, date, setDate, dateRanges } = props;
  const media = useMediaQuery("(min-width: 1000px)");

  const enabledDates = dateRanges.map((range) => ({
    from: range.from ? normalizeDate(range.from) : new Date(),
    to: range.to ? normalizeDate(range.to) : new Date(),
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Please choose the prefered date range for your stay.
        </CardTitle>
        <CardDescription>
          Only one range can be selected. Based on your selection, we will
          display requirements for your stay.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Calendar
          mode="range"
          defaultMonth={enabledDates[0]?.from || new Date()}
          selected={date}
          onSelect={setDate}
          numberOfMonths={media ? 3 : 1}
          weekStartsOn={1}
          disabled={(date) => {
            const d = normalizeDate(date);
            return !enabledDates?.some(
              (range) =>
                d && range.from && range.to && d >= range.from && d <= range.to,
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
          max={maxNights + 1}
        />
      </CardContent>
    </Card>
  );
}
