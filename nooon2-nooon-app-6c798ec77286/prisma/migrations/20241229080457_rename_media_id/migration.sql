/*
  Warnings:

  - You are about to drop the column `originalId` on the `InstaContent` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[mediaId]` on the table `InstaContent` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "InstaContent_originalId_key";

-- AlterTable
ALTER TABLE "InstaContent" DROP COLUMN "originalId",
ADD COLUMN     "mediaId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "InstaContent_mediaId_key" ON "InstaContent"("mediaId");
