import { prisma } from "@/utils/db/db";

export async function getContentPurchaseStatsByDeal(dealId: string) {
  const purchaseStats = await prisma.contentAsset.findMany({
    where: {
      dealId: dealId,
    },
    select: {
      id: true,
      fileName: true,
      listing: {
        select: {
          price: true,
          licenseType: true,
        },
      },
      _count: {
        select: {
          purchases: true,
        },
      },
      purchases: {
        select: {
          id: true,
          amount: true,
          createdAt: true,
          hotel: {
            select: {
              name: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 5,
      },
    },
  });

  return purchaseStats.map((asset) => ({
    assetId: asset.id,
    fileName: asset.fileName,
    price: asset.listing?.price || 0,
    licenseType: asset.listing?.licenseType || "LEASE",
    purchaseCount: asset._count.purchases,
    totalEarnings: asset.purchases.reduce(
      (sum, purchase) => sum + purchase.amount,
      0,
    ),
    recentPurchases: asset.purchases.slice(0, 5),
  }));
}
