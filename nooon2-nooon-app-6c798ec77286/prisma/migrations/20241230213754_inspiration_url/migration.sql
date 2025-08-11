-- AlterTable
ALTER TABLE "Campaign" ADD COLUMN     "inspirationUrls" TEXT[] DEFAULT ARRAY[]::TEXT[];
