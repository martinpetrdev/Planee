/*
  Warnings:

  - You are about to drop the column `deletedAt` on the `QuickNote` table. All the data in the column will be lost.
  - You are about to drop the column `seq` on the `QuickNote` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "SyncEntityType" AS ENUM ('QuickNote');

-- DropIndex
DROP INDEX "QuickNote_userId_seq_idx";

-- AlterTable
ALTER TABLE "QuickNote" DROP COLUMN "deletedAt",
DROP COLUMN "seq";

-- CreateTable
CREATE TABLE "SyncClient" (
    "id" TEXT NOT NULL,
    "lastMutationId" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "SyncClient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SyncCommit" (
    "seq" BIGINT NOT NULL,
    "entityType" "SyncEntityType" NOT NULL,
    "mutationType" TEXT,
    "args" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "clientId" TEXT,

    CONSTRAINT "SyncCommit_pkey" PRIMARY KEY ("userId","seq","entityId")
);

-- CreateIndex
CREATE INDEX "SyncClient_userId_idx" ON "SyncClient"("userId");

-- CreateIndex
CREATE INDEX "SyncCommit_userId_entityType_entityId_seq_idx" ON "SyncCommit"("userId", "entityType", "entityId", "seq");

-- CreateIndex
CREATE INDEX "QuickNote_userId_idx" ON "QuickNote"("userId");

-- AddForeignKey
ALTER TABLE "SyncClient" ADD CONSTRAINT "SyncClient_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SyncCommit" ADD CONSTRAINT "SyncCommit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SyncCommit" ADD CONSTRAINT "SyncCommit_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "SyncClient"("id") ON DELETE SET NULL ON UPDATE CASCADE;
