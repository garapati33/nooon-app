/*
  Warnings:

  - You are about to drop the column `userId` on the `Subscription` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[stripe_customer_id]` on the table `Hotel` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `hotelId` to the `Subscription` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Hotel" ADD COLUMN     "stripe_customer_id" TEXT;

-- AlterTable
ALTER TABLE "Subscription" DROP COLUMN "userId",
ADD COLUMN     "hotelId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Hotel_stripe_customer_id_key" ON "Hotel"("stripe_customer_id");

-- AddForeignKey
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
