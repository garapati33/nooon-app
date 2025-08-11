"use client";

import { Campaign, Deal, Hotel } from "@prisma/client";
import { InfluencerDateRange } from "./InfluencerDateRange";
import { PersonalizedContentDeal } from "./PersonalizedContentDeal";
import { useState } from "react";
import { intervalToDuration } from "date-fns";
import { DateRange } from "react-day-picker";
import { useServerAction } from "zsa-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/common/utils";
import { HotelIcon, MapPin } from "lucide-react";
import { applyForDeal } from "@/actions/campaign/influencerCampaignActions";
import { Dates } from "./Dates";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";

type InfluencerDealSelectionProps = {
  campaign: Campaign;
  deals: Deal[];
  hotel: Hotel;
  dateRanges: DateRange[];
};

export function InfluencerDealSelection(props: InfluencerDealSelectionProps) {
  const { campaign, deals, hotel, dateRanges } = props;

  const [selectedDeal, setSelectedDeal] = useState<Deal | undefined>(undefined);
  const [date, setDate] = useState<DateRange | undefined>();
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const findMatchingDealFromDate = (from: Date, to: Date) => {
    const duration = intervalToDuration({
      start: from,
      end: to,
    }).days;

    const matchingDeal = deals.find((deal) => deal.nights === duration);
    setSelectedDeal(matchingDeal);
  };

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    setDate(range);
    if (range?.from && range?.to) {
      findMatchingDealFromDate(range.from, range.to);
    } else {
      setSelectedDeal(undefined);
    }
  };

  const { execute, isPending } = useServerAction(applyForDeal, {
    onSuccess: () => {
      return toast.success("Applied to campaign succesfully!");
    },
    onError: ({ err }) => {
      return toast.error(`Something went wrong. Reason: ${err.message}`);
    },
  });

  const onApply = async () => {
    if (!selectedDeal || !date?.from || !date?.to) return;
    await execute({
      dealId: selectedDeal.id,
      campaignId: selectedDeal.campaignId,
      fromDate: date.from,
      toDate: date.to,
    });
  };

  return (
    <>
      <InfluencerDateRange
        dateRanges={dateRanges}
        date={date}
        setDate={handleDateRangeSelect}
        maxNights={campaign.max_nights}
        startDate={new Date(campaign.booking_window_from)}
        endDate={new Date(campaign.booking_window_to)}
      />
      <PersonalizedContentDeal selectedDeal={selectedDeal} />

      {/* CONFIRMATION DIALOG */}
      <div className="pb-12">
        <Dialog>
          <DialogTrigger
            className={cn(buttonVariants(), "gap-2 bg-primary")}
            disabled={!selectedDeal || !date}
          >
            APPLY FOR DEAL
          </DialogTrigger>
          <DialogContent className="max-h-screen max-w-3xl overflow-y-scroll">
            <DialogHeader>
              <DialogTitle>Please confirm</DialogTitle>
              <DialogDescription>
                You are applying for a collaboration deal with a hotel. Please
                confirm that the information is correct and you agree to the
                deal if the hotel chooses you for it.
              </DialogDescription>
            </DialogHeader>
            <p className="flex items-center gap-2 font-semibold">
              <HotelIcon size={20} className="text-foreground" />
              {hotel.name}
            </p>
            <p className="flex items-center gap-2 font-semibold">
              <MapPin size={20} className="text-foreground" />
              {hotel.address}
            </p>
            <Dates from={date?.from!} to={date?.to!} />
            <PersonalizedContentDeal selectedDeal={selectedDeal} />

            {/* Checkbox for confirmation */}
            <div className="flex gap-3">
              <Checkbox
                onClick={() => setAcceptedTerms((prev) => !prev)}
                checked={acceptedTerms}
                className="mt-1 bg-red-400"
              />
              <p>
                I understand that I am applying for a collaboration deal with
                the above hotel and I also understand that if I violate any
                terms of the deal, appropriate action will be taken in
                accordance with Nooon&apos;s
                <Link
                  href="https://nooon.life/terms-and-conditions/"
                  className="ml-1 font-medium text-secondary underline"
                  target="_blank"
                >
                  Terms of Service
                </Link>{" "}
                and
                <Link
                  href="https://nooon.life/privacy-policy/"
                  className="ml-1 font-medium text-secondary underline"
                  target="_blank"
                >
                  Privacy Policy
                </Link>
              </p>
            </div>

            <DialogFooter>
              <DialogClose className={buttonVariants({ variant: "ghost" })}>
                CLOSE
              </DialogClose>
              <Button
                onClick={onApply}
                disabled={isPending || !selectedDeal || !acceptedTerms}
                className={cn(buttonVariants(), "gap-2 bg-primary")}
              >
                {isPending ? "APPLYING..." : "APPLY FOR DEAL"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
