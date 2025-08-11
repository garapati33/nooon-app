/*
  Warnings:

  - You are about to alter the column `unitAmount` on the `Price` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `Integer`.

*/
-- AlterTable
ALTER TABLE "Price" ALTER COLUMN "unitAmount" SET DATA TYPE INTEGER;
