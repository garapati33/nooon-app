"use server";

import { getCitiesByCountry } from "@/utils/getCitiesByCountry";
import { z } from "zod";
import { createServerAction } from "zsa";

export const getCitiesByCountryAction = createServerAction()
  .input(
    z.object({
      selectedCountries: z.array(z.string()),
    }),
  )
  .handler(async ({ input }) => {
    const citiesFromApi = await Promise.all(
      input.selectedCountries.map(async (country) => {
        const cities = await getCitiesByCountry({ country });
        return cities?.map((city: string) => ({
          value: city,
          label: city,
        }));
      }),
    );
    return citiesFromApi.flat();
  });
