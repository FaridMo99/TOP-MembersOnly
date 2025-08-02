/*
  Warnings:

  - The `membership` column on the `User` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "public"."Membership" AS ENUM ('STANDARD', 'PRO');

-- AlterTable
ALTER TABLE "public"."User" DROP COLUMN "membership",
ADD COLUMN     "membership" "public"."Membership" NOT NULL DEFAULT 'STANDARD';
