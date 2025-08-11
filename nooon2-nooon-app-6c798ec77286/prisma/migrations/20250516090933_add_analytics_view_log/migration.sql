-- DropIndex
DROP INDEX "InstaContentInsightHistory_archived_idx";

-- DropIndex
DROP INDEX "InstaContentInsightHistory_date_idx";

-- CreateTable
CREATE TABLE "AnalyticsViewLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "viewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnalyticsViewLog_pkey" PRIMARY KEY ("id")
);
