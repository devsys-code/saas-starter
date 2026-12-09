-- Backfill zero prices on existing tasks so every task has a non-zero price
UPDATE "task"
SET "price" = (((ABS(hashtext("id"::text)::bigint) % 10) + 1) * 10.00)
WHERE "price" = 0;
