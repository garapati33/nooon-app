-- CreateEnum
CREATE TYPE "InstaContentType" AS ENUM ('POST', 'REEL', 'STORY');

-- AlterTable
ALTER TABLE "Influencer" ADD COLUMN     "fbToken" TEXT;

-- CreateTable
CREATE TABLE "InstaContent" (
    "id" TEXT NOT NULL,
    "type" "InstaContentType" NOT NULL,
    "url" TEXT NOT NULL,
    "dealId" TEXT,

    CONSTRAINT "InstaContent_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "InstaContent" ADD CONSTRAINT "InstaContent_dealId_fkey" FOREIGN KEY ("dealId") REFERENCES "Deal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
