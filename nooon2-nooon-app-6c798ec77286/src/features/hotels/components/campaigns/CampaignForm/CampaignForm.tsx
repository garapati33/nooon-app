"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useServerAction } from "zsa-react";
import { Form } from "@/components/ui/form";
import { Button, buttonVariants } from "@/components/ui/button";
import { toast } from "sonner";
import { ArrowRight, Save, Trash } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/common/utils";
import {
  AgeGroups,
  Benefit,
  CampaignStatus,
  FollowerCounts,
  HotelRoom,
  ContentType,
} from "@prisma/client";
import { hotelCampaignSchema } from "@/schemas/hotelCampaignSchema";
import { CampaignRoomAndBenefitsSection } from "./CampaignRoomAndBenefitsSection";
import { CampaignAudienceFormSection } from "./CampaignAudienceSection";
import { CampaignInformationsSection } from "./CampaignInformationsSection";
import ContentTypeSection from "./CampaignContentTypeSection";
import {
  GetCampaignEditById,
  createNewCampaign,
  deleteDraftCampaign,
} from "@/actions/campaign/hotelCampaignActions";
import { useSearchParams } from "next/navigation";
import { CampaignBasicInfoFormSection } from "./CampaignBasicInfoSection";
import { usePathname } from "next/navigation";

type CampaignFormProps = {
  hotelId: string;
  rooms: HotelRoom[];
  benefits: Benefit[];
  campaign?: GetCampaignEditById;
  canCreate?: boolean;
  copy?: boolean;
  hasDeal?: boolean;
  hotelAccounts?: string;
  hotelHashtags?: string;
};

type PostingGuidelines = {
  accountsToTag?: string;
  hashtags?: string;
  dos?: string;
  donts?: string;
  tone?: string;
};

// Allows for campaign editing and creation
export function CampaignForm(props: CampaignFormProps) {
  const {
    hotelId,
    campaign,
    rooms,
    benefits,
    canCreate,
    copy,
    hasDeal,
    hotelAccounts,
    hotelHashtags,
  } = props;

  const searchParams = useSearchParams();
  const isOnboarding = searchParams.get("isOnboarding") === "true";
  const isEditing = !!campaign;

  const pathname = usePathname();
  const pathSegments = pathname.split("/").filter(Boolean);
  const lastSegment = pathSegments[pathSegments.length - 1];

  const isCopy = lastSegment === "copy";

  // Replaces benefits with already saved benefits (if they exist)
  const formatBenefitsIfEditing = () => {
    if (isEditing) {
      return props.benefits.map((propBenefit) => {
        const matchingBenefit = campaign.benefits.find(
          (b) => b.benefitId === propBenefit.id,
        );
        if (matchingBenefit) {
          return { ...propBenefit, amount: matchingBenefit.amount };
        }
        return propBenefit;
      });
    }
    return props.benefits;
  };

  function buildPostingGuidelines(campaign?: any): PostingGuidelines {
    const pg = campaign?.postingGuidelines ?? {};

    return {
      accountsToTag: pg.accountsToTag?.trim() || hotelAccounts || "",
      hashtags: pg.hashtags?.trim() || hotelHashtags || "",
      dos: pg.dos ?? "",
      donts: pg.donts ?? "",
      tone: pg.tone ?? "",
    };
  }

  const form = useForm<z.infer<typeof hotelCampaignSchema>>({
    resolver: zodResolver(hotelCampaignSchema),
    defaultValues: {
      name: isCopy ? `Copy of ${campaign?.name}` : campaign?.name ?? "",
      hotelRoomId: campaign?.hotelRoomId ?? "",
      benefits: isEditing ? formatBenefitsIfEditing() : props.benefits ?? [],
      age_group: campaign?.age_group ?? [AgeGroups.Ages_25_34],
      gender_split: campaign?.gender_split ?? null,
      follower_count: campaign?.follower_count ?? [FollowerCounts.Micro],
      interests: campaign?.interests ?? [],
      instructions_influencer: campaign?.instructions_influencer ?? "",
      instructions_nooon: campaign?.instructions_nooon ?? "",
      countries: campaign?.countries ?? [],
      cities: campaign?.cities ?? [],
      max_nights: campaign?.max_nights ?? 0,
      open_location: campaign?.open_location ?? [],
      status: campaign?.status ?? "DRAFT",
      campaignId: campaign?.id,
      booking_window_from: isCopy
        ? undefined
        : campaign?.booking_window_from ?? undefined,
      booking_window_to: isCopy
        ? undefined
        : campaign?.booking_window_to ?? undefined,
      dateRanges: isCopy
        ? undefined
        : campaign?.dateRanges
          ? (
            campaign.dateRanges as unknown as Array<{
              from: string | Date;
              to: string | Date;
            }>
          ).map((range) => ({
            from:
              range.from instanceof Date ? range.from : new Date(range.from),
            to: range.to instanceof Date ? range.to : new Date(range.to),
          }))
          : [],
      isOnboarding: isOnboarding ?? false,
      contentType: campaign?.contentType ?? ContentType.REEL,
      inspiration_urls: campaign?.inspiration_urls ?? [],
      instagram_story_url: campaign?.instagram_story_url ?? undefined,
      postingGuidelines: buildPostingGuidelines(campaign),
      hotelContactEmail: campaign?.hotelContactEmail ?? "",
    },
  });

  const { execute: executeCreate, isPending: isCreatePending } =
    useServerAction(createNewCampaign, {
      onSuccess: () => {
        return toast.success("New campaign created!");
      },
      onError: ({ err }) => {
        return toast.error(`Something went wrong, reason: ${err.message}`);
      },
    });

  const { execute: executeDeleteDraft, isPending: isDeleteDraftPending } =
    useServerAction(deleteDraftCampaign, {
      onSuccess: () => {
        return toast.success("Campaign deleted");
      },
      onError: ({ err }) => {
        return toast.error(`Something went wrong, reason: ${err.message}`);
      },
    });

  const onSubmit = async (
    values: z.infer<typeof hotelCampaignSchema>,
    event: React.BaseSyntheticEvent | undefined,
  ) => {
    try {
      // Type the native event as a submit event
      const nativeEvent = event?.nativeEvent as SubmitEvent | undefined;
      const clickedStatus =
        nativeEvent?.submitter?.getAttribute("value") ?? "DRAFT";

      // Update the form value with the new status
      form.setValue("status", clickedStatus as CampaignStatus);

      if (isCopy) {
        delete values.campaignId;
      }

      await executeCreate({
        ...values,
        status: clickedStatus as CampaignStatus,
        hotelId,
        isOnboarding: isOnboarding ?? false,
      });
    } catch (error) {
      console.error("Form submission error:", error);
    }
  };

  const onError = (error: any) => {
    if (error.dateRanges) {
      toast.error("Please select a date range.");
    }
  };

  const isPending = isCreatePending || isDeleteDraftPending;

  const heading = isCopy
    ? "Copying a previous campaign as a template"
    : isOnboarding
      ? "Let's create your first draft campaign"
      : isEditing
        ? "Edit Campaign"
        : "Create New Campaign";

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit, onError)}>
        <div className="space-y-16">
          {/* Header Section */}
          <div className="mt-4 text-center">
            <h1 className="text-3xl font-semibold text-[#1D1B4B]">{heading}</h1>
          </div>

          {/* Form Sections */}
          <div className="mx-auto max-w-4xl space-y-8">
            <CampaignBasicInfoFormSection rooms={rooms} hasDeal={hasDeal} />
            <ContentTypeSection />
            <CampaignRoomAndBenefitsSection
              rooms={rooms}
              benefits={benefits}
              hasDeal={hasDeal}
            />
            <CampaignAudienceFormSection />
            <CampaignInformationsSection />

            {/* Form actions */}
            <div className="mx-auto mb-32 mt-32 max-w-4xl">
              {isOnboarding ? (
                <div className="flex items-center justify-center gap-8 pb-5">
                  <p className="text-bold text-lg font-medium">
                    Save as draft now and you can always edit it later
                  </p>
                  <Button
                    type="submit"
                    disabled={isPending}
                    className="gap-2 rounded-full bg-primary px-8"
                    onClick={() => form.setValue("status", "DRAFT")}
                    value="DRAFT"
                  >
                    {isCreatePending ? "SAVING..." : "Proceed"}
                  </Button>
                </div>
              ) : (
                <div className="flex justify-center gap-4">
                  <Link
                    className={cn(buttonVariants({ variant: "ghost" }))}
                    href={`/dashboard/hotel/${hotelId}/campaigns`}
                  >
                    CANCEL
                  </Link>
                  {campaign &&
                    campaign.id &&
                    campaign.status === CampaignStatus.DRAFT &&
                    !isCopy && (
                      <Button
                        type="submit"
                        disabled={isPending}
                        className="gap-2"
                        variant="outline"
                        onClick={() =>
                          executeDeleteDraft({
                            campaignId: campaign.id,
                            hotelId,
                          })
                        }
                      >
                        {isDeleteDraftPending
                          ? "DELETING DRAFT..."
                          : "DELETE DRAFT"}
                        <Trash size={16} />
                      </Button>
                    )}

                  <Button
                    type="submit"
                    disabled={isPending}
                    className="gap-2"
                    variant="outline"
                    onClick={() =>
                      form.setValue(
                        "status",
                        campaign?.status === "INTERNAL" ? "INTERNAL" : "DRAFT",
                      )
                    }
                    value={
                      campaign?.status === "INTERNAL" ? "INTERNAL" : "DRAFT"
                    }
                  >
                    {isCreatePending ? "SAVING..." : "SAVE"}
                    <Save size={16} />
                  </Button>

                  {((campaign?.id && campaign.status === CampaignStatus.DRAFT && !isCopy) ||
                    (!isOnboarding && !isEditing)) && (
                      <Button
                        type="submit"
                        disabled={isPending || (!canCreate && !campaign?.id)}
                        className="gap-2 rounded-full bg-primary px-8 text-white"
                        value="INTERNAL"
                        onClick={() => {
                          form.setValue("status", "INTERNAL");
                        }}
                      >
                        {isPending ? "Publishing..." : "Publish"}
                        <ArrowRight />
                      </Button>
                    )}
                </div>
              )}
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
}
