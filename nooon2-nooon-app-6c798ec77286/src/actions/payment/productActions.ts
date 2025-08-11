import { prisma } from "@/utils/db/db";

export const getProducts = async () => {
  try {
    const products = await prisma.product.findMany({
      where: {
        active: true, // Filter for active products
        prices: {
          some: {
            active: true, // Ensure the price is active
          },
        },
      },
      include: {
        prices: {
          where: {
            active: true, // Only include active prices
          },
          orderBy: {
            unitAmount: "asc", // Order prices by unit_amount
          },
        },
      },
    });

    return products;
  } catch (error) {
    console.error("Error fetching products:", error);
    throw new Error("Failed to fetch products.");
  }
};
