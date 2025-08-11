-- CreateTable
CREATE TABLE "CampaignDateRange" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "date_from" TIMESTAMP(3) NOT NULL,
    "date_to" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CampaignDateRange_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CampaignDateRange_campaignId_idx" ON "CampaignDateRange"("campaignId");

-- AddForeignKey
ALTER TABLE "CampaignDateRange" ADD CONSTRAINT "CampaignDateRange_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;
