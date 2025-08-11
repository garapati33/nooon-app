/*
  Warnings:

  - The values [AUTOFILL_INFO] on the enum `OnboardingStage` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "OnboardingStage_new" AS ENUM ('NEW_ACCOUNT', 'ORGANIZATION_CREATED', 'HOTEL_CREATED', 'BENEFITS_CREATED', 'ROOM_CREATED', 'CAMPAIGN_CREATED', 'COMPLETED');
ALTER TABLE "OrganizationUser" ALTER COLUMN "onboardingStage" DROP DEFAULT;
ALTER TABLE "OrganizationUser" ALTER COLUMN "onboardingStage" TYPE "OnboardingStage_new" USING ("onboardingStage"::text::"OnboardingStage_new");
ALTER TYPE "OnboardingStage" RENAME TO "OnboardingStage_old";
ALTER TYPE "OnboardingStage_new" RENAME TO "OnboardingStage";
DROP TYPE "OnboardingStage_old";
ALTER TABLE "OrganizationUser" ALTER COLUMN "onboardingStage" SET DEFAULT 'NEW_ACCOUNT';
COMMIT;
