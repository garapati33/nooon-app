import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { enumFollowerCounts } from "../utils/enumFollowerCount";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { enumAgeGroups } from "../utils/enumAgeGroups";
import { Slider } from "@/components/ui/slider";
import { useFormContext } from "react-hook-form";
import { openLocationsArray } from "@/lib/common/countries";
import { z } from "zod";
import { influencerFormSchema } from "@/schemas/influencerSchema";
import { MultiSelect } from "@/components/ui/multi-select";
import { AccessStatus } from "@/utils/db/db";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useServerActionQuery } from "@/lib/hooks/server-action-hooks";
import { getCitiesByCountryAction } from "@/actions/campaign/getCitiesByCountryAction";
import { useMemo } from "react";
import { countriesArray } from "@/utils/locationData";
import { City, Country, State } from "country-state-city";

type GroupedOption = {
  label: string;
  options: {
    label: string;
    value: string;
  }[];
};

export function InfluencerFormNooon() {
  const form = useFormContext<z.infer<typeof influencerFormSchema>>();
  const watchedGenderSplit = form.watch("gender_split");

  const selectedCountries = form.watch("countries");
  const selectedStates = form.watch("states");

  const groupedStates = useMemo(() => {
    if (!selectedCountries || selectedCountries.length === 0) return [];

    return selectedCountries.map((countryCode) => {
      const country = Country.getCountryByCode(countryCode);
      const rawStates = State.getStatesOfCountry(countryCode) || [];

      return {
        label: country?.name || countryCode,
        options: rawStates.map((state) => ({
          label: `${state.name}, ${country?.name || countryCode}`,
          value: `${state.isoCode}-${countryCode}`,
        })),
      };
    });
  }, [selectedCountries]);

  const groupedCities = useMemo(() => {
    if (!selectedStates || selectedStates.length === 0) return [];

    const groups = selectedStates
      .map((stateValue) => {
        const [stateCode, countryCode] = stateValue.split("-");
        const country = Country.getCountryByCode(countryCode);
        const state = State.getStateByCodeAndCountry(stateCode, countryCode);

        if (!state) return null;

        const rawCities = City.getCitiesOfState(countryCode, stateCode) || [];

        const stateName = state.name;
        const countryName = country?.name || countryCode;

        return {
          label: `${stateName}, ${countryName}`,
          options: rawCities.map((city) => ({
            label: `${city.name} - ${stateName}, ${countryName}`,
            value: `${city.name}-${stateCode}-${countryCode}`,
          })),
        };
      })
      .filter((group): group is GroupedOption => group !== null); // removes null values

    return groups;
  }, [selectedStates]);

  return (
    <>
      <Card className="col-span-2">
        <CardHeader>
          <CardTitle>Pricing</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            Set the pricing of the influencer based on their provided data.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-12">
          <div className="grid grid-cols-5 gap-4">
            <FormField
              name="post_price"
              control={form.control}
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Post price €</FormLabel>
                  <FormControl>
                    <Input {...field} type="number" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="reel_price"
              control={form.control}
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Reel price €</FormLabel>
                  <FormControl>
                    <Input {...field} type="number" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="story_price"
              control={form.control}
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Story price €</FormLabel>
                  <FormControl>
                    <Input {...field} type="number" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="fake_followers"
              control={form.control}
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Fake followers %</FormLabel>
                  <FormControl>
                    <Input {...field} type="number" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="engagement_rate"
              control={form.control}
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Engagement rate %</FormLabel>
                  <FormControl>
                    <Input {...field} type="number" />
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
          <CardTitle>Audience</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            Please fill in information about the audience of the influencer.
            This will be used to match the influencer with campaigns.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-12">
          <div className="grid grid-cols-2 gap-4">
            <FormField
              name="follower_count"
              control={form.control}
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Follower Count</FormLabel>
                  {Object.entries(enumFollowerCounts).map(([key, value]) => (
                    <div key={key} className="flex gap-2 py-1">
                      <Checkbox
                        {...field}
                        key={key}
                        value={key}
                        checked={field.value === key}
                        onClick={() => field.onChange(key)}
                        className="data-[state=checked]:border-0 data-[state=checked]:bg-pink-500"
                      />
                      <Label>{value}</Label>
                    </div>
                  ))}
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="age_groups"
              control={form.control}
              render={() => (
                <FormItem className="flex flex-col">
                  <FormLabel>Age groups</FormLabel>
                  {Object.entries(enumAgeGroups).map(([key, value]) => (
                    <FormField
                      key={key}
                      control={form.control}
                      name="age_groups"
                      render={({ field }) => {
                        return (
                          <FormItem
                            key={key}
                            className="flex gap-2 space-y-0 py-1"
                          >
                            <FormControl>
                              <Checkbox
                                checked={field.value.includes(
                                  key as keyof typeof enumAgeGroups,
                                )}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value, key])
                                    : field.onChange(
                                        field.value?.filter(
                                          (item) => item !== key,
                                        ),
                                      );
                                }}
                                className="data-[state=checked]:border-0 data-[state=checked]:bg-pink-500"
                              />
                            </FormControl>
                            <Label>{value}</Label>
                          </FormItem>
                        );
                      }}
                    />
                  ))}
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="gender_split"
              control={form.control}
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Gender Split</FormLabel>
                  <Slider
                    defaultValue={[50]}
                    max={100}
                    min={0}
                    step={1}
                    value={[field.value]}
                    onValueChange={(value) => field.onChange(Number(value))}
                  />
                  <div className="flex justify-between text-xs font-medium">
                    <p>FEMALE: ({watchedGenderSplit}%)</p>
                    <p>MALE: ({100 - watchedGenderSplit}%)</p>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <FormField
              name="open_location"
              control={form.control}
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Open location?</FormLabel>
                  <FormControl>
                    <MultiSelect
                      onValueChange={(value) => {
                        field.onChange(value);
                      }}
                      defaultValue={field.value || []}
                      options={openLocationsArray}
                      placeholder="Select Areas"
                      maxCount={5}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="countries"
              control={form.control}
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Countries ( Maximum 5 )</FormLabel>
                  <FormControl>
                    <MultiSelect
                      onValueChange={(value) => {
                        field.onChange(value);
                      }}
                      options={countriesArray}
                      defaultValue={field.value}
                      placeholder="Select Countries"
                      maxCount={5}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="states"
              control={form.control}
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>States</FormLabel>
                  <FormControl>
                    <MultiSelect
                      groupedOptions={groupedStates}
                      onValueChange={(value) => {
                        field.onChange(value);
                      }}
                      defaultValue={field.value}
                      placeholder="Select States"
                      maxCount={5} // show max 5 badges before collapsing
                      disabled={selectedCountries.length === 0}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="cities"
              control={form.control}
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Cities</FormLabel>
                  <FormControl>
                    <MultiSelect
                      groupedOptions={groupedCities}
                      onValueChange={(value) => {
                        field.onChange(value);
                      }}
                      defaultValue={field.value}
                      placeholder="Select Cities"
                      maxCount={5}
                      disabled={selectedStates.length === 0}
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
          <CardTitle>Influencer Status</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            Status will determine if influencer is allowed on the platform and
            eligible for campaign deals. Accept influencer only after verifying
            influencer&apos;s info and filling this form.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FormField
            name="status"
            control={form.control}
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <div className="flex">
                  {Object.entries(AccessStatus).map(([key, value]) => (
                    <div
                      key={key}
                      className="mr-4 flex items-center gap-2 py-1"
                    >
                      <Checkbox
                        {...field}
                        key={key}
                        value={key}
                        checked={field.value === key}
                        onClick={() => field.onChange(key)}
                        className="data-[state=checked]:border-0 data-[state=checked]:bg-pink-500"
                      />
                      <Label>{value}</Label>
                    </div>
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
    </>
  );
}
