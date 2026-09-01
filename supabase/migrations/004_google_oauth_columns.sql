-- Add OAuth columns to business_profiles for Google integrations
ALTER TABLE business_profiles
  ADD COLUMN IF NOT EXISTS google_calendar_connected boolean default false,
  ADD COLUMN IF NOT EXISTS google_calendar_access_token text,
  ADD COLUMN IF NOT EXISTS google_calendar_refresh_token text,
  ADD COLUMN IF NOT EXISTS google_calendar_token_expires_at timestamp,
  ADD COLUMN IF NOT EXISTS google_calendar_email text,
  ADD COLUMN IF NOT EXISTS google_calendar_id text,
  ADD COLUMN IF NOT EXISTS google_business_connected boolean default false,
  ADD COLUMN IF NOT EXISTS google_business_access_token text,
  ADD COLUMN IF NOT EXISTS google_business_refresh_token text,
  ADD COLUMN IF NOT EXISTS google_business_token_expires_at timestamp,
  ADD COLUMN IF NOT EXISTS google_business_email text,
  ADD COLUMN IF NOT EXISTS google_business_location_id text;

-- Index for token refresh lookups
CREATE INDEX IF NOT EXISTS idx_business_profiles_calendar_connected 
  ON business_profiles(google_calendar_connected) WHERE google_calendar_connected = true;
CREATE INDEX IF NOT EXISTS idx_business_profiles_business_connected 
  ON business_profiles(google_business_connected) WHERE google_business_connected = true;
