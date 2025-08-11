import { z } from "zod";

export async function getCitiesByCountry({ country }: { country: string }) {
  try {
    const response = await fetch(
      `http://api.geonames.org/searchJSON?country=${country}&orderby=population&featureClass=P&username=${process.env.GEONAMES_API_KEY}`,
      {
        method: "GET",
      },
    );
    const json = await response.json();
    const parseJson = getCitiesResponseSchema.parse(json);
    const cities = parseJson.geonames.map((city) => city.toponymName);
    return cities;
  } catch (error) {
    console.error(error);
    return null;
  }
}

const cityResponseSchema = z.object({
  adminCode1: z.string(),
  lng: z.string(),
  geonameId: z.number(),
  toponymName: z.string(),
  countryId: z.string(),
});

const getCitiesResponseSchema = z.object({
  geonames: z.array(cityResponseSchema),
  totalResultsCount: z.number(),
});
