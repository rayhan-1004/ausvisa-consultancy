-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ApplicationStatus" ADD VALUE 'NEW';
ALTER TYPE "ApplicationStatus" ADD VALUE 'DOCUMENT_PENDING';
ALTER TYPE "ApplicationStatus" ADD VALUE 'BIOMETRICS_MEDICAL';
ALTER TYPE "ApplicationStatus" ADD VALUE 'REJECTED';

-- AlterTable
ALTER TABLE "Application" ADD COLUMN     "applicationCode" TEXT,
ADD COLUMN     "currentStep" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "formData" JSONB;

-- CreateIndex
CREATE UNIQUE INDEX "Application_applicationCode_key" ON "Application"("applicationCode");
