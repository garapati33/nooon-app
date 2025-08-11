// scripts/backfillReferralCodes.ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function generateReferralCode(length = 8) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ123456789";
  return Array.from(
    { length },
    () => chars[Math.floor(Math.random() * chars.length)],
  ).join("");
}

async function main() {
  const hotels = await prisma.hotel.findMany({
    where: { referralCode: null },
  });

  for (const hotel of hotels) {
    let code = "";
    let isUnique = false;
    while (!isUnique) {
      code = generateReferralCode();
      const exists = await prisma.hotel.findUnique({
        where: { referralCode: code },
      });
      if (!exists) isUnique = true;
    }

    await prisma.hotel.update({
      where: { id: hotel.id },
      data: { referralCode: code },
    });

    console.log(`Updated hotel ${hotel.name} with code ${code}`);
  }

  console.log("✅ Referral codes backfilled");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
