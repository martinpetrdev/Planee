-- DropIndex
DROP INDEX "QuickNote_userId_idx";

-- AlterTable
ALTER TABLE "QuickNote" ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "seq" BIGINT NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "syncSeq" BIGINT NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "QuickNote_userId_seq_idx" ON "QuickNote"("userId", "seq");
