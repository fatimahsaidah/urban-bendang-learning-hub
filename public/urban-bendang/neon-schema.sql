-- Run this script once in the Neon SQL Editor.
BEGIN;
CREATE TABLE IF NOT EXISTS bendang_learning_records (
    learner_key TEXT PRIMARY KEY,
    progress JSONB NOT NULL DEFAULT '{"done":{},"reflection":"","height":"","observation":"","checks":[false,false,false],"notes":[]}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT bendang_progress_object CHECK (jsonb_typeof(progress) = 'object')
);
COMMIT;
