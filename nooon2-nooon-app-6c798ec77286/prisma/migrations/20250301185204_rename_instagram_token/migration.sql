/*
  Warnings:

  - You are about to drop the column `fbToken` on the `Influencer` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Influencer" DROP COLUMN "fbToken",
ADD COLUMN     "instagramToken" TEXT,
ADD COLUMN     "instagramTokenExpiry" TIMESTAMP(3);
