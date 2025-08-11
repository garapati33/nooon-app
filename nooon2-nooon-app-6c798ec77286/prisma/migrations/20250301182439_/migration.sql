-- DropForeignKey
ALTER TABLE "InstaContentInsight" DROP CONSTRAINT "InstaContentInsight_instaContentId_fkey";

-- AddForeignKey
ALTER TABLE "InstaContentInsight" ADD CONSTRAINT "InstaContentInsight_instaContentId_fkey" FOREIGN KEY ("instaContentId") REFERENCES "InstaContent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
