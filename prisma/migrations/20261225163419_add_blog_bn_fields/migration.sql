-- AlterTable
ALTER TABLE "BlogPost" ADD COLUMN     "excerptBn" TEXT,
ADD COLUMN     "readTimeMins" INTEGER NOT NULL DEFAULT 5,
ADD COLUMN     "titleBn" TEXT;
