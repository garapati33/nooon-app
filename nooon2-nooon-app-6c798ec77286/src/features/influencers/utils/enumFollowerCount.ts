import { FollowerCounts } from "@prisma/client";

export const enumFollowerCounts: { [key in FollowerCounts]: string } = {
  Micro: "Micro: ( 10,000 - 100,000 )",
  MidTier: "Mid-Tier: ( 100,000 - 500,000 )",
  Macro: "Macro: ( 500,000 - 1-million )",
  Mega: "Mega: ( 1-million + )",
};

export function getFollowerCountDescription(category: FollowerCounts): string {
  return enumFollowerCounts[category];
}
