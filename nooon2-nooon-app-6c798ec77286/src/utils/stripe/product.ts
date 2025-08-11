import Stripe from "stripe";
import { prisma } from "../db/db";

export const upsertProductRecord = async (product: Stripe.Product) => {
  const productData = {
    id: product.id,
    active: product.active,
    name: product.name,
    description: product.description ?? null,
    image: product.images?.[0] ?? null,
    metadata: product.metadata,
  };

  try {
    const createdProduct = await prisma.product.upsert({
      where: { id: product.id },
      update: productData,
      create: productData,
    });

    return createdProduct;
  } catch (error) {
    console.error(
      `Error upserting product ${product.id}:`,
      error instanceof Error ? error.message : error,
    );
    throw new Error(`Failed to upsert product ${product.id}: ${error}`);
  }
};

export const deleteProductRecord = async (product: Stripe.Product) => {
  try {
    await prisma.product.delete({
      where: {
        id: product.id,
      },
    });
  } catch (error: any) {
    throw new Error(`Product deletion failed: ${error.message}`);
  }
};
