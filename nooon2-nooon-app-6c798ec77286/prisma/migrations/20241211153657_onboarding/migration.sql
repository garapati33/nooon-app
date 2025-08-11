-- CreateEnum
CREATE TYPE "OnboardingStage" AS ENUM ('NEW_ACCOUNT', 'ORGANIZATION_CREATED', 'HOTEL_CREATED', 'ROOM_CREATED', 'CAMPAIGN_CREATED', 'COMPLETED');

-- AlterTable
ALTER TABLE "OrganizationUser" ADD COLUMN     "onboardingCompleted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "onboardingStage" "OnboardingStage" NOT NULL DEFAULT 'NEW_ACCOUNT';
