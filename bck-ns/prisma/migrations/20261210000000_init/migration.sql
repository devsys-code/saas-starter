-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "TaskStatus" AS ENUM ('red', 'yellow', 'green');

-- CreateTable
CREATE TABLE "tsk_task" (
    "id" UUID NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "status" "TaskStatus" NOT NULL DEFAULT 'yellow',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "tsk_task_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "tsk_task_status_idx" ON "tsk_task"("status");

-- CreateIndex
CREATE INDEX "tsk_task_is_active_idx" ON "tsk_task"("is_active");

-- CreateIndex
CREATE INDEX "tsk_task_created_at_idx" ON "tsk_task"("created_at" DESC);

-- CreateIndex
CREATE INDEX "tsk_task_is_active_created_at_idx" ON "tsk_task"("is_active", "created_at" DESC);

