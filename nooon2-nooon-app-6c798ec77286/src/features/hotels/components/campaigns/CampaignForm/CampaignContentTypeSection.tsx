"use client";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  PlusIcon,
  MinusIcon,
  VideoIcon,
  ImageIcon,
  ImagesIcon,
  CircleFadingPlus,
  AtSign,
  Hash,
  CheckCircle2,
  XCircle,
  Sparkles,
  Link2,
} from "lucide-react";
import { cn } from "@/lib/common/utils";
import { ContentType, FollowerCounts } from "@prisma/client";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import React, { useState } from "react";

function CampaignContentTypeSection() {
  const form = useFormContext();
  const [showStoryTakeoverInfo, setShowStoryTakeoverInfo] = useState(false);

  const handleContentTypeClick = (type: ContentType) => {
    form.setValue("contentType", type);
    localStorage.setItem("contentType", type);
    if (type === ContentType.STORY && !showStoryTakeoverInfo) {
      setShowStoryTakeoverInfo(true);
    }
  };

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "inspiration_urls",
  });

  return (
    <div className="w-full rounded-lg border bg-white p-6 shadow-sm">
      <h2 className="mb-6 text-center text-xl font-semibold">
        What content type do you prefer?
      </h2>

      {/* Content Type Selection */}
      <div className="mx-auto mb-8 grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            type: ContentType.REEL,
            icon: <VideoIcon className="mb-2 h-6 w-6" />,
            name: "Reel",
          },
          {
            type: ContentType.SINGLE_PHOTO,
            icon: <ImageIcon className="mb-2 h-6 w-6" />,
            name: "Single Photo",
          },
          {
            type: ContentType.MULTIPLE_PHOTOS_POST,
            icon: <ImagesIcon className="mb-2 h-6 w-6" />,
            name: "Photo Dump",
          },
          {
            type: ContentType.STORY,
            icon: <CircleFadingPlus className="mb-2 h-6 w-6" />,
            name: "Story Takeover",
          },
        ].map(({ type, icon, name }) => (
          <div
            key={type}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center rounded-lg border p-6 transition-all",
              "hover:border-primary",
              form.watch("contentType") === type
                ? "border-primary bg-primary"
                : "border-gray-200",
            )}
            onClick={() => handleContentTypeClick(type)}
          >
            {icon}
            <span className="text-sm font-medium">{name}</span>
          </div>
        ))}
      </div>

      {/* Posting Guidelines Section (now for all content types) */}
      <div className="mx-auto mb-8 max-w-2xl rounded-lg border bg-gray-50 p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold text-primary">
          Posting Guidelines{" "}
          <span className="text-xs font-normal text-gray-500">(optional)</span>
        </h3>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label className="mb-1 block font-medium">
              <AtSign className="mr-1 inline-block h-4 w-4 align-text-bottom" />{" "}
              Accounts to tag
            </label>
            <Input
              {...form.register("postingGuidelines.accountsToTag")}
              placeholder="@yourhotel, @brandpartner"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium">
              <Hash className="mr-1 inline-block h-4 w-4 align-text-bottom" />{" "}
              Hashtags to use{" "}
              <span className="text-xs font-normal text-gray-500">
                (divided by comma)
              </span>
            </label>
            <Input
              {...form.register("postingGuidelines.hashtags")}
              placeholder="#yourhotel, #city, #experience"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium">
              <CheckCircle2 className="mr-1 inline-block h-4 w-4 align-text-bottom" />{" "}
              Do&apos;s
            </label>
            <Textarea
              {...form.register("postingGuidelines.dos")}
              placeholder="What should the influencer do?"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium">
              <XCircle className="mr-1 inline-block h-4 w-4 align-text-bottom" />{" "}
              Don&apos;ts
            </label>
            <Textarea
              {...form.register("postingGuidelines.donts")}
              placeholder="What should the influencer avoid?"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium">
              <Sparkles className="mr-1 inline-block h-4 w-4 align-text-bottom" />{" "}
              Tone & Style
            </label>
            <select
              {...form.register("postingGuidelines.tone")}
              className="w-full rounded-lg border p-2"
            >
              <option value="">Select tone</option>
              <option value="luxury">Luxury</option>
              <option value="adventure">Adventure</option>
              <option value="family">Family</option>
              <option value="romantic">Romantic</option>
              <option value="wellness">Wellness</option>
              <option value="urban">Urban</option>
            </select>
          </div>
        </div>
      </div>

      {/* Story Takeover Info Modal */}
      <Dialog
        open={showStoryTakeoverInfo}
        onOpenChange={setShowStoryTakeoverInfo}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>24h Story Takeover Campaign</DialogTitle>
            <DialogDescription>
              <div className="mt-2 space-y-6">
                {/* What is it? */}
                <div>
                  <div className="mb-1 font-semibold text-primary">
                    What is it?
                  </div>
                  <div>
                    A 24h Story Takeover campaign allows a selected influencer
                    to &quot;take over&quot; your hotel&apos;s Instagram Stories
                    for a full day during their stay. The influencer will share
                    authentic, real-time content directly from your hotel&apos;s
                    account, giving their audience an inside look at the guest
                    experience.
                  </div>
                </div>
                {/* How will it help your hotel? */}
                <div>
                  <div className="mb-1 font-semibold text-primary">
                    How will it help your hotel?
                  </div>
                  <ul className="ml-6 mt-2 list-disc text-left text-sm">
                    <li>
                      <span className="font-medium">
                        Boosts Brand Visibility:
                      </span>{" "}
                      Reach new audiences by leveraging the influencer&apos;s
                      creativity and following.
                    </li>
                    <li>
                      <span className="font-medium">
                        Drives Real Engagement:
                      </span>{" "}
                      Authentic, in-the-moment content increases trust and
                      interaction.
                    </li>
                    <li>
                      <span className="font-medium">
                        Showcases Unique Experiences:
                      </span>{" "}
                      Highlight your hotel&apos;s best features and services in
                      a dynamic, engaging way.
                    </li>
                    <li>
                      <span className="font-medium">
                        Generates Social Proof:
                      </span>{" "}
                      Influencer endorsements build credibility and inspire
                      future bookings.
                    </li>
                  </ul>
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  You can coordinate Instagram access securely at check-in.
                  <br />
                  {/* <a href="#" className="text-primary underline">
                    See our guide for more details
                  </a> */}
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogClose asChild>
            <Button className="mt-4 w-full" variant="outline">
              Got it!
            </Button>
          </DialogClose>
        </DialogContent>
      </Dialog>

      {/* Two Column Layout for Information and Categories */}
      <div className="mx-auto grid max-w-2xl grid-cols-2 gap-6">
        {/* Left Column: Information for Influencer */}
        <div>
          <h3 className="mb-2 text-sm font-medium">
            Information for influencer
          </h3>
          <Textarea
            {...form.register("instructions_influencer")}
            className="min-h-[120px] w-full rounded-lg bg-gray-50"
            placeholder="Add information for the influencer..."
          />
          <div className="mt-6">
            <FormField
              control={form.control}
              name="hotelContactEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Email for Influencer</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g. manager@hotel.com"
                      type="email"
                      className="rounded-full bg-gray-50"
                    />
                  </FormControl>
                  <p className="mt-1 text-xs text-gray-500">
                    This email will be shared with the influencer for
                    campaign-related questions.
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Right Column: Follower Count Selection */}
        <div>
          <h3 className="mb-2 text-sm font-medium">Follower Count</h3>
          <div className="flex h-[240px] flex-col justify-between rounded-lg border bg-gray-50 p-6">
            <FormField
              control={form.control}
              name="follower_count"
              render={() => (
                <FormItem>
                  <div className="space-y-4">
                    {Object.entries(FollowerCounts).map(([key, value]) => (
                      <FormField
                        key={key}
                        control={form.control}
                        name="follower_count"
                        render={({ field }) => (
                          <FormItem className="flex items-center space-x-3">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(
                                  key as FollowerCounts,
                                )}
                                onCheckedChange={(checked) => {
                                  const updatedValue = checked
                                    ? [...(field.value || []), key]
                                    : field.value?.filter(
                                        (item: string) => item !== key,
                                      );
                                  field.onChange(updatedValue);
                                }}
                              />
                            </FormControl>
                            <FormLabel className="text-sm font-normal">
                              {key === "Micro"
                                ? "Micro (10,000-100,000)"
                                : key === "MidTier"
                                  ? "Mid-Tier (100,000-500,000)"
                                  : key === "Macro"
                                    ? "Macro (500,000-1 million)"
                                    : "Mega (1 million +)"}
                            </FormLabel>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                </FormItem>
              )}
            />
          </div>
        </div>
      </div>

      {/* Instagram Booking Link */}
      <div className="mx-auto gap-6 max-w-2xl">
        <div className="mt-6">
            <FormField
              control={form.control}
              name="instagram_story_url"
              render={() => (
                <FormItem>
                  <FormLabel>Booking Link</FormLabel>
                  <FormControl>
                    <Input
                      {...form.register("instagram_story_url")}
                      className="rounded-full bg-gray-50"
                    />
                  </FormControl>
                  <p className="mt-1 text-xs text-gray-500">
                    This link will be shared in the instagram post that the influencer will create.
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
      </div>

      {/* Inspiration URLs Section */}
      <div className="mx-auto mt-8 max-w-2xl">
        <h3 className="mb-4 text-center text-sm font-medium">
          Add videos or photo links to content that you would like the
          influencer to take inspiration from
        </h3>

        <div className="space-y-3">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-center gap-2">
              <Input
                placeholder="URL Link"
                {...form.register(`inspiration_urls.${index}`)}
                className="rounded-full bg-gray-50"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => remove(index)}
                className="shrink-0"
              >
                <MinusIcon className="h-4 w-4" />
              </Button>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            onClick={() => append("")}
            className="w-full rounded-full"
          >
            <PlusIcon className="mr-2 h-4 w-4" />
            Add Link
          </Button>
        </div>
      </div>
    </div>
  );
}

export default CampaignContentTypeSection;
