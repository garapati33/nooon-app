-- CreateTable
CREATE TABLE "CampaignAnalyticsSummary" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "totalReach" INTEGER NOT NULL DEFAULT 0,
    "totalLikes" INTEGER NOT NULL DEFAULT 0,
    "totalShares" INTEGER NOT NULL DEFAULT 0,
    "totalComments" INTEGER NOT NULL DEFAULT 0,
    "totalImpressions" INTEGER NOT NULL DEFAULT 0,
    "lastUpdated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CampaignAnalyticsSummary_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CampaignAnalyticsSummary_campaignId_key" ON "CampaignAnalyticsSummary"("campaignId");

-- AddForeignKey
ALTER TABLE "CampaignAnalyticsSummary" ADD CONSTRAINT "CampaignAnalyticsSummary_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
