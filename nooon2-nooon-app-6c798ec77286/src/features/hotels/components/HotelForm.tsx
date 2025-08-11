"use client";

import { useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useServerAction } from "zsa-react";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ImageUpload } from "@/components/ImageUpload/client";
import { hotelFormSchema } from "@/schemas/hotelSchema";
import { newHotelAction, editHotelAction } from "@/actions/hotel/hotelActions";
import { ChevronRight, Hotel as HotelIcon } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Hotel, Organization } from "@prisma/client";
import { Textarea } from "@/components/ui/textarea";
import { countriesArray } from "@/utils/locationData";
import { City, Country, State } from "country-state-city";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { InstagramIcon } from "@/lib/common/instagramIcon";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

type HotelFormProps = {
  hotel?: Hotel | null;
  newHotelId?: string;
  organizations: Organization[];
  isOnboarding?: boolean;
};

export function HotelForm({
  hotel,
  organizations,
  newHotelId,
  isOnboarding,
}: HotelFormProps) {
  const [image, setImage] = useState<string | null>(hotel?.imageUrl || null);
  const [hotelName, setHotelName] = useState("");
  const [hotelUrl, setHotelUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const triggerRef = useRef<HTMLButtonElement>(null);

  const defaultOrganizationSelection = useMemo(() => {
    // If editing, use the value from DB as default value
    if (hotel?.organizationId) return hotel?.organizationId;
    // If user has only one organization, preselect that
    if (organizations.length === 1) return organizations[0].id;
    return undefined;
  }, [organizations, hotel?.organizationId]);

  const form = useForm<z.infer<typeof hotelFormSchema>>({
    resolver: zodResolver(hotelFormSchema),
    defaultValues: {
      name: hotel?.name || "",
      organizationId: defaultOrganizationSelection,
      description: hotel?.description || "",
      phone: hotel?.phone || "",
      email: hotel?.email || "",
      instagramUrl: hotel?.instagramUrl || "",
      websiteUrl: hotel?.websiteUrl || "",
      rating: hotel?.rating || "",
      country: hotel?.country || "",
      state: hotel?.state || "",
      city: hotel?.city || "",
      address: hotel?.address || "",
      hashtags: hotel?.hashtags || "",
      handles: hotel?.handles || "",
    },
  });
  const { setValue } = form;

  const selectedCountry = useWatch({
    control: form.control,
    name: "country",
  });

  const selectedState = useWatch({
    control: form.control,
    name: "state",
  });

  const statesArray = useMemo(() => {
    return selectedCountry
      ? State.getStatesOfCountry(selectedCountry).map((state) => ({
        label: state.name,
        value: `${state.isoCode}-${selectedCountry}`,
      }))
      : [];
  }, [selectedCountry]);

  const citiesArray = useMemo(() => {
    if (!selectedState) return [];

    const [stateCode, countryCode] = selectedState.split("-");

    return City.getCitiesOfState(countryCode, stateCode).map((city) => ({
      label: city.name,
      value: city.name,
    }));
  }, [selectedState]);

  const isEditing = !!hotel?.id;
  const { formState: { isDirty } } = form;

  const { execute: executeNewHotel, isPending: isPendingNewHotel } =
    useServerAction(newHotelAction, {
      onSuccess: () => {
        return toast.success("Hotel created successfully!");
      },
      onError: ({ err }) => {
        return toast.error(`Something went wrong. Reason: ${err.message}`);
      },
    });

  const { execute: executeEditHotel, isPending: isPendingEditHotel } =
    useServerAction(editHotelAction, {
      onSuccess: () => {
        toast.success("Hotel updated successfully!");
      },
      onError: ({ err }) => {
        return toast.error(`Something went wrong. Reason: ${err.message}`);
      },
    });

  const onSubmit = (values: z.infer<typeof hotelFormSchema>) => {
    // Edit existing hotel
    if (isEditing) {
      if (!hotel?.id) return;
      return executeEditHotel({
        ...values,
        imageUrl: image,
        hotelId: hotel.id,
      });
    }

    // Create new hotel
    return executeNewHotel({
      ...values,
      imageUrl: image,
      id: newHotelId,
      isOnboarding: isOnboarding || false,
    });
  };

  const onChangeFiles = (files: string[]) => {
    if (files.length > 0) {
      setImage(files[0]);
    } else {
      setImage(null);
    }
  };

  const scrapeData = async () => {
    if (!hotelUrl) return;

    try {
      setLoading(true);

      const res = await fetch("/api/hotels/scrape", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: hotelName,
          url: hotelUrl,
        }),
      });

      const data = await res.json();
      if (!data) return;

      setValue("name", data.name);
      setValue("email", data.email ?? "");
      setValue("phone", data.phone_number ?? "");
      setValue("description", data.description ?? "");
      setValue("rating", data.ratings?.toString() ?? "");
      setValue("address", data.address);
      setValue("websiteUrl", hotelUrl);

      const countryList = Country.getAllCountries();

      const matchedCountry = countryList.find(
        (c) => c.name.toLowerCase() === data.country.toLowerCase()
      );
      if (!matchedCountry) {
        console.warn("Country not found:", data.country);
        return;
      }

      const matchedState = State.getStatesOfCountry(matchedCountry.isoCode).find(
        (s) => s.name.toLowerCase() === data.state.toLowerCase()
      );
      if (!matchedState) {
        console.warn("State not found:", data.state);
        return;
      }

      const matchedCity = City.getCitiesOfState(
        matchedCountry.isoCode,
        matchedState.isoCode
      ).find((c) => c.name.toLowerCase() === data.city.toLowerCase());
      if (!matchedCity) {
        console.warn("City not found:", data.city);
        return;
      }

      const stateValue = `${matchedState.isoCode}-${matchedCountry.isoCode}`;
      const cityValue = matchedCity.name;

      form.setValue("country", matchedCountry.isoCode);
      form.setValue("state", stateValue);
      form.setValue("city", cityValue);
    } catch (error) {
      console.error("Failed to scrape hotel data:", error);
    } finally {
      setLoading(false);
      triggerRef.current?.click();
    }
  };

  return (
    <>
      <AlertDialog>
        <div className="w-full bg-gradient-to-br from-purple-100 to-indigo-200 p-6 rounded-xl shadow-md mb-6 flex flex-col md:flex-row items-center justify-between">
          <div>
            <p className="text-lg font-semibold text-gray-800">Let’s take a shortcut 🚀</p>
            <p className="text-sm text-gray-600">We’ll fill most of the hotel info for you automatically.</p>
          </div>
          <AlertDialogTrigger asChild>
            <Button
              className="mt-4 md:mt-0 bg-purple-600 hover:bg-purple-700 text-white"
              ref={triggerRef}
            >
              Autofill Hotel Info
            </Button>
          </AlertDialogTrigger>
        </div>

        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Autofill Hotel Info</AlertDialogTitle>
            <AlertDialogDescription>
              Please enter the hotel name and website to automatically pull hotel data.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <label className="block text-sm font-semibold mb-1 text-gray-700">
                Hotel Name (optional)
              </label>
              <Input
                placeholder="e.g., Hyatt Regency Boston"
                value={hotelName}
                onChange={(e) => setHotelName(e.target.value)}
                className="text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1 text-gray-700">
                Hotel Website
              </label>
              <Input
                placeholder="https://www.hyatt.com/..."
                value={hotelUrl}
                onChange={(e) => setHotelUrl(e.target.value)}
                className="text-sm"
              />
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
            <Button
              onClick={scrapeData}
              disabled={loading || !hotelUrl}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              {loading ? "Scraping..." : "Submit"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <CardContent className="gap-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <Card>
              <CardHeader>
                <CardTitle>{isEditing ? "Edit hotel" : "Add new hotel"}</CardTitle>
                <CardDescription className="text-balance leading-relaxed">
                  Fill in the information about your hotel.
                </CardDescription>
              </CardHeader>

              <CardContent className="grid grid-cols-2 gap-4">
                <FormField
                  name="organizationId"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Organization</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select organization" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {organizations.map((org) => (
                              <SelectItem value={org.id} key={org.id}>
                                {org.name}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <FormDescription></FormDescription>
                      <FormMessage />
                    </FormItem >
                  )
                  }
                />
                <div>
                  <ImageUpload
                    variant="small"
                    label="Hotel Image"
                    folder={`hotel_${hotel?.id || newHotelId}`}
                    maxFiles={1}
                    onChange={onChangeFiles}
                    initialFiles={image}
                  />
                </div>
                <FormField
                  name="name"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="after:text-red-500 after:content-['*']">
                        Hotel Name
                      </FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormDescription></FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="description"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea {...field} />
                      </FormControl>
                      <FormDescription></FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="phone"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="after:text-red-500 after:content-['*']">
                        Phone Number
                      </FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormDescription></FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="email"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="after:text-red-500 after:content-['*']">
                        Email
                      </FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormDescription></FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  name="websiteUrl"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Website</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormDescription></FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  name="rating"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rating</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                        />
                      </FormControl >
                      <FormDescription></FormDescription>
                      <FormMessage />
                    </FormItem >
                  )}
                />
              </CardContent>

              <CardContent className="gap-4">
                <div className="flex flex-row gap-2">
                  <HotelIcon className="w-6 h-6 text-primary" />
                  <h3 className="mb-2 font-semibold">
                    Address Information
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    name="address"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem >
                        <FormLabel className="after:text-red-500 after:content-['*']">
                          Address
                        </FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormDescription></FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    name="country"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem >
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
                      <FormItem >
                        <FormLabel>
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
                    name="city"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem >
                        <FormLabel>
                          City
                        </FormLabel>
                        <FormControl>
                          <SearchableSelect
                            value={field.value}
                            onValueChange={(value) => field.onChange(value)}
                            options={citiesArray}
                            placeholder="Select a city"
                            disabled={citiesArray.length === 0}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

              </CardContent >

              <CardContent className="gap-4 mt-4">
                <div className="flex flex-row gap-2">
                  <InstagramIcon className="w-6 h-6 text-primary" />
                  <h3 className="mb-2 font-semibold">
                    Socials
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    name="instagramUrl"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Instagram Url</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormDescription></FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    name="handles"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Handles </FormLabel>
                        <span className="text-xs font-normal text-gray-500">
                          (separated by comma)
                        </span>
                        <FormControl>
                          <Input {...field} placeholder="@yourhotel, @brandpartner" />
                        </FormControl>
                        <FormDescription></FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    name="hashtags"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hashtags </FormLabel>
                        <span className="text-xs font-normal text-gray-500">
                          (separated by comma)
                        </span>
                        <FormControl>
                          <Input {...field} placeholder="#yourhotel, #city, #experience" />
                        </FormControl>
                        <FormDescription></FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>

              <CardFooter className="justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={!isDirty}
                  onClick={() => form.reset()}  // resets to defaultValues from useForm
                >
                  CANCEL
                </Button>
                <Button
                  type="submit"
                  disabled={isPendingNewHotel || isPendingEditHotel}
                  className="gap-2 bg-primary"
                >
                  {isPendingEditHotel
                    ? "SAVING..."
                    : isEditing
                      ? "SAVE"
                      : isPendingNewHotel
                        ? "ADDING NEW..."
                        : "ADD NEW"}
                  <ChevronRight />
                </Button>
              </CardFooter>
            </Card >
          </form >
        </Form >
      </CardContent>
    </>
  );
}
