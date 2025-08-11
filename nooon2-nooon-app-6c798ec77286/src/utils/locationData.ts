import { Country } from "country-state-city";

export const countriesArray = Country.getAllCountries().map((country) => ({
  label: country.name,
  value: country.isoCode,
}));
