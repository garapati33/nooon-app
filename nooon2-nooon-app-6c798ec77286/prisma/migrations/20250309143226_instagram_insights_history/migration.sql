-- CreateTable
CREATE TABLE "InstaContentInsightHistory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "value" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "instaContentId" TEXT NOT NULL,

    CONSTRAINT "InstaContentInsightHistory_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "InstaContentInsightHistory" ADD CONSTRAINT "InstaContentInsightHistory_instaContentId_fkey" FOREIGN KEY ("instaContentId") REFERENCES "InstaContent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
