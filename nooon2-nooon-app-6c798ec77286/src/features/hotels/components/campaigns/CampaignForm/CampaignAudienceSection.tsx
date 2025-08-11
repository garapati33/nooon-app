import { getCitiesByCountryAction } from "@/actions/campaign/getCitiesByCountryAction";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { MultiSelect } from "@/components/ui/multi-select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { enumAgeGroups } from "@/features/influencers/utils/enumAgeGroups";
import { enumInterests } from "@/features/influencers/utils/enumInterests";
import {
  openLocationsArray,
  globalCountriesArray,
} from "@/lib/common/countries";
import { useServerActionQuery } from "@/lib/hooks/server-action-hooks";
import { cn } from "@/lib/common/utils";
import { hotelCampaignSchema } from "@/schemas/hotelCampaignSchema";
import { Interests } from "@prisma/client";
import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { z } from "zod";

export function CampaignAudienceFormSection() {
  const form = useFormContext<z.infer<typeof hotelCampaignSchema>>();
  const watchedGenderSplit = form.watch("gender_split");
  const [isGenderSplitEnabled, setisGenderSplitEnabled] = useState(false);
  const watchedOpenLocations = form.watch("open_location");
  const watchedCountries = form.watch("countries");

  const { data, isLoading } = useServerActionQuery(getCitiesByCountryAction, {
    queryKey: [watchedCountries],
    input: {
      selectedCountries: watchedCountries || [],
    },
    enabled: watchedCountries && watchedCountries.length > 0,
  });

  return (
    <div className="w-full rounded-lg border bg-white p-6 shadow-sm">
      <h2 className="mb-6 text-center text-xl font-semibold">
        Select your target audience that you want to speak too
      </h2>
      <p className="mb-8 text-center text-sm text-gray-500">
        We will only show your campaign to influencer with an audience that
        matches the audience you choose here
      </p>

      <div className="mx-auto max-w-3xl space-y-8">
        {/* Age Groups and Location Section */}
        <div className="grid grid-cols-2 gap-8">
          {/* Left: Age Groups */}
          <div className="rounded-lg border bg-gray-50 p-4">
            <h3 className="mb-4 font-medium">Ideal age group</h3>
            <FormField
              name="age_group"
              control={form.control}
              render={() => (
                <FormItem>
                  <div className="space-y-2">
                    {Object.entries(enumAgeGroups).map(([key, value]) => (
                      <FormField
                        key={key}
                        control={form.control}
                        name="age_group"
                        render={({ field }) => (
                          <FormItem className="flex items-center gap-2 space-y-0">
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
                              />
                            </FormControl>
                            <Label>{value}</Label>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                </FormItem>
              )}
            />
          </div>

          {/* Right: Location Fields */}
          <div className="space-y-4">
            <FormField
              name="open_location"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <MultiSelect
                      onValueChange={field.onChange}
                      defaultValue={field.value || []}
                      options={openLocationsArray}
                      placeholder="Open location"
                      maxCount={5}
                      disabled={watchedCountries && watchedCountries.length > 0}
                      className={cn(
                        watchedCountries &&
                        watchedCountries.length > 0 &&
                        "cursor-not-allowed bg-gray-200",
                      )}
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
                <FormItem>
                  <FormControl>
                    <MultiSelect
                      onValueChange={field.onChange}
                      defaultValue={field.value || []}
                      options={globalCountriesArray}
                      placeholder="Choose a country"
                      maxCount={5}
                      disabled={watchedOpenLocations.length > 0}
                      className={cn(
                        watchedOpenLocations.length > 0 &&
                        "cursor-not-allowed bg-gray-200",
                      )}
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
                <FormItem>
                  <FormControl>
                    <MultiSelect
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      options={
                        (data as { label: string; value: string }[]) || []
                      }
                      placeholder={
                        isLoading ? "Loading cities..." : "Choose a city"
                      }
                      maxCount={5}
                      disabled={watchedOpenLocations.length > 0}
                      className={cn(
                        watchedOpenLocations.length > 0 &&
                        "cursor-not-allowed bg-gray-200",
                      )}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Gender Split Slider */}
            <div className="rounded-lg border p-4">
              <div className="mb-4 flex items-center gap-2">
                <Switch
                  checked={isGenderSplitEnabled}
                  onCheckedChange={() => {
                    setisGenderSplitEnabled((prev) => !prev);
                    form.setValue("gender_split", null);
                  }}
                  className={cn(
                    "data-[state=checked]:bg-primary",
                    "data-[state=checked]:border-primary",
                  )}
                />
                <Label>Enable Gender Split</Label>
              </div>
              {isGenderSplitEnabled && (
                <FormField
                  name="gender_split"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <Slider
                        defaultValue={[50]}
                        max={100}
                        value={[field.value as number]}
                        onValueChange={(value) => field.onChange(Number(value))}
                        className={cn(
                          "mt-2",
                          "[&_.slider-thumb]:bg-primary",
                          "[&_.slider-track]:bg-primary",
                        )}
                      />
                      <div className="mt-2 flex justify-between text-xs">
                        <span>Female: {field.value}%</span>
                        <span>Male: {100 - (field.value as number)}%</span>
                      </div>
                    </FormItem>
                  )}
                />
              )}
            </div>
          </div>
        </div>

        {/* Interest Groups */}
        <div>
          <h3 className="mb-6 text-center font-medium">
            Interests groups of the audience
          </h3>
          <FormField
            name="interests"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <div className="flex flex-wrap justify-center gap-3">
                  {Object.entries(enumInterests).map(([key, value]) => (
                    <Button
                      key={key}
                      type="button"
                      variant="outline"
                      size="sm"
                      className={cn(
                        "rounded-full border border-gray-200 px-4 py-2 hover:border-gray-300",
                        "text-sm font-normal",
                        field.value.includes(key as keyof typeof Interests)
                          ? "border-card bg-card text-white"
                          : "bg-white text-gray-700",
                      )}
                      onClick={() => {
                        if (
                          field.value.includes(key as keyof typeof Interests)
                        ) {
                          field.onChange(
                            field.value.filter((item) => item !== key),
                          );
                        } else {
                          field.onChange([...field.value, key]);
                        }
                      }}
                    >
                      {value}
                    </Button>
                  ))}
                </div>
              </FormItem>
            )}
          />
        </div>
      </div>
    </div>
  );
}
