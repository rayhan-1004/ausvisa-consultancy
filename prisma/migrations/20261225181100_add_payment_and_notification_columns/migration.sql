-- AlterTable
ALTER TABLE "Application" ADD COLUMN "paymentNote" TEXT,
ADD COLUMN "totalPayable" DECIMAL(12,2);

-- AlterTable
ALTER TABLE "Notification" ADD COLUMN "messageBn" TEXT,
ADD COLUMN "titleBn" TEXT;

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN "invoiceNo" TEXT,
ADD COLUMN "method" TEXT NOT NULL DEFAULT 'BKASH',
ADD COLUMN "note" TEXT,
ADD COLUMN "rejectionReason" TEXT,
ADD COLUMN "verifiedAt" TIMESTAMP(3),
ADD COLUMN "verifiedById" TEXT,
ALTER COLUMN "amount" SET DATA TYPE DECIMAL(12,2),
ALTER COLUMN "currency" SET DEFAULT 'BDT',
ALTER COLUMN "status" SET DEFAULT 'PENDING_VERIFICATION';

-- AlterTable
ALTER TABLE "SiteSetting" ADD COLUMN "bankDetails" TEXT,
ADD COLUMN "bkashNumber" TEXT,
ADD COLUMN "nagadNumber" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Payment_invoiceNo_key" ON "Payment"("invoiceNo");
