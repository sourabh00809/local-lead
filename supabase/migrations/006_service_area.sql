-- Add service area fields to business_profiles
ALTER TABLE business_profiles
  ADD COLUMN IF NOT EXISTS service_area_zip_codes text[],
  ADD COLUMN IF NOT EXISTS service_area_radius_miles int,
  ADD COLUMN IF NOT EXISTS business_lat numeric,
  ADD COLUMN IF NOT EXISTS business_lng numeric;
