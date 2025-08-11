/*
  Warnings:

  - The values [LEASE,BOTH] on the enum `LicenseType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "LicenseType_new" AS ENUM ('BUY');
ALTER TABLE "ContentListing" ALTER COLUMN "licenseType" TYPE "LicenseType_new" USING ("licenseType"::text::"LicenseType_new");
ALTER TABLE "ContentPurchase" ALTER COLUMN "licenseType" TYPE "LicenseType_new" USING ("licenseType"::text::"LicenseType_new");
ALTER TYPE "LicenseType" RENAME TO "LicenseType_old";
ALTER TYPE "LicenseType_new" RENAME TO "LicenseType";
DROP TYPE "LicenseType_old";
COMMIT;
