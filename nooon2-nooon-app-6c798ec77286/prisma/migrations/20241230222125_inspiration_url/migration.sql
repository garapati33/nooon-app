/*
  Warnings:

  - You are about to drop the column `inspirationUrls` on the `Campaign` table. All the data in the column will be lost.
  - You are about to drop the column `instagramStoryUrl` on the `Campaign` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Campaign" DROP COLUMN "inspirationUrls",
DROP COLUMN "instagramStoryUrl",
ADD COLUMN     "inspiration_urls" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "instagram_story_url" TEXT;
