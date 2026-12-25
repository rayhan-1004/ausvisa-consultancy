-- AlterEnum
ALTER TYPE "DocumentStatus" ADD VALUE 'APPROVED';

-- AlterTable
ALTER TABLE "ApplicationDocument" ADD COLUMN     "originalName" TEXT,
ADD COLUMN     "rejectionReason" TEXT,
ADD COLUMN     "reviewedAt" TIMESTAMP(3),
ADD COLUMN     "reviewedById" TEXT,
ADD COLUMN     "sizeBytes" INTEGER,
ADD COLUMN     "storedName" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "ApplicationDocument_storedName_key" ON "ApplicationDocument"("storedName");

-- CreateIndex
CREATE UNIQUE INDEX "ApplicationDocument_applicationId_requirementId_key" ON "ApplicationDocument"("applicationId", "requirementId");
