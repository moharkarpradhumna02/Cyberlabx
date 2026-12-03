-- ============================================================
-- CYBERLAB X — Real Android Sync Engine & Job Tracking
-- Migration: 003_real_sync_engine.sql
-- ============================================================

-- ─────────────────────────────────────────────────────────────
-- TABLE: sync_jobs
-- Tracks active, paused, cancelled, and completed real data sync jobs
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.sync_jobs (
  id                  UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  device_id           UUID        NOT NULL REFERENCES public.connected_devices(id) ON DELETE CASCADE,
  session_id          UUID        REFERENCES public.device_sharing_sessions(id) ON DELETE SET NULL,
  job_status          TEXT        NOT NULL DEFAULT 'pending'
                                  CHECK (job_status IN ('pending', 'in_progress', 'paused', 'completed', 'failed', 'cancelled')),
  total_categories    INTEGER     DEFAULT 0,
  completed_categories INTEGER    DEFAULT 0,
  total_records       INTEGER     DEFAULT 0,
  processed_records   INTEGER     DEFAULT 0,
  current_category    TEXT,
  error_message       TEXT,
  started_at          TIMESTAMPTZ DEFAULT NOW(),
  paused_at           TIMESTAMPTZ,
  completed_at        TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sync_jobs_user_device ON public.sync_jobs(user_id, device_id);

ALTER TABLE public.sync_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own sync jobs"
  ON public.sync_jobs FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────
-- TABLE: sync_logs
-- Granular record-by-record verification logs of real sync operations
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.sync_logs (
  id                  UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  job_id              UUID        REFERENCES public.sync_jobs(id) ON DELETE CASCADE,
  device_id           UUID        NOT NULL REFERENCES public.connected_devices(id) ON DELETE CASCADE,
  category            TEXT        NOT NULL,
  record_identifier   TEXT        NOT NULL,
  status              TEXT        NOT NULL CHECK (status IN ('success', 'duplicate_skipped', 'error', 'permission_denied')),
  error_details       TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sync_logs_job_id ON public.sync_logs(job_id);

ALTER TABLE public.sync_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own sync logs"
  ON public.sync_logs FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────
-- EXTENSIONS TO approved_contacts & approved_call_records
-- ─────────────────────────────────────────────────────────────
ALTER TABLE public.approved_contacts
  ADD COLUMN IF NOT EXISTS raw_contact_id TEXT,
  ADD COLUMN IF NOT EXISTS multiple_numbers JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS photo_uri TEXT;

ALTER TABLE public.approved_call_records
  ADD COLUMN IF NOT EXISTS raw_call_id TEXT,
  ADD COLUMN IF NOT EXISTS call_timestamp_epoch BIGINT;

ALTER TABLE public.shared_files
  ADD COLUMN IF NOT EXISTS storage_uri TEXT,
  ADD COLUMN IF NOT EXISTS local_path TEXT;
