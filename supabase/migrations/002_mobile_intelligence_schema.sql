-- ============================================================
-- CYBERLAB X — Mobile Device Intelligence Schema
-- Migration: 002_mobile_intelligence_schema.sql
-- ============================================================

-- ─────────────────────────────────────────────────────────────
-- TABLE: connected_devices
-- Stores metadata of USB/Type-C connected Android devices.
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.connected_devices (
  id                  UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  device_name         TEXT        NOT NULL DEFAULT 'Android Device',
  manufacturer        TEXT        DEFAULT 'Unknown',
  model               TEXT        DEFAULT 'Pixel / Galaxy',
  android_version     TEXT        DEFAULT 'Android 14',
  vendor_id           TEXT        NOT NULL,
  product_id          TEXT        NOT NULL,
  serial_number       TEXT        DEFAULT 'REDACTED',
  connection_status   TEXT        NOT NULL DEFAULT 'connected'
                                  CHECK (connection_status IN ('connected', 'disconnected', 'pairing', 'syncing', 'error')),
  battery_level       INTEGER     CHECK (battery_level >= 0 AND battery_level <= 100),
  battery_charging    BOOLEAN     DEFAULT FALSE,
  storage_total_gb    NUMERIC(6,2),
  storage_free_gb     NUMERIC(6,2),
  security_patch      TEXT,
  is_simulated        BOOLEAN     DEFAULT FALSE,
  connected_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_sync_at        TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_connected_devices_user_id ON public.connected_devices(user_id);

ALTER TABLE public.connected_devices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own devices"
  ON public.connected_devices FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────
-- TABLE: device_sharing_sessions
-- Tracks explicit user-consented data sharing sessions.
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.device_sharing_sessions (
  id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  device_id       UUID        NOT NULL REFERENCES public.connected_devices(id) ON DELETE CASCADE,
  session_status  TEXT        NOT NULL DEFAULT 'pending_consent'
                              CHECK (session_status IN ('pending_consent', 'authorized', 'denied', 'syncing', 'revoked', 'expired')),
  consent_prompt  TEXT        DEFAULT 'CYBERLAB X DATA SHARING REQUEST',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at      TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '1 hour'),
  revoked_at      TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_device_sharing_sessions_user_id ON public.device_sharing_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_device_sharing_sessions_device_id ON public.device_sharing_sessions(device_id);

ALTER TABLE public.device_sharing_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own sharing sessions"
  ON public.device_sharing_sessions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────
-- TABLE: sharing_permissions
-- Granular consent permissions toggled individually by device owner.
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.sharing_permissions (
  id                  UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id          UUID        NOT NULL REFERENCES public.device_sharing_sessions(id) ON DELETE CASCADE,
  device_id           UUID        NOT NULL REFERENCES public.connected_devices(id) ON DELETE CASCADE,
  share_device_info   BOOLEAN     NOT NULL DEFAULT TRUE,
  share_contacts      BOOLEAN     NOT NULL DEFAULT FALSE,
  share_phone_numbers BOOLEAN     NOT NULL DEFAULT FALSE,
  share_call_history  BOOLEAN     NOT NULL DEFAULT FALSE,
  share_files         BOOLEAN     NOT NULL DEFAULT FALSE,
  share_photos        BOOLEAN     NOT NULL DEFAULT FALSE,
  granted_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at          TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_sharing_permissions_session_id ON public.sharing_permissions(session_id);

ALTER TABLE public.sharing_permissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own sharing permissions"
  ON public.sharing_permissions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────
-- TABLE: approved_contacts
-- Contacts specifically approved for sharing by the phone owner.
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.approved_contacts (
  id                  UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  device_id           UUID        NOT NULL REFERENCES public.connected_devices(id) ON DELETE CASCADE,
  session_id          UUID        REFERENCES public.device_sharing_sessions(id) ON DELETE SET NULL,
  contact_name        TEXT        NOT NULL,
  phone_number        TEXT        NOT NULL,
  contact_type        TEXT        DEFAULT 'Mobile' CHECK (contact_type IN ('Mobile', 'Work', 'Home', 'Custom', 'Other')),
  sharing_permission  TEXT        NOT NULL DEFAULT 'owner_approved'
                                  CHECK (sharing_permission IN ('owner_approved', 'revoked', 'restricted')),
  is_verified_whatsapp BOOLEAN    DEFAULT FALSE,
  last_updated        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_approved_contacts_user_id ON public.approved_contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_approved_contacts_device_id ON public.approved_contacts(device_id);

ALTER TABLE public.approved_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own approved contacts"
  ON public.approved_contacts FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────
-- TABLE: approved_call_records
-- Call history records explicitly authorized by the device owner.
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.approved_call_records (
  id                  UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  device_id           UUID        NOT NULL REFERENCES public.connected_devices(id) ON DELETE CASCADE,
  session_id          UUID        REFERENCES public.device_sharing_sessions(id) ON DELETE SET NULL,
  contact_name        TEXT,
  phone_number        TEXT        NOT NULL,
  call_type           TEXT        NOT NULL CHECK (call_type IN ('incoming', 'outgoing', 'missed', 'rejected')),
  call_date           TIMESTAMPTZ NOT NULL,
  duration_seconds    INTEGER     NOT NULL DEFAULT 0,
  is_authorized       BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_approved_call_records_user_id ON public.approved_call_records(user_id);

ALTER TABLE public.approved_call_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own call records"
  ON public.approved_call_records FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────
-- TABLE: shared_files
-- User-selected documents/files passed via Storage Access Framework.
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.shared_files (
  id                  UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  device_id           UUID        NOT NULL REFERENCES public.connected_devices(id) ON DELETE CASCADE,
  session_id          UUID        REFERENCES public.device_sharing_sessions(id) ON DELETE SET NULL,
  file_name           TEXT        NOT NULL,
  file_type           TEXT        NOT NULL,
  file_size_bytes     BIGINT      NOT NULL DEFAULT 0,
  upload_progress     INTEGER     NOT NULL DEFAULT 100 CHECK (upload_progress >= 0 AND upload_progress <= 100),
  upload_status       TEXT        NOT NULL DEFAULT 'completed'
                                  CHECK (upload_status IN ('pending', 'uploading', 'completed', 'failed', 'revoked')),
  sha256_hash         TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shared_files_user_id ON public.shared_files(user_id);

ALTER TABLE public.shared_files ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own shared files"
  ON public.shared_files FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────
-- TABLE: device_activity_logs
-- Audit trail of events (connections, consent, sync, revocation).
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.device_activity_logs (
  id                  UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  device_id           UUID        REFERENCES public.connected_devices(id) ON DELETE CASCADE,
  event_type          TEXT        NOT NULL,
  message             TEXT        NOT NULL,
  is_simulated        BOOLEAN     DEFAULT FALSE,
  severity            TEXT        DEFAULT 'info' CHECK (severity IN ('info', 'success', 'warning', 'error')),
  metadata            JSONB       DEFAULT '{}'::jsonb,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_device_activity_logs_user_id ON public.device_activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_device_activity_logs_created_at ON public.device_activity_logs(created_at DESC);

ALTER TABLE public.device_activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own activity logs"
  ON public.device_activity_logs FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
