"use client";

import { acceptDeal } from "@/actions/campaign/hotelCampaignActions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { TableCell, TableRow } from "@/components/ui/table";
import Image from "@/components/image";
import { getFollowerCountDescription } from "@/features/influencers/utils/enumFollowerCount";
import { getInitials } from "@/lib/common/getInitials";
import { Deal, FollowerCounts, Influencer, User } from "@prisma/client";
import { format } from "date-fns";
import { toast } from "sonner";
import { useServerAction } from "zsa-react";
import { PersonalizedContentDeal } from "./PersonalizedContentDeal";
import { Dates } from "./Dates";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { translateAgeGroups } from "@/features/influencers/utils/enumAgeGroups";
import { globalCountriesArray } from "@/lib/common/countries";

type SelectDealListRowProps = {
  deal: Deal & { influencer: Influencer & { user: User } };
  hotelId: string;
};

export function SelectDealListRow(props: SelectDealListRowProps) {
  const { deal, hotelId } = props;
  const [influencerProfileOpen, setInfluencerProfileOpen] = useState(false);

  const { execute, isPending } = useServerAction(acceptDeal, {
    onSuccess: () => {
      return toast.success(
        "Deal Accepted! Email Notification sent to the Selected Influencer!",
      );
    },
    onError: ({ err }) => {
      return toast.error(`Something went wrong. Reason: ${err.message}`);
    },
  });

  const onAccept = async () => {
    await execute({
      campaignId: deal.campaignId,
      dealId: deal.id,
      hotelId,
    });
  };

  const viewProfile = () => setInfluencerProfileOpen(!influencerProfileOpen);

  return (
    <>
      <TableRow onClick={viewProfile} className="cursor-pointer">
        <TableCell>
          {influencerProfileOpen ? (
            <ChevronUp strokeWidth={1} />
          ) : (
            <ChevronDown strokeWidth={1} />
          )}
        </TableCell>
        <TableCell className="hidden md:table-cell">
          {deal.influencer?.profile_picture ? (
            <div className="h-10 w-10">
              <Image
                src={deal.influencer.profile_picture}
                alt={deal.influencer.user.name}
                fill
                className="rounded-full object-cover"
              />
            </div>
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
              {getInitials(deal.influencer.user.name)}
            </div>
          )}
        </TableCell>
        <TableCell>{deal.influencer.user.name}</TableCell>
        {deal.influencer.instagram ? (
          <TableCell className="hidden md:table-cell">
            @
            {deal.influencer.instagram
              .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//, "")
              .replace(/^@/, "")}{" "}
          </TableCell>
        ) : (
          ""
        )}
        <TableCell className="hidden md:table-cell">
          {format(new Date(deal.selected_booking_window_from!), "dd.MM.yyyy")}
          {" - "}
          {format(new Date(deal.selected_booking_window_to!), "dd.MM.yyyy")}
        </TableCell>
        <TableCell className="hidden text-center md:table-cell">
          {deal.reels}
        </TableCell>
        <TableCell className="hidden text-center md:table-cell">
          {deal.stories}
        </TableCell>
        <TableCell className="hidden text-center md:table-cell">
          {deal.posts}
        </TableCell>
        <Dialog>
          <TableCell className="text-right">
            <DialogTrigger asChild>
              <Button className="gap-2 bg-primary">SELECT</Button>
            </DialogTrigger>
          </TableCell>

          {/* confirmation for selecting an influencer for deal - hotel should be notified on the influencer once confirm is selected */}
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Confirm Influencer Deal?</DialogTitle>
            </DialogHeader>
            <p>
              You&apos;re about to select <b>{deal.influencer.user.name}</b> for
              this campaign.
            </p>
            <Dates
              from={deal.selected_booking_window_from!}
              to={deal.selected_booking_window_to!}
            />
            <PersonalizedContentDeal selectedDeal={deal} />
            <DialogFooter>
              <DialogClose>
                <Button variant="ghost">CANCEL</Button>
              </DialogClose>
              <Button
                className="gap-2 bg-primary"
                onClick={onAccept}
                disabled={isPending}
              >
                {isPending ? "CONFIRMING..." : "CONFIRM"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </TableRow>

      {influencerProfileOpen && (
        <TableRow>
          <TableCell></TableCell>
          <TableCell colSpan={9}>
            <div className="flex flex-col p-4 md:flex-row md:space-x-16">
              {deal.influencer.profile_picture ? (
                <div className="mb-16 h-24 w-24 md:mb-4 md:mr-8 md:mt-4 md:h-36 md:w-36">
                  <Image
                    src={deal.influencer?.profile_picture ?? ""}
                    alt={deal.influencer.user.name}
                    fill
                    className="rounded-full object-cover"
                    width={144}
                    height={144}
                  />
                </div>
              ) : (
                <div className="mb-16 h-24 w-24 md:mb-4 md:mr-8 md:mt-4 md:h-36 md:w-36"></div>
              )}
              <div>
                <table className="mb-4 md:mb-0 md:mr-8">
                  <tbody>
                    <tr>
                      <td className="text-lg">{deal.influencer.user.name}</td>
                    </tr>
                    {deal.influencer.instagram && (
                      <tr>
                        <td className="font-medium text-gray-500">
                          Instagram:
                        </td>
                        <td className="py-2">
                          <a
                            href={`https://instagram.com/${deal.influencer.instagram.replace(/^(https?:\/\/)?(www\.)?instagram\.com\//, "").replace(/^@/, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline"
                          >
                            @
                            {deal.influencer.instagram
                              .replace(
                                /^(https?:\/\/)?(www\.)?instagram\.com\//,
                                "",
                              )
                              .replace(/^@/, "")}
                          </a>
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td className="font-medium text-gray-500">Location:</td>
                      <td className="py-2">{deal.influencer.location}</td>
                    </tr>
                    <tr>
                      <td className="font-medium text-gray-500">
                        Follower Count:
                      </td>
                      <td className="py-2">
                        {getFollowerCountDescription(
                          deal.influencer.follower_count as FollowerCounts,
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td className="pr-6 font-medium text-gray-500">
                        Engagement Rate:
                      </td>
                      <td className="py-2">
                        {deal.influencer.engagement_rate} %
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div>
                <table className="md:mb-0 md:mr-8">
                  <tbody>
                    <tr>
                      <td className="text-lg">Audience</td>
                    </tr>
                    <tr>
                      <td className="font-medium text-gray-500">Countries:</td>
                      <td className="py-2">
                        {deal.influencer.countries
                          .map((value) => {
                            const country = globalCountriesArray.find(
                              (country) => country.value === value,
                            );
                            return country ? country.label : value;
                          })
                          .join(", ") ?? ""}
                      </td>
                    </tr>
                    <tr>
                      <td className="font-medium text-gray-500">Cities:</td>
                      <td className="py-2">
                        {deal.influencer.cities.join(", ") ?? ""}
                      </td>
                    </tr>
                    {deal.influencer.gender_split &&
                      deal.influencer.gender_split !== 50 && (
                        <tr>
                          <td className="font-medium text-gray-500">
                            Gender split:
                          </td>
                          <td className="py-2">
                            {deal.influencer.gender_split}% Female,{" "}
                            {100 - deal.influencer.gender_split}% Male
                          </td>
                        </tr>
                      )}
                    <tr>
                      <td className="pr-6 font-medium text-gray-500">
                        Age groups:
                      </td>
                      <td className="py-2">
                        <span>
                          {deal.influencer.age_groups
                            .map((group) => translateAgeGroups(group))
                            .join(", ")}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="mb-4 px-4 text-gray-700">
              <p className="whitespace-pre-wrap leading-relaxed">
                {deal.influencer.bio}
              </p>
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}
