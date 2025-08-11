-- AlterTable
ALTER TABLE "Hotel" ADD COLUMN     "customBenefitLimit" INTEGER,
ADD COLUMN     "customCampaignLimit" INTEGER,
ADD COLUMN     "customPlan" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "customRoomLimit" INTEGER;
