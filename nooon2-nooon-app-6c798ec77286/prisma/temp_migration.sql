-- Step 1: Add a new column with the array type
ALTER TABLE "Campaign" 
ADD COLUMN "follower_count_array" "FollowerCounts"[];

-- Step 2: Migrate data to the new column
UPDATE "Campaign"
SET "follower_count_array" = ARRAY["follower_count"];

-- Step 3: Drop the old column
ALTER TABLE "Campaign" 
DROP COLUMN "follower_count";

-- Step 4: Rename the new column to the original name
ALTER TABLE "Campaign" 
RENAME COLUMN "follower_count_array" TO "follower_count";