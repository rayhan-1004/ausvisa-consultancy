-- AlterTable
ALTER TABLE "Appointment" ADD COLUMN     "bookingCode" TEXT,
ADD COLUMN     "bookingDate" TEXT,
ADD COLUMN     "timeSlot" TEXT,
ADD COLUMN     "type" TEXT NOT NULL DEFAULT 'ONLINE_CALL';

-- AlterTable
ALTER TABLE "Lead" ADD COLUMN     "answers" JSONB,
ADD COLUMN     "pointsScore" INTEGER,
ADD COLUMN     "preferredContact" TEXT,
ADD COLUMN     "recommendedVisas" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Appointment_bookingCode_key" ON "Appointment"("bookingCode");

-- CreateIndex
CREATE INDEX "Appointment_bookingDate_timeSlot_idx" ON "Appointment"("bookingDate", "timeSlot");

-- CreateIndex
CREATE INDEX "Lead_source_idx" ON "Lead"("source");
