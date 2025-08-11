"use server";

import { contentAssetCreateSchema } from "@/schemas/contentAssetSchema";
import { prisma } from "@/utils/db/db";
import { influencerProcedure } from "@/utils/procedures";
import {
  uploadContentAsset,
  generatePreviewUrl,
  generateLongTermUrl,
} from "@/utils/supabase/upload";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { LicenseType } from "@prisma/client";
import { createClient } from "@/utils/supabase/server";

export async function uploadAndCreateContentAssetFormData(formData: FormData) {
  // Get current session
  const supabase = createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data?.user) {
    throw new Error("Not authenticated");
  }

  // Get influencer profile
  const influencer = await prisma.influencer.findUnique({
    where: { userId: data.user.id },
  });

  if (!influencer) {
    throw new Error("Influencer profile not found");
  }

  // Extract form data
  const file = formData.get("file") as File;
  const price = parseFloat(formData.get("price") as string);
  const licenseType = formData.get("licenseType") as LicenseType;
  const dealId = formData.get("dealId") as string;

  if (!file) {
    throw new Error("No file provided");
  }

  // Validate file type and size
  const allowedTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "video/mp4",
    "video/mov",
    "video/quicktime",
  ];

  console.log("File type received:", file.type, "File name:", file.name);

  if (!allowedTypes.includes(file.type)) {
    throw new Error(
      `Invalid file type: ${file.type}. Only JPEG, JPG, PNG, WebP, MP4, and MOV files are allowed.`,
    );
  }

  // const maxSize = file.type.startsWith("image/") ? 10 * 1024 * 1024 : 100 * 1024 * 1024; // 10MB for images, 100MB for videos
  // if (file.size > maxSize) {
  //   throw new Error(`File too large. Maximum size is ${maxSize / (1024 * 1024)}MB.`);
  // }

  if (price < 0.01) {
    throw new Error("Price must be at least $0.01");
  }

  // Verify the deal belongs to the current influencer
  const deal = await prisma.deal.findFirst({
    where: {
      id: dealId,
      influencerId: influencer.id,
    },
  });

  if (!deal) {
    throw new Error(
      "Deal not found or you don't have permission to upload content for this deal",
    );
  }

  try {
    // Upload file to Supabase and get metadata
    const uploadResult = await uploadContentAsset(file, dealId);

    // Create content asset and listing in database
    await prisma.$transaction(async (tx) => {
      const contentAsset = await tx.contentAsset.create({
        data: {
          type: uploadResult.type,
          url: uploadResult.url,
          storagePath: uploadResult.storagePath,
          fileName: uploadResult.fileName,
          fileSize: uploadResult.fileSize,
          mimeType: uploadResult.mimeType,
          resolution: uploadResult.resolution,
          duration: uploadResult.duration,
          dealId: dealId,
        },
      });

      await tx.contentListing.create({
        data: {
          assetId: contentAsset.id,
          price: price,
          licenseType: licenseType,
        },
      });
    });

    revalidatePath(`/dashboard/influencer/deals/${deal.campaignId}`);
  } catch (error) {
    console.error("Upload error:", error);
    throw new Error("Failed to upload content asset");
  }
}

/**
 * Generate a fresh preview URL for content browsing
 */
export const refreshPreviewUrl = influencerProcedure
  .input(
    z.object({
      assetId: z.string(),
      dealId: z.string(),
    }),
  )
  .handler(async ({ input, ctx }) => {
    // Verify the asset belongs to a deal owned by the current influencer
    const asset = await prisma.contentAsset.findFirst({
      where: {
        id: input.assetId,
        deal: {
          id: input.dealId,
          influencerId: ctx.influencer.id,
        },
      },
    });

    if (!asset || !asset.storagePath) {
      throw new Error("Content asset not found or storage path missing");
    }

    // Generate fresh preview URL
    const newUrl = await generatePreviewUrl(asset.storagePath);

    // Update the asset with the new URL
    await prisma.contentAsset.update({
      where: { id: input.assetId },
      data: { url: newUrl },
    });

    return { url: newUrl };
  });

/**
 * Generate a purchase URL for hotels (longer expiry)
 */
export async function generateContentPurchaseUrl(
  assetId: string,
  hotelId: string,
): Promise<string> {
  // Verify the hotel has purchased this content (this would be implemented with your payment system)
  const asset = await prisma.contentAsset.findUnique({
    where: { id: assetId },
  });

  if (!asset || !asset.storagePath) {
    throw new Error("Content asset not found");
  }

  // Generate long-term URL for purchased content
  return await generateLongTermUrl(asset.storagePath);
}

export const createContentAsset = influencerProcedure
  .input(
    z.object({
      dealId: z.string(),
      data: contentAssetCreateSchema,
    }),
  )
  .handler(async ({ input, ctx }) => {
    // Verify the deal belongs to the current influencer
    const deal = await prisma.deal.findFirst({
      where: {
        id: input.dealId,
        influencerId: ctx.influencer.id,
      },
    });

    if (!deal) {
      throw new Error(
        "Deal not found or you don't have permission to upload content for this deal",
      );
    }

    // Create content asset and listing
    await prisma.$transaction(async (tx) => {
      const contentAsset = await tx.contentAsset.create({
        data: {
          type: input.data.type,
          url: input.data.url,
          fileName: input.data.fileName,
          fileSize: input.data.fileSize,
          mimeType: input.data.mimeType,
          resolution: input.data.resolution,
          duration: input.data.duration,
          dealId: input.dealId,
        },
      });

      await tx.contentListing.create({
        data: {
          assetId: contentAsset.id,
          price: input.data.price,
          licenseType: input.data.licenseType,
        },
      });
    });

    revalidatePath(`/dashboard/influencer/deals/${deal.campaignId}`);
  });

export const getContentAssetsByDeal = influencerProcedure
  .input(
    z.object({
      dealId: z.string(),
    }),
  )
  .handler(async ({ input, ctx }) => {
    // Verify the deal belongs to the current influencer
    const deal = await prisma.deal.findFirst({
      where: {
        id: input.dealId,
        influencerId: ctx.influencer.id,
      },
    });

    if (!deal) {
      throw new Error(
        "Deal not found or you don't have permission to view content for this deal",
      );
    }

    return await prisma.contentAsset.findMany({
      where: {
        dealId: input.dealId,
      },
      include: {
        listing: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  });

export const deleteContentAsset = influencerProcedure
  .input(
    z.object({
      assetId: z.string(),
      dealId: z.string(),
    }),
  )
  .handler(async ({ input, ctx }) => {
    try {
      // Verify the asset belongs to a deal owned by the current influencer
      const asset = await prisma.contentAsset.findFirst({
        where: {
          id: input.assetId,
          deal: {
            id: input.dealId,
            influencerId: ctx.influencer.id,
          },
        },
        include: {
          purchases: true, // Include purchases to check if content has been bought
          listing: true, // Include listing to check if it exists
        },
      });

      if (!asset) {
        throw new Error(
          "Content asset not found or you don't have permission to delete it",
        );
      }

      // Check if the content has been purchased
      if (asset.purchases && asset.purchases.length > 0) {
        throw new Error(
          "Cannot delete content that has been purchased by hotels",
        );
      }

      console.log("🗂️ Storage path:", asset.storagePath);

      // Delete from storage if storagePath exists
      if (asset.storagePath) {
        try {
          const { deleteContentAsset: deleteFromStorage } = await import(
            "@/utils/supabase/upload"
          );
          await deleteFromStorage(asset.storagePath);
        } catch (error) {}
      }

      await prisma.$transaction(async (tx) => {
        if (asset.listing) {
          console.log("🗑️ Deleting ContentListing...");
          await tx.contentListing.delete({
            where: {
              id: asset.listing.id,
            },
          });
        }

        // Then delete the asset
        console.log("🗑️ Deleting ContentAsset...");
        await tx.contentAsset.delete({
          where: {
            id: input.assetId,
          },
        });
      });

      const deal = await prisma.deal.findUnique({
        where: { id: input.dealId },
        select: { campaignId: true },
      });

      if (deal) {
        revalidatePath(`/dashboard/influencer/deals/${deal.campaignId}`);
      }
    } catch (error) {
      throw error; // Re-throw to maintain error handling
    }
  });
