/*
  Warnings:

  - You are about to drop the `CampaignDateRange` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "CampaignDateRange" DROP CONSTRAINT "CampaignDateRange_campaignId_fkey";

-- AlterTable
ALTER TABLE "Campaign" ADD COLUMN "dateRanges" JSONB;
-- DropTable
DROP TABLE "CampaignDateRange";
