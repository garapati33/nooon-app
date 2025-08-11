"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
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
import { getInitials } from "@/lib/common/getInitials";
import {
  Benefit,
  BenefitToCampaign,
  Campaign,
  Deal,
  FollowerCounts,
  Influencer,
  User,
} from "@prisma/client";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { useServerAction } from "zsa-react";
import { createDealsSchema } from "@/schemas/dealSchema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/common/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { createDealsForInfluecer } from "@/actions/campaign/workerCampaignActions";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import Image from "@/components/image";
import { getFollowerCountDescription } from "@/features/influencers/utils/enumFollowerCount";
import { globalCountriesArray } from "@/lib/common/countries";
import { translateAgeGroups } from "@/features/influencers/utils/enumAgeGroups";

type MatchingInfluencerRowProps = {
  influencer: Influencer & { user: User; deals: Deal[] };
  campaign: Campaign;
  roomPrice: number;
  hotelName: string;
  benefits: (BenefitToCampaign & { benefit: Benefit })[];
};

export function MatchingInfluencerRow(props: MatchingInfluencerRowProps) {
  const { influencer, campaign, roomPrice, hotelName, benefits } = props;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [influencerProfileOpen, setInfluencerProfileOpen] = useState(false);

  const form = useForm<z.infer<typeof createDealsSchema>>({
    resolver: zodResolver(createDealsSchema),
    defaultValues: {
      campaignId: campaign.id,
      deals: influencer.deals ?? [],
      hotelName: hotelName,
      influencerEmail: influencer.user.email,
    },
  });

  const { fields, append } = useFieldArray({
    control: form.control,
    name: "deals",
  });

  useEffect(() => {
    if (influencer.deals.length === 0) {
      for (let i = 0; i < campaign.max_nights; i++) {
        append({
          nights: i + 1,
          posts: 0,
          reels: 0,
          stories: 0,
          campaignId: props.campaign.id,
          influencerId: influencer.id,
        });
      }
    }

    return () => {
      form.reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { execute, isPending } = useServerAction(createDealsForInfluecer, {
    onSuccess: () => {
      setDialogOpen(false);
      return toast.success("Deals created successfully!");
    },
    onError: ({ err }) => {
      return toast.error(`Something went wrong. Reason: ${err.message}`);
    },
  });

  const onSubmit = async (values: z.infer<typeof createDealsSchema>) => {
    if (values.deals.length > campaign.max_nights) return;
    await execute({
      ...values,
    });
  };

  const watchedFields = form.watch("deals");
  const influencerHasDealsInCampaign = influencer.deals.length > 0;
  let influencerHasAppliedForCampaign = false;

  if (influencerHasDealsInCampaign) {
    influencerHasAppliedForCampaign =
      influencer.deals[0]?.status === "PROPOSED";
  }

  const { post_price, story_price, reel_price } = influencer;

  const calculateInfluencerTotal = (fieldIdx: number) => {
    const reelTotal = watchedFields[fieldIdx].reels * (reel_price as number);
    const storiesTotal =
      watchedFields[fieldIdx].stories * (story_price as number);
    const postsTotal = watchedFields[fieldIdx].posts * (post_price as number);

    return reelTotal + storiesTotal + postsTotal;
  };

  const calculateHotelTotal = (fieldIdx: number) => {
    const roomTotal = roomPrice * (fieldIdx + 1);

    const benefitsTotal = benefits.reduce((sum, benefit) => {
      const benefitPrice = benefit.benefit.price;
      const benefitAmount = benefit.amount;
      return sum + benefitPrice * benefitAmount;
    }, 0);

    return roomTotal + benefitsTotal;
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
          {influencer?.profile_picture ? (
            <div className="h-10 w-10">
              <Image
                src={influencer.profile_picture}
                alt={influencer.user.name}
                fill
                className="rounded-full object-cover"
              />
            </div>
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
              {getInitials(influencer.user.name)}
            </div>
          )}
        </TableCell>
        <TableCell>{influencer.user.name}</TableCell>
        <TableCell>{influencer.follower_count}</TableCell>
        <TableCell>
          <Badge className={cn(influencerHasDealsInCampaign && "bg-primary")}>
            {influencerHasDealsInCampaign ? "YES" : "NO"}
          </Badge>
        </TableCell>
        <TableCell>
          {influencerHasAppliedForCampaign ? <Check /> : ""}
        </TableCell>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <TableCell className="text-right">
            <DialogTrigger asChild>
              <Button
                className="gap-2 bg-primary"
                disabled={influencerHasDealsInCampaign}
              >
                Create Deals
              </Button>
            </DialogTrigger>
          </TableCell>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Create deals for {influencer.user.name}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form
                className="space-y-4"
                onSubmit={form.handleSubmit(onSubmit)}
              >
                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="grid grid-cols-6 gap-4 border-b p-4"
                  >
                    <FormLabel className="flex items-center justify-center text-lg">
                      {index + 1} night
                    </FormLabel>
                    <FormItem>
                      <FormLabel className="text-muted-foreground">
                        Influencer €
                      </FormLabel>
                      <Input
                        disabled={true}
                        value={calculateInfluencerTotal(index)}
                      />
                    </FormItem>
                    <FormItem>
                      <FormLabel className="text-muted-foreground">
                        Hotel €
                      </FormLabel>
                      <Input
                        disabled={true}
                        value={calculateHotelTotal(index)}
                      />
                    </FormItem>
                    <FormField
                      control={form.control}
                      name={`deals.${index}.reels`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Reels</FormLabel>
                          <FormControl>
                            <Input {...field} type="number" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`deals.${index}.posts`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Posts</FormLabel>
                          <FormControl>
                            <Input {...field} type="number" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`deals.${index}.stories`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Stories</FormLabel>
                          <FormControl>
                            <Input {...field} type="number" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                ))}
                {Array.isArray(form.formState.errors.deals) && (
                  <FormMessage>
                    {
                      form.formState.errors.deals.find((error) => error?.root)
                        .root.message
                    }
                  </FormMessage>
                )}
                <DialogFooter>
                  <DialogClose
                    className={buttonVariants({ variant: "ghost" })}
                    type="button"
                  >
                    CANCEL
                  </DialogClose>
                  <Button
                    className="gap-2 bg-primary"
                    type="submit"
                    disabled={isPending}
                  >
                    {isPending ? "SUBMITTING..." : "SUBMIT"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </TableRow>
      {influencerProfileOpen && (
        <TableRow>
          <TableCell></TableCell>
          <TableCell colSpan={6}>
            <div className="flex flex-col p-4 md:flex-row md:space-x-16">
              {influencer.profile_picture ? (
                <div className="mb-16 h-24 w-24 md:mb-4 md:mr-8 md:mt-4 md:h-36 md:w-36">
                  <Image
                    src={influencer?.profile_picture ?? ""}
                    alt={influencer.user.name}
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
                      <td className="text-lg">{influencer.user.name}</td>
                    </tr>
                    {influencer.instagram && (
                      <tr>
                        <td className="font-medium text-gray-500">
                          Instagram:
                        </td>
                        <td className="py-2">
                          <a
                            href={`https://instagram.com/${influencer.instagram.replace(/^(https?:\/\/)?(www\.)?instagram\.com\//, "").replace(/^@/, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline"
                          >
                            @
                            {influencer.instagram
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
                      <td className="py-2">{influencer.location}</td>
                    </tr>
                    <tr>
                      <td className="font-medium text-gray-500">
                        Follower Count:
                      </td>
                      <td className="py-2">
                        {getFollowerCountDescription(
                          influencer.follower_count as FollowerCounts,
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td className="pr-6 font-medium text-gray-500">
                        Engagement Rate:
                      </td>
                      <td className="py-2">{influencer.engagement_rate} %</td>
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
                        {influencer.countries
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
                        {influencer.cities.join(", ") ?? ""}
                      </td>
                    </tr>
                    {influencer.gender_split &&
                      influencer.gender_split !== 50 && (
                        <tr>
                          <td className="font-medium text-gray-500">
                            Gender split:
                          </td>
                          <td className="py-2">
                            {influencer.gender_split}% Female,{" "}
                            {100 - influencer.gender_split}% Male
                          </td>
                        </tr>
                      )}
                    <tr>
                      <td className="pr-6 font-medium text-gray-500">
                        Age groups:
                      </td>
                      <td className="py-2">
                        <span>
                          {influencer.age_groups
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
                {influencer.bio}
              </p>
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}
