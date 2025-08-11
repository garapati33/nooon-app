import { Currencies } from "@prisma/client";

const currencyToSymbolMap: { [key in Currencies]: string } = {
  EUR: "€",
  USD: "$",
  GBP: "£",
} as const;

export function getCurrencySymbol(currency: string) {
  return (
    currencyToSymbolMap[currency as keyof typeof currencyToSymbolMap] ||
    currency
  );
}
