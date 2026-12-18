CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('red', 'yellow', 'green');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('red', 'yellow', 'green');

-- CreateEnum
CREATE TYPE "TaskStatus" AS ENUM ('red', 'yellow', 'green');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('tenant', 'admin', 'member', 'viewer');

-- CreateTable
CREATE TABLE "fin_currency" (
    "id" UUID NOT NULL,
    "code" VARCHAR(10) NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "symbol" VARCHAR(10) NOT NULL,
    "decimals" INTEGER NOT NULL DEFAULT 2,
    "is_base" BOOLEAN NOT NULL DEFAULT false,
    "allows_subscription" BOOLEAN NOT NULL DEFAULT true,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "fin_currency_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fin_exchange_rate" (
    "id" UUID NOT NULL,
    "from_currency_id" UUID NOT NULL,
    "to_currency_id" UUID NOT NULL,
    "rate" DECIMAL(18,6) NOT NULL,
    "effective_at" TIMESTAMPTZ(6) NOT NULL,
    "source" VARCHAR(50),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "fin_exchange_rate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sub_payment" (
    "id" UUID NOT NULL,
    "subscription_id" UUID NOT NULL,
    "currency_id" UUID NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "exchange_rate" DECIMAL(18,6) NOT NULL DEFAULT 1,
    "base_amount" DECIMAL(10,2) NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'green',
    "paid_at" TIMESTAMPTZ(6),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "sub_payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sub_subscription" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "currency_id" UUID NOT NULL,
    "plan_name" VARCHAR(50) NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'green',
    "start_date" TIMESTAMPTZ(6) NOT NULL,
    "end_date" TIMESTAMPTZ(6),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "sub_subscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tnt_tenant" (
    "id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "country_code" VARCHAR(2) NOT NULL DEFAULT 'US',
    "reference_currency_id" UUID NOT NULL,
    "currency_id" UUID NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "tnt_tenant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tsk_task" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "user_id" UUID,
    "title" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "price" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "status" "TaskStatus" NOT NULL DEFAULT 'yellow',
    "due_date" TIMESTAMPTZ(6),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "tsk_task_pkey" PRIMARY KEY ("id")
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

-- CreateIndex
CREATE UNIQUE INDEX "fin_currency_code_key" ON "fin_currency"("code");

-- CreateIndex
CREATE INDEX "fin_currency_is_active_idx" ON "fin_currency"("is_active");

-- CreateIndex
CREATE INDEX "fin_currency_created_at_idx" ON "fin_currency"("created_at" DESC);

-- CreateIndex
CREATE INDEX "fin_currency_is_active_created_at_idx" ON "fin_currency"("is_active", "created_at" DESC);

-- CreateIndex
CREATE INDEX "fin_currency_code_trgm_idx" ON "fin_currency" USING GIN ("code" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "fin_currency_name_trgm_idx" ON "fin_currency" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "fin_exchange_rate_from_currency_id_idx" ON "fin_exchange_rate"("from_currency_id");

-- CreateIndex
CREATE INDEX "fin_exchange_rate_to_currency_id_idx" ON "fin_exchange_rate"("to_currency_id");

-- CreateIndex
CREATE INDEX "fin_exchange_rate_effective_at_idx" ON "fin_exchange_rate"("effective_at" DESC);

-- CreateIndex
CREATE INDEX "fin_exchange_rate_is_active_idx" ON "fin_exchange_rate"("is_active");

-- CreateIndex
CREATE INDEX "fin_exchange_rate_created_at_idx" ON "fin_exchange_rate"("created_at" DESC);

-- CreateIndex
CREATE INDEX "fin_exchange_rate_is_active_created_at_idx" ON "fin_exchange_rate"("is_active", "created_at" DESC);

-- CreateIndex
CREATE INDEX "fin_exchange_rate_source_trgm_idx" ON "fin_exchange_rate" USING GIN ("source" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "sub_payment_subscription_id_idx" ON "sub_payment"("subscription_id");

-- CreateIndex
CREATE INDEX "sub_payment_currency_id_idx" ON "sub_payment"("currency_id");

-- CreateIndex
CREATE INDEX "sub_payment_status_idx" ON "sub_payment"("status");

-- CreateIndex
CREATE INDEX "sub_payment_is_active_idx" ON "sub_payment"("is_active");

-- CreateIndex
CREATE INDEX "sub_payment_created_at_idx" ON "sub_payment"("created_at" DESC);

-- CreateIndex
CREATE INDEX "sub_payment_is_active_created_at_idx" ON "sub_payment"("is_active", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "sub_subscription_tenant_id_key" ON "sub_subscription"("tenant_id");

-- CreateIndex
CREATE INDEX "sub_subscription_currency_id_idx" ON "sub_subscription"("currency_id");

-- CreateIndex
CREATE INDEX "sub_subscription_status_idx" ON "sub_subscription"("status");

-- CreateIndex
CREATE INDEX "sub_subscription_is_active_idx" ON "sub_subscription"("is_active");

-- CreateIndex
CREATE INDEX "sub_subscription_created_at_idx" ON "sub_subscription"("created_at" DESC);

-- CreateIndex
CREATE INDEX "sub_subscription_is_active_created_at_idx" ON "sub_subscription"("is_active", "created_at" DESC);

-- CreateIndex
CREATE INDEX "sub_subscription_plan_name_trgm_idx" ON "sub_subscription" USING GIN ("plan_name" gin_trgm_ops);

-- CreateIndex
CREATE UNIQUE INDEX "tnt_tenant_slug_key" ON "tnt_tenant"("slug");

-- CreateIndex
CREATE INDEX "tnt_tenant_reference_currency_id_idx" ON "tnt_tenant"("reference_currency_id");

-- CreateIndex
CREATE INDEX "tnt_tenant_currency_id_idx" ON "tnt_tenant"("currency_id");

-- CreateIndex
CREATE INDEX "tnt_tenant_country_code_idx" ON "tnt_tenant"("country_code");

-- CreateIndex
CREATE INDEX "tnt_tenant_is_active_idx" ON "tnt_tenant"("is_active");

-- CreateIndex
CREATE INDEX "tnt_tenant_created_at_idx" ON "tnt_tenant"("created_at" DESC);

-- CreateIndex
CREATE INDEX "tnt_tenant_is_active_created_at_idx" ON "tnt_tenant"("is_active", "created_at" DESC);

-- CreateIndex
CREATE INDEX "tnt_tenant_name_trgm_idx" ON "tnt_tenant" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "tnt_tenant_slug_trgm_idx" ON "tnt_tenant" USING GIN ("slug" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "tsk_task_tenant_id_idx" ON "tsk_task"("tenant_id");

-- CreateIndex
CREATE INDEX "tsk_task_user_id_idx" ON "tsk_task"("user_id");

-- CreateIndex
CREATE INDEX "tsk_task_status_idx" ON "tsk_task"("status");

-- CreateIndex
CREATE INDEX "tsk_task_is_active_idx" ON "tsk_task"("is_active");

-- CreateIndex
CREATE INDEX "tsk_task_created_at_idx" ON "tsk_task"("created_at" DESC);

-- CreateIndex
CREATE INDEX "tsk_task_is_active_created_at_idx" ON "tsk_task"("is_active", "created_at" DESC);

-- CreateIndex
CREATE INDEX "tsk_task_title_trgm_idx" ON "tsk_task" USING GIN ("title" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "tsk_task_description_trgm_idx" ON "tsk_task" USING GIN ("description" gin_trgm_ops);

-- CreateIndex
CREATE UNIQUE INDEX "usr_person_user_id_key" ON "usr_person"("user_id");

-- CreateIndex
CREATE INDEX "usr_person_is_active_idx" ON "usr_person"("is_active");

-- CreateIndex
CREATE INDEX "usr_person_created_at_idx" ON "usr_person"("created_at" DESC);

-- CreateIndex
CREATE INDEX "usr_person_is_active_created_at_idx" ON "usr_person"("is_active", "created_at" DESC);

-- CreateIndex
CREATE INDEX "usr_person_first_name_trgm_idx" ON "usr_person" USING GIN ("first_name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "usr_person_last_name_trgm_idx" ON "usr_person" USING GIN ("last_name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "usr_person_phone_trgm_idx" ON "usr_person" USING GIN ("phone" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "usr_user_tenant_id_idx" ON "usr_user"("tenant_id");

-- CreateIndex
CREATE INDEX "usr_user_role_idx" ON "usr_user"("role");

-- CreateIndex
CREATE INDEX "usr_user_is_active_idx" ON "usr_user"("is_active");

-- CreateIndex
CREATE INDEX "usr_user_created_at_idx" ON "usr_user"("created_at" DESC);

-- CreateIndex
CREATE INDEX "usr_user_is_active_created_at_idx" ON "usr_user"("is_active", "created_at" DESC);

-- CreateIndex
CREATE INDEX "usr_user_email_trgm_idx" ON "usr_user" USING GIN ("email" gin_trgm_ops);

-- CreateIndex
CREATE UNIQUE INDEX "usr_user_tenant_id_email_key" ON "usr_user"("tenant_id", "email");

-- AddForeignKey
ALTER TABLE "fin_exchange_rate" ADD CONSTRAINT "fin_exchange_rate_from_currency_id_fkey" FOREIGN KEY ("from_currency_id") REFERENCES "fin_currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fin_exchange_rate" ADD CONSTRAINT "fin_exchange_rate_to_currency_id_fkey" FOREIGN KEY ("to_currency_id") REFERENCES "fin_currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_payment" ADD CONSTRAINT "sub_payment_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "sub_subscription"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_payment" ADD CONSTRAINT "sub_payment_currency_id_fkey" FOREIGN KEY ("currency_id") REFERENCES "fin_currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_subscription" ADD CONSTRAINT "sub_subscription_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tnt_tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_subscription" ADD CONSTRAINT "sub_subscription_currency_id_fkey" FOREIGN KEY ("currency_id") REFERENCES "fin_currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tnt_tenant" ADD CONSTRAINT "tnt_tenant_reference_currency_id_fkey" FOREIGN KEY ("reference_currency_id") REFERENCES "fin_currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tnt_tenant" ADD CONSTRAINT "tnt_tenant_currency_id_fkey" FOREIGN KEY ("currency_id") REFERENCES "fin_currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tsk_task" ADD CONSTRAINT "tsk_task_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tnt_tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tsk_task" ADD CONSTRAINT "tsk_task_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "usr_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usr_person" ADD CONSTRAINT "usr_person_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "usr_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usr_user" ADD CONSTRAINT "usr_user_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tnt_tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
