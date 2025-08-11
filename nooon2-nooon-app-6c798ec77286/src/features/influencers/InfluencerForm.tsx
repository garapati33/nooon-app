"use client";

import { z } from "zod";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useServerAction } from "zsa-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button, buttonVariants } from "@/components/ui/button";
import { editInfluencerAction } from "@/actions/influencerActions";
import { influencerFormSchema } from "@/schemas/influencerSchema";
import { cn } from "@/lib/common/utils";
import {
  Interests,
  UserType,
  FollowerCounts,
  Influencer,
  User,
} from "@prisma/client";
import { Input } from "@/components/ui/input";
import { enumInterests, interestDisplayMap } from "./utils/enumInterests";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { InfluencerFormNooon } from "./components/InfluencerFormNooon";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { ImageUpload } from "@/components/ImageUpload/client";
import { useMemo, useRef, useState } from "react";
import { useMediaQuery } from "@/lib/hooks/use-media-query";
import InstagramStatus from "./components/InfluencerInstagramStatus";
import { countriesArray } from "@/utils/locationData";
import { State } from "country-state-city";
import { SearchableSelect } from "@/components/ui/searchable-select";

type InfluencerFormProps = {
  userRole: UserType;
  influencer: Influencer & { user: User };
  returnUrl?: string;
};

/**
 * TODOS:
 * Influencer pricing has to be validated as 2 decimal places in schema.
 * eg: price cannot be 12.735 -> it has to be 12.73 or 12.7 or 12
 *
 *
 */
export function InfluencerForm({
  userRole,
  influencer,
  returnUrl = "",
}: InfluencerFormProps) {
  const [image, setImage] = useState<string | null>(
    influencer?.profile_picture || null,
  );
  const [expanded, setExpanded] = useState(false);
  const stateRef = useRef<HTMLButtonElement | null>(null);

  const isSm = useMediaQuery("(min-width: 768px)");

  const form = useForm<z.infer<typeof influencerFormSchema>>({
    resolver: zodResolver(influencerFormSchema),
    defaultValues: {
      name: influencer?.user.name ?? "",
      email: influencer?.user.email ?? "",
      // nationality: influencer.countries ?? "",
      userId: influencer?.userId ?? "",
      instagram: influencer?.instagram ?? "",
      address: influencer?.address ?? "",
      country: influencer?.country ?? "",
      state: influencer?.state ?? "",
      phone: influencer?.phone ?? "",
      location: influencer?.location ?? "",
      bio: influencer?.bio ?? "",
      interests: influencer?.interests ?? [],
      post_price: influencer?.post_price ?? 0,
      reel_price: influencer?.reel_price ?? 0,
      story_price: influencer?.story_price ?? 0,
      fake_followers: influencer?.fake_followers ?? 0,
      engagement_rate: influencer?.engagement_rate ?? 0,
      follower_count: influencer?.follower_count ?? FollowerCounts.Micro,
      age_groups: influencer?.age_groups ?? [],
      gender_split: influencer?.gender_split ?? 50,
      open_location: influencer?.open_location ?? [],
      countries: influencer?.countries ?? [],
      states: influencer?.states ?? [],
      cities: influencer?.cities ?? [],
      status: influencer?.status ?? "PENDING",
      nationality: influencer?.nationality ?? "",
    },
    mode: "onSubmit",
    shouldFocusError: true,
  });

  const selectedCountry = useWatch({
    control: form.control,
    name: "country",
  });

  const statesArray = useMemo(() => {
    return selectedCountry
      ? State.getStatesOfCountry(selectedCountry).map((state) => ({
          label: state.name,
          value: state.name,
        }))
      : [];
  }, [selectedCountry]);

  const { isDirty } = form.formState;
  const { execute, isPending } = useServerAction(editInfluencerAction, {
    onSuccess: () => {
      form.reset(form.getValues());
      return toast.success("Successfully edited influencer information.");
    },
    onError: ({ err }) => {
      console.log(err.message);
      return toast.error(
        `Failed to edit influencer information. Reason: ${err.message}`,
      );
    },
  });

  const onChangeFiles = (files: string[]) => {
    if (files.length > 0) {
      setImage(files[0]);
    } else {
      setImage(null);
    }
  };

  const onSubmit = async (values: z.infer<typeof influencerFormSchema>) => {
    const selectedCountry = values.country;
    const selectedState = values.state;
    const states = State.getStatesOfCountry(selectedCountry);
    const hasStates = states.length > 0;

    // set error to state if country has states and state is not selected
    if (hasStates && (!selectedState || selectedState.trim() === "")) {
      form.setError("state", {
        type: "manual",
        message: "State is required for the selected country",
      });
      stateRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    } else {
      form.clearErrors("state");
    }

    await execute({ ...values, profile_picture: image || "" });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid grid-cols-2 gap-4">
          {userRole === "NOOON_WORKER" && (
            <Card className="col-span-2">
              <CardHeader>
                <CardTitle>Influencer Profile</CardTitle>
                <CardDescription className="text-balance leading-relaxed">
                  Please provide up to date information about the influencer and
                  their audience before accepting influencer to the platform.
                  Influencer can only view and fill Personal Info and Interests
                  sections.
                </CardDescription>
              </CardHeader>
            </Card>
          )}
          {userRole === "INFLUENCER" && !!influencer.instagram && (
            <Card className="col-span-2">
              <CardHeader>
                <CardTitle>Edit Profile</CardTitle>
                <CardDescription className="text-larger text-balance leading-relaxed"></CardDescription>
              </CardHeader>
            </Card>
          )}
          {userRole === "INFLUENCER" && !!influencer.instagram && (
            <Card className="col-span-2">
              <CardHeader>
                <CardTitle>Instagram</CardTitle>
                <CardDescription className="text-larger text-balance leading-relaxed">
                  Connect your Instagram account to enable hotels to track
                  engagement analytics for the content you post as part of your
                  deals.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <InstagramStatus
                  instagramToken={influencer.instagramToken}
                  instagramTokenExpiry={influencer.instagramTokenExpiry}
                />
              </CardContent>
            </Card>
          )}{" "}
          {userRole === "INFLUENCER" &&
            (!influencer.instagram || influencer.instagram === "") && (
              <Card className="col-span-2">
                <CardHeader>
                  {" "}
                  <CardTitle>Create Profile</CardTitle>
                  <CardDescription className="text-larger text-balance leading-relaxed">
                    Please fill out your information so hotels can know a bit
                    more about you and you can start using nooon!
                  </CardDescription>
                </CardHeader>
              </Card>
            )}
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>Personal Info</CardTitle>
              <CardDescription className="text-balance leading-relaxed"></CardDescription>
            </CardHeader>
            <CardContent className="space-y-12">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
                <div className="flex flex-row items-center justify-center">
                  <ImageUpload
                    folder={`influencer_${influencer?.userId}`}
                    maxFiles={1}
                    onChange={onChangeFiles}
                    variant="small"
                    initialFiles={image}
                  />
                </div>
                <FormField
                  name="name"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="after:text-red-500 after:content-['*']">
                        Full Name
                      </FormLabel>
                      <FormControl>
                        <Input required {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="email"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="after:text-red-500 after:content-['*']">
                        Email
                      </FormLabel>
                      <FormControl>
                        <Input type="email" required disabled {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="instagram"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="after:text-red-500 after:content-['*']">
                        Instagram (Full Link)
                      </FormLabel>
                      <FormControl>
                        <Input required {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="country"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="after:text-red-500 after:content-['*']">
                        Country
                      </FormLabel>
                      <FormControl>
                        <SearchableSelect
                          value={field.value}
                          onValueChange={(value) => field.onChange(value)}
                          options={countriesArray}
                          placeholder="Select a country"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="state"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="after:text-red-500 after:content-['*']">
                        State
                      </FormLabel>
                      <FormControl>
                        <SearchableSelect
                          value={field.value}
                          onValueChange={(value) => field.onChange(value)}
                          options={statesArray}
                          placeholder="Select a state"
                          disabled={statesArray.length === 0}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="address"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="after:text-red-500 after:content-['*']">
                        Address
                      </FormLabel>
                      <FormControl>
                        <Input required {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="phone"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="after:text-red-500 after:content-['*']">
                        Phone number
                      </FormLabel>
                      <FormControl>
                        <Input required {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="nationality"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="after:text-red-500 after:content-['*']">
                        Nationality
                      </FormLabel>
                      <FormControl>
                        <Input required {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="max-w-lg space-y-4">
                <FormField
                  name="location"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="after:text-red-500 after:content-['*']">
                        Location
                      </FormLabel>
                      <FormControl>
                        <Input required {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="bio"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="after:text-red-500 after:content-['*']">
                        Bio
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          required
                          rows={6}
                          {...field}
                          placeholder="What do you want hotels to know about you?"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>Interests</CardTitle>
              <CardDescription className="text-balance leading-relaxed">
                Add your and your audience&apos;s main interests. You can choose
                as many as you like. These will be used to match you with
                hotels.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormField
                name="interests"
                control={form.control}
                render={({ field, fieldState }) => {
                  const interestsArray = Object.entries(enumInterests);
                  const visibleInterests =
                    expanded || isSm
                      ? interestsArray
                      : interestsArray.slice(0, 6);

                  return (
                    <FormItem>
                      <div className="flex flex-wrap gap-2">
                        {visibleInterests.map(([key]) => (
                          <Button
                            key={key}
                            size="sm"
                            type="button"
                            variant="outline"
                            className={cn(
                              "rounded-full font-medium",
                              field.value.includes(
                                key as keyof typeof Interests,
                              ) && "bg-card text-white",
                            )}
                            onClick={() => {
                              if (
                                field.value.includes(
                                  key as keyof typeof Interests,
                                )
                              ) {
                                const filtered = field.value.filter(
                                  (item) => item !== key,
                                );
                                field.onChange(filtered);
                              } else {
                                field.onChange([...field.value, key]);
                              }
                            }}
                          >
                            {interestDisplayMap[key as Interests]}
                          </Button>
                        ))}
                      </div>
                      {!expanded && interestsArray.length > 4 && (
                        <Button
                          variant="link"
                          size="sm"
                          className="mt-2 text-primary md:hidden"
                          onClick={() => setExpanded(true)}
                        >
                          Show More
                        </Button>
                      )}
                      {expanded && (
                        <Button
                          variant="link"
                          size="sm"
                          className="mt-2 text-primary md:hidden"
                          onClick={() => setExpanded(false)}
                        >
                          Show Less
                        </Button>
                      )}
                      <FormMessage>{fieldState.error?.message}</FormMessage>
                    </FormItem>
                  );
                }}
              />
            </CardContent>
          </Card>
          {/* We are extending the form for Nooon workers, also the <InfluencerFormNooon />  */}
          {userRole === "NOOON_WORKER" && <InfluencerFormNooon />}
          {userRole === "NOOON_WORKER" && (
            <Link
              className={cn(buttonVariants({ variant: "outline" }))}
              href={returnUrl}
            >
              {isDirty ? "CANCEL" : "RETURN"}
            </Link>
          )}
          {userRole === "INFLUENCER" && !!influencer.instagram && (
            <Link
              className={cn(buttonVariants({ variant: "outline" }))}
              href={"/dashboard/influencer"}
            >
              CANCEL
            </Link>
          )}
          <Button
            type="submit"
            disabled={isPending}
            className={cn("gap-2", {
              "col-span-1":
                userRole === "NOOON_WORKER" ||
                (userRole === "INFLUENCER" && !!influencer.instagram),
              "col-span-2": userRole === "INFLUENCER" && !influencer.instagram,
            })}
          >
            {userRole === "NOOON_WORKER"
              ? "SAVE"
              : influencer.instagram
                ? "SAVE"
                : "CREATE PROFILE"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
