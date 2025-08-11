-- AlterTable
ALTER TABLE "OrganizationUser" ADD COLUMN     "onboardingHotelId" TEXT;

-- CreateIndex
CREATE INDEX "OrganizationUser_onboardingHotelId_idx" ON "OrganizationUser"("onboardingHotelId");
