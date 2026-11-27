BEGIN;
CREATE TABLE IF NOT EXISTS public.ubi_hub_progress (
 student_id BIGINT PRIMARY KEY REFERENCES public.students(id) ON DELETE CASCADE,
 progress JSONB NOT NULL DEFAULT '{}'::jsonb,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 CHECK (jsonb_typeof(progress)='object')
);
COMMIT;

-- Required for existing quiz review and answer history.
ALTER TABLE public.quiz_attempts ADD COLUMN IF NOT EXISTS answers JSONB NOT NULL DEFAULT '{}'::jsonb;
