-- CreateTable
CREATE TABLE "currency" (
    "id" UUID NOT NULL,
    "code" VARCHAR(10) NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "symbol" VARCHAR(10) NOT NULL,
    "decimals" INTEGER NOT NULL DEFAULT 2,
    "is_base" BOOLEAN NOT NULL DEFAULT false,
    "allows_subscription" BOOLEAN NOT NULL DEFAULT true,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "currency_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exchange_rate" (
    "id" UUID NOT NULL,
    "from_currency_id" UUID NOT NULL,
    "to_currency_id" UUID NOT NULL,
    "rate" DECIMAL(18,6) NOT NULL,
    "effective_at" TIMESTAMPTZ NOT NULL,
    "source" VARCHAR(50),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "exchange_rate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "currency_code_key" ON "currency"("code");

-- CreateIndex
CREATE INDEX "exchange_rate_from_currency_id_to_currency_id_is_active_eff_idx" ON "exchange_rate"("from_currency_id", "to_currency_id", "is_active", "effective_at");

-- AlterTable (nullable first so existing rows can be backfilled safely)
ALTER TABLE "payment" DROP COLUMN "currency",
ADD COLUMN     "base_amount" DECIMAL(10,2),
ADD COLUMN     "currency_id" UUID,
ADD COLUMN     "exchange_rate" DECIMAL(18,6) NOT NULL DEFAULT 1;

ALTER TABLE "subscription" ADD COLUMN "amount" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN "currency_id" UUID;

ALTER TABLE "task" ADD COLUMN "price" DECIMAL(10,2) NOT NULL DEFAULT 0;

ALTER TABLE "tenant" ADD COLUMN "country_code" VARCHAR(2) NOT NULL DEFAULT 'US',
ADD COLUMN "currency_id" UUID,
ADD COLUMN "reference_currency_id" UUID;

-- Backfill existing rows if any exist
DO $$
DECLARE
    v_usd_id UUID;
BEGIN
    IF EXISTS (SELECT 1 FROM "tenant") OR EXISTS (SELECT 1 FROM "subscription") OR EXISTS (SELECT 1 FROM "payment") THEN
        SELECT "id" INTO v_usd_id FROM "currency" WHERE "code" = 'USD' LIMIT 1;
        IF v_usd_id IS NULL THEN
            v_usd_id := gen_random_uuid();
            INSERT INTO "currency" ("id", "code", "name", "symbol", "decimals", "is_base", "allows_subscription", "is_active", "created_at", "updated_at")
            VALUES (v_usd_id, 'USD', 'US Dollar', '$', 2, true, true, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
        END IF;
        UPDATE "tenant" SET "reference_currency_id" = v_usd_id WHERE "reference_currency_id" IS NULL;
        UPDATE "tenant" SET "currency_id" = v_usd_id WHERE "currency_id" IS NULL;
        UPDATE "subscription" SET "currency_id" = v_usd_id WHERE "currency_id" IS NULL;
        UPDATE "payment" SET "currency_id" = v_usd_id WHERE "currency_id" IS NULL;
        UPDATE "payment" SET "base_amount" = "amount" WHERE "base_amount" IS NULL;
    END IF;
END $$;

ALTER TABLE "payment" ALTER COLUMN "base_amount" SET NOT NULL;
ALTER TABLE "payment" ALTER COLUMN "currency_id" SET NOT NULL;
ALTER TABLE "subscription" ALTER COLUMN "currency_id" SET NOT NULL;
ALTER TABLE "tenant" ALTER COLUMN "currency_id" SET NOT NULL;
ALTER TABLE "tenant" ALTER COLUMN "reference_currency_id" SET NOT NULL;

-- CreateIndex
CREATE INDEX "payment_currency_id_idx" ON "payment"("currency_id");
CREATE INDEX "subscription_currency_id_idx" ON "subscription"("currency_id");
CREATE INDEX "tenant_reference_currency_id_idx" ON "tenant"("reference_currency_id");
CREATE INDEX "tenant_currency_id_idx" ON "tenant"("currency_id");

-- AddForeignKey
ALTER TABLE "exchange_rate" ADD CONSTRAINT "exchange_rate_from_currency_id_fkey" FOREIGN KEY ("from_currency_id") REFERENCES "currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "exchange_rate" ADD CONSTRAINT "exchange_rate_to_currency_id_fkey" FOREIGN KEY ("to_currency_id") REFERENCES "currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "payment" ADD CONSTRAINT "payment_currency_id_fkey" FOREIGN KEY ("currency_id") REFERENCES "currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "subscription" ADD CONSTRAINT "subscription_currency_id_fkey" FOREIGN KEY ("currency_id") REFERENCES "currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "tenant" ADD CONSTRAINT "tenant_reference_currency_id_fkey" FOREIGN KEY ("reference_currency_id") REFERENCES "currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "tenant" ADD CONSTRAINT "tenant_currency_id_fkey" FOREIGN KEY ("currency_id") REFERENCES "currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
