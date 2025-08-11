/*
  Warnings:

  - A unique constraint covering the columns `[referralCode]` on the table `Hotel` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Hotel" ADD COLUMN     "referralCode" TEXT,
ADD COLUMN     "referredBy" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Hotel_referralCode_key" ON "Hotel"("referralCode");
