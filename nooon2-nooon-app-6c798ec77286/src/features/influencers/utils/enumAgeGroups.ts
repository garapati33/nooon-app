import { AgeGroups } from "@prisma/client";

export const enumAgeGroups: { [key in AgeGroups]: string } = {
  Ages_13_17: "13 - 17",
  Ages_18_24: "18 - 24",
  Ages_25_34: "25 - 34",
  Ages_35_44: "35 - 44",
  Ages_45: "45 +",
};

export function translateAgeGroups(category: AgeGroups): string {
  return enumAgeGroups[category];
}
