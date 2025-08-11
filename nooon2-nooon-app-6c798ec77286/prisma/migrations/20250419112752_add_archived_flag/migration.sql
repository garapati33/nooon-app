-- Add archived flag to InstaContentInsightHistory table
ALTER TABLE "InstaContentInsightHistory" ADD COLUMN "archived" BOOLEAN NOT NULL DEFAULT false;

-- Create index for faster queries on archived flag
CREATE INDEX "InstaContentInsightHistory_archived_idx" ON "InstaContentInsightHistory"("archived");

-- Create index for faster queries on date field
CREATE INDEX "InstaContentInsightHistory_date_idx" ON "InstaContentInsightHistory"("date");