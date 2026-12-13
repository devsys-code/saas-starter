-- CreateExtension
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- CreateEnum
DO $$ BEGIN
  CREATE TYPE "UserRole" AS ENUM ('tenant', 'admin', 'member', 'viewer');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- CreateTable
CREATE TABLE "tnt_tenant" (
    "id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "tnt_tenant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usr_user" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "email" VARCHAR(150) NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'member',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "usr_user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usr_person" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "first_name" VARCHAR(80) NOT NULL,
    "last_name" VARCHAR(80) NOT NULL,
    "phone" VARCHAR(30),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "usr_person_pkey" PRIMARY KEY ("id")
);

-- Seed default tenant for any existing tsk_task rows
INSERT INTO "tnt_tenant" ("id", "name", "slug", "is_active", "created_at", "updated_at")
VALUES ('01950000-0000-7000-8000-000000000000', 'Default', 'default', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;

-- AlterTable
ALTER TABLE "tsk_task" ADD COLUMN IF NOT EXISTS "tenant_id" UUID,
ADD COLUMN IF NOT EXISTS "user_id" UUID;

UPDATE "tsk_task"
SET "tenant_id" = '01950000-0000-7000-8000-000000000000'
WHERE "tenant_id" IS NULL;

ALTER TABLE "tsk_task" ALTER COLUMN "tenant_id" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "usr_person_user_id_key" ON "usr_person"("user_id");
CREATE INDEX "usr_person_is_active_idx" ON "usr_person"("is_active");
CREATE INDEX "usr_person_created_at_idx" ON "usr_person"("created_at" DESC);
CREATE INDEX "usr_person_is_active_created_at_idx" ON "usr_person"("is_active", "created_at" DESC);
CREATE INDEX "usr_person_first_name_trgm_idx" ON "usr_person" USING GIN ("first_name" gin_trgm_ops);
CREATE INDEX "usr_person_last_name_trgm_idx" ON "usr_person" USING GIN ("last_name" gin_trgm_ops);
CREATE INDEX "usr_person_phone_trgm_idx" ON "usr_person" USING GIN ("phone" gin_trgm_ops);

-- CreateIndex
CREATE UNIQUE INDEX "tnt_tenant_slug_key" ON "tnt_tenant"("slug");
CREATE INDEX "tnt_tenant_is_active_idx" ON "tnt_tenant"("is_active");
CREATE INDEX "tnt_tenant_created_at_idx" ON "tnt_tenant"("created_at" DESC);
CREATE INDEX "tnt_tenant_is_active_created_at_idx" ON "tnt_tenant"("is_active", "created_at" DESC);
CREATE INDEX "tnt_tenant_name_trgm_idx" ON "tnt_tenant" USING GIN ("name" gin_trgm_ops);
CREATE INDEX "tnt_tenant_slug_trgm_idx" ON "tnt_tenant" USING GIN ("slug" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "usr_user_tenant_id_idx" ON "usr_user"("tenant_id");
CREATE INDEX "usr_user_role_idx" ON "usr_user"("role");
CREATE INDEX "usr_user_is_active_idx" ON "usr_user"("is_active");
CREATE INDEX "usr_user_created_at_idx" ON "usr_user"("created_at" DESC);
CREATE INDEX "usr_user_is_active_created_at_idx" ON "usr_user"("is_active", "created_at" DESC);
CREATE INDEX "usr_user_email_trgm_idx" ON "usr_user" USING GIN ("email" gin_trgm_ops);
CREATE UNIQUE INDEX "usr_user_tenant_id_email_key" ON "usr_user"("tenant_id", "email");

-- CreateIndex
CREATE INDEX "tsk_task_tenant_id_idx" ON "tsk_task"("tenant_id");
CREATE INDEX "tsk_task_user_id_idx" ON "tsk_task"("user_id");

-- AddForeignKey
ALTER TABLE "usr_person" ADD CONSTRAINT "usr_person_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "usr_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "usr_user" ADD CONSTRAINT "usr_user_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tnt_tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "tsk_task" ADD CONSTRAINT "tsk_task_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tnt_tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "tsk_task" ADD CONSTRAINT "tsk_task_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "usr_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
