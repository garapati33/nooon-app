import { prisma } from "@/utils/db/db";
import { PayoutStatus } from "@prisma/client";

export async function getPayoutStatistics() {
  try {
    const [pending, processing, completedToday, failed] = await Promise.all([
      // Pending payouts
      prisma.payout.findMany({
        where: { status: PayoutStatus.PENDING },
        select: { amount: true },
      }),

      // Processing payouts
      prisma.payout.findMany({
        where: { status: PayoutStatus.PROCESSING },
        select: { amount: true },
      }),

      // Completed today
      prisma.payout.findMany({
        where: {
          status: PayoutStatus.COMPLETED,
          updatedAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
        select: { amount: true },
      }),

      // Failed payouts
      prisma.payout.findMany({
        where: { status: PayoutStatus.FAILED },
        select: { amount: true },
      }),
    ]);

    return {
      pending: {
        count: pending.length,
        totalAmount: pending.reduce((sum, p) => sum + (p.amount || 0), 0),
      },
      processing: {
        count: processing.length,
        totalAmount: processing.reduce((sum, p) => sum + (p.amount || 0), 0),
      },
      completedToday: {
        count: completedToday.length,
        totalAmount: completedToday.reduce(
          (sum, p) => sum + (p.amount || 0),
          0,
        ),
      },
      failed: {
        count: failed.length,
        totalAmount: failed.reduce((sum, p) => sum + (p.amount || 0), 0),
      },
    };
  } catch (error) {
    console.error("Error fetching payout statistics:", error);
    // Return empty stats instead of throwing an error
    return {
      pending: { count: 0, totalAmount: 0 },
      processing: { count: 0, totalAmount: 0 },
      completedToday: { count: 0, totalAmount: 0 },
      failed: { count: 0, totalAmount: 0 },
    };
  }
}

export async function getAllContentPurchasesWithPayouts() {
  try {
    return await prisma.contentPurchase.findMany({
      include: {
        asset: {
          include: {
            deal: {
              include: {
                influencer: {
                  include: {
                    user: {
                      select: {
                        name: true,
                        email: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
        hotel: {
          select: {
            id: true,
            name: true,
          },
        },
        payout: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  } catch (error) {
    console.error("Error fetching content purchases:", error);
    throw new Error("Failed to fetch content purchases");
  }
}
