-- LocalLead AI - Complete Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ============================================================
-- 1. BUSINESS PROFILES
-- ============================================================
create table business_profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users not null,
  business_name text,
  business_type text,
  services jsonb,
  tone_examples text[],
  consent_given boolean default false,
  consent_given_at timestamp,
  created_at timestamp default now()
);

alter table business_profiles enable row level security;

create policy "Users access own business profiles"
  on business_profiles for all
  using (auth.uid() = user_id);

create index idx_business_profiles_user_id on business_profiles(user_id);

-- ============================================================
-- 2. SUBSCRIPTIONS
-- ============================================================
create table subscriptions (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references business_profiles not null,
  stripe_customer_id text,
  stripe_subscription_id text,
  tier text check (tier in ('free', 'pro', 'premium')),
  status text check (status in ('active', 'cancelled', 'past_due', 'trialing')),
  current_period_ends timestamp,
  created_at timestamp default now()
);

alter table subscriptions enable row level security;

create policy "Users access own subscriptions"
  on subscriptions for all
  using (
    business_id in (
      select id from business_profiles where user_id = auth.uid()
    )
  );

create index idx_subscriptions_business_id on subscriptions(business_id);

-- ============================================================
-- 3. USAGE TRACKING
-- ============================================================
create table usage_tracking (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references business_profiles not null,
  month_year text not null,
  leads_count int default 0,
  reviews_count int default 0,
  unique(business_id, month_year)
);

alter table usage_tracking enable row level security;

create policy "Users access own usage data"
  on usage_tracking for all
  using (
    business_id in (
      select id from business_profiles where user_id = auth.uid()
    )
  );

create index idx_usage_tracking_business_month on usage_tracking(business_id, month_year);

-- ============================================================
-- 4. LEADS
-- ============================================================
create table leads (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references business_profiles not null,
  source text,
  message text,
  extracted_info jsonb,
  status text check (status in ('new', 'qualified', 'booked', 'no_show', 'cancelled')) default 'new',
  notification_sent boolean default false,
  appointment_id uuid,
  created_at timestamp default now()
);

alter table leads enable row level security;

create policy "Users access own leads"
  on leads for all
  using (
    business_id in (
      select id from business_profiles where user_id = auth.uid()
    )
  );

create index idx_leads_business_created on leads(business_id, created_at desc);
create index idx_leads_status on leads(business_id, status);

-- ============================================================
-- 5. AI CONVERSATIONS
-- ============================================================
create table ai_conversations (
  id uuid primary key default uuid_generate_v4(),
  lead_id uuid references leads not null,
  messages jsonb,
  created_at timestamp default now()
);

alter table ai_conversations enable row level security;

create policy "Users access own ai conversations"
  on ai_conversations for all
  using (
    lead_id in (
      select l.id from leads l
      join business_profiles bp on l.business_id = bp.id
      where bp.user_id = auth.uid()
    )
  );

create index idx_ai_conversations_lead_id on ai_conversations(lead_id);

-- ============================================================
-- 6. APPOINTMENTS
-- ============================================================
create table appointments (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references business_profiles not null,
  customer_name text,
  customer_contact text,
  service text,
  start_time timestamp not null,
  end_time timestamp,
  duration_minutes int,
  status text check (status in ('scheduled', 'confirmed', 'completed', 'no_show', 'cancelled')) default 'scheduled',
  created_at timestamp default now()
);

alter table appointments enable row level security;

create policy "Users access own appointments"
  on appointments for all
  using (
    business_id in (
      select id from business_profiles where user_id = auth.uid()
    )
  );

create index idx_appointments_business_start on appointments(business_id, start_time);
create index idx_appointments_status on appointments(business_id, status);

-- ============================================================
-- 7. REVIEWS
-- ============================================================
create table reviews (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references business_profiles not null,
  source_id text,
  customer_name text,
  review_text text,
  rating int check (rating >= 1 and rating <= 5),
  reviewer_url text,
  ai_reply text,
  posted boolean default false,
  rating_response text,
  created_at timestamp default now()
);

alter table reviews enable row level security;

create policy "Users access own reviews"
  on reviews for all
  using (
    business_id in (
      select id from business_profiles where user_id = auth.uid()
    )
  );

create index idx_reviews_business_created on reviews(business_id, created_at desc);
create index idx_reviews_rating on reviews(business_id, rating);

-- ============================================================
-- 8. NOTIFICATIONS
-- ============================================================
create table notifications (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references business_profiles not null,
  type text,
  message text,
  read boolean default false,
  created_at timestamp default now()
);

alter table notifications enable row level security;

create policy "Users access own notifications"
  on notifications for all
  using (
    business_id in (
      select id from business_profiles where user_id = auth.uid()
    )
  );

create index idx_notifications_business_read on notifications(business_id, read, created_at desc);

-- ============================================================
-- 9. WEBHOOK LOGS
-- ============================================================
create table webhook_logs (
  id uuid primary key default uuid_generate_v4(),
  source text,
  payload jsonb,
  status text,
  created_at timestamp default now()
);

alter table webhook_logs enable row level security;

-- Webhook logs are admin-only; restrict to service role via RLS
create policy "Service role only"
  on webhook_logs for all
  using (false);

create index idx_webhook_logs_source_created on webhook_logs(source, created_at desc);
