import { Calendar } from "@/components/ui/calendar";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/common/utils";
import { hotelCampaignSchema } from "@/schemas/hotelCampaignSchema";
import { ContentType, HotelRoom } from "@prisma/client";
import { Info } from "lucide-react";
import { useEffect, useState } from "react";
import { DateRange } from "react-day-picker";
import { useFormContext } from "react-hook-form";
import { z } from "zod";

export type MultipleDateRange = DateRange[];

export function CampaignBasicInfoFormSection({
  rooms,
  hasDeal = false,
}: {
  rooms: HotelRoom[];
  hasDeal?: boolean;
}) {
  const form = useFormContext<z.infer<typeof hotelCampaignSchema>>();
  const [dateRanges, setDateRanges] = useState<DateRange[] | undefined>(
    undefined,
  );

  // Watch contentType to enforce min nights for Story Takeover
  const contentType = form.watch("contentType");
  const maxNights = form.watch("max_nights");

  useEffect(() => {
    if (
      contentType === ContentType.STORY &&
      (typeof maxNights !== "number" || maxNights < 2)
    ) {
      if (maxNights !== 2) {
        form.setValue("max_nights", 2);
      }
    }
  }, [contentType, maxNights, form]);

  // Set default date ranges if available
  useEffect(() => {
    const form_dateRanges = form.getValues("dateRanges");

    if (form_dateRanges && form_dateRanges.length > 0) {
      const earliestDate = new Date(
        Math.min(...form_dateRanges.map((r) => new Date(r.from).getTime())),
      );
      const latestDate = new Date(
        Math.max(...form_dateRanges.map((r) => new Date(r.to).getTime())),
      );

      form.setValue("booking_window_from", earliestDate);
      form.setValue("booking_window_to", latestDate);
      form.setValue("dateRanges", [
        { from: earliestDate, to: latestDate },
      ]);
      setDateRanges([{ from: earliestDate, to: latestDate }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update form values when date ranges change
  useEffect(() => {
    if (dateRanges && dateRanges.length > 0) {
      const earliestDate = new Date(
        Math.min(...dateRanges.map((r) => r?.from?.getTime() ?? 0)),
      );
      const latestDate = new Date(
        Math.max(...dateRanges.map((r) => r?.to?.getTime() ?? 0)),
      );

      form.setValue("booking_window_from", earliestDate);
      form.setValue("booking_window_to", latestDate);
      form.setValue("dateRanges", dateRanges as { from: Date; to: Date }[]);
    }
  }, [dateRanges, form]);

  return (
    <TooltipProvider>
      <div className={cn("w-full p-6")}>
        <div className="space-y-8">
          {/* Campaign Name Input */}
          <div className="w-full">
            <FormField
              name="name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Campaign Name"
                      className="mb-20 h-12 w-full rounded-2xl border-2 text-center text-base font-medium"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Calendar */}
          <div className="flex flex-col items-center">
            <FormLabel className="mb-4">
              <h2 className="text-lg">Available Date Ranges</h2>
              {hasDeal && (
                <span className="ml-2 text-sm text-red-500">
                  (Dates cannot be modified because a deal is already created)
                </span>
              )}
            </FormLabel>
            <div className="flex w-full justify-center">
              <Calendar
                mode="range"
                defaultMonth={new Date()}
                multiRange={true}
                ranges={dateRanges}
                onRangesChange={hasDeal ? undefined : setDateRanges}
                numberOfMonths={3}
                disabled={hasDeal ? hasDeal : { before: new Date() }}
                className={hasDeal ? "pointer-events-none opacity-70" : ""}
              />
            </div>
          </div>

          {/* Maximum Nights Input */}
          <div className="flex justify-center">
            <FormField
              name="max_nights"
              control={form.control}
              render={({ field }) => (
                <FormItem className="w-[380px]">
                  <FormLabel className="mb-2 block text-center">
                    Number of Nights
                    {contentType === ContentType.STORY && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="ml-1 inline-block cursor-pointer align-middle">
                            <Info className="inline h-4 w-4" />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="top">
                          For Story Takeover campaigns, the default is 2 nights.
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      disabled={hasDeal || contentType === ContentType.STORY}
                      placeholder="Enter maximum nights allowed"
                      className="text-center font-medium"
                      min={contentType === ContentType.STORY ? 2 : 0}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
