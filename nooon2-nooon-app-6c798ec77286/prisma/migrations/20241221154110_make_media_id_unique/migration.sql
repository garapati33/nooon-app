/*
  Warnings:

  - A unique constraint covering the columns `[originalId]` on the table `InstaContent` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "InstaContent_originalId_key" ON "InstaContent"("originalId");
