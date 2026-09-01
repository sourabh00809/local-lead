-- RLS Policies for LocalLead AI
-- Run this AFTER the initial schema migration

-- ============================================================
-- BUSINESS PROFILES
-- ============================================================
-- Already created in initial migration:
-- create policy "Users access own business profiles" on business_profiles for all
--   using (auth.uid() = user_id);

-- ============================================================
-- SUBSCRIPTIONS
-- ============================================================
-- Already created in initial migration:
-- create policy "Users access own subscriptions" on subscriptions for all
--   using (business_id in (select id from business_profiles where user_id = auth.uid()));

-- ============================================================
-- USAGE TRACKING
-- ============================================================
-- Already created in initial migration:
-- create policy "Users access own usage data" on usage_tracking for all
--   using (business_id in (select id from business_profiles where user_id = auth.uid()));

-- ============================================================
-- LEADS
-- ============================================================
-- Already created in initial migration:
-- create policy "Users access own leads" on leads for all
--   using (business_id in (select id from business_profiles where user_id = auth.uid()));

-- ============================================================
-- AI CONVERSATIONS
-- ============================================================
-- Already created in initial migration:
-- create policy "Users access own ai conversations" on ai_conversations for all
--   using (lead_id in (select l.id from leads l join business_profiles bp on l.business_id = bp.id where bp.user_id = auth.uid()));

-- ============================================================
-- APPOINTMENTS
-- ============================================================
-- Already created in initial migration:
-- create policy "Users access own appointments" on appointments for all
--   using (business_id in (select id from business_profiles where user_id = auth.uid()));

-- ============================================================
-- REVIEWS
-- ============================================================
-- Already created in initial migration:
-- create policy "Users access own reviews" on reviews for all
--   using (business_id in (select id from business_profiles where user_id = auth.uid()));

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
-- Already created in initial migration:
-- create policy "Users access own notifications" on notifications for all
--   using (business_id in (select id from business_profiles where user_id = auth.uid()));

-- ============================================================
-- WEBHOOK LOGS (Service role only)
-- ============================================================
-- Already created in initial migration:
-- create policy "Service role only" on webhook_logs for all using (false);

-- ============================================================
-- ADDITIONAL SECURITY: Prevent user_id tampering
-- ============================================================

-- Business profiles: prevent changing user_id after creation
CREATE OR REPLACE FUNCTION prevent_user_id_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.user_id != NEW.user_id THEN
    RAISE EXCEPTION 'Cannot change user_id';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_user_id_change
  BEFORE UPDATE ON business_profiles
  FOR EACH ROW
  EXECUTE FUNCTION prevent_user_id_change();

-- ============================================================
-- INDEXES FOR RLS PERFORMANCE
-- ============================================================
-- These indexes speed up the RLS subqueries

-- Already created in initial migration:
-- create index idx_business_profiles_user_id on business_profiles(user_id);
-- create index idx_leads_business_created on leads(business_id, created_at desc);
-- create index idx_appointments_business_start on appointments(business_id, start_time);

-- Additional indexes for RLS lookup performance
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(business_id, status);
CREATE INDEX IF NOT EXISTS idx_usage_tracking_month ON usage_tracking(business_id, month_year);
CREATE INDEX IF NOT EXISTS idx_leads_business_id ON leads(business_id);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_lead ON ai_conversations(lead_id);
CREATE INDEX IF NOT EXISTS idx_appointments_business_id ON appointments(business_id);
CREATE INDEX IF NOT EXISTS idx_reviews_business_id ON reviews(business_id);
CREATE INDEX IF NOT EXISTS idx_notifications_business_id ON notifications(business_id);
