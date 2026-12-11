CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS "tsk_task_title_trgm_idx" ON "tsk_task" USING GIN ("title" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "tsk_task_description_trgm_idx" ON "tsk_task" USING GIN ("description" gin_trgm_ops);
