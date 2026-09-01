-- LocalLead Gig Marketplace - Schema Migration
-- Customer ↔ Worker service marketplace

-- ============================================================
-- CUSTOMER PROFILES (lightweight — like Swiggy/Zomato user)
-- ============================================================
create table customer_profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users not null unique,
  full_name text not null,
  phone text,
  avatar_url text,
  default_lat numeric(10,7),
  default_lng numeric(10,7),
  default_address text,
  is_business boolean default false,
  created_at timestamp default now(),
  updated_at timestamp default now()
);

alter table customer_profiles enable row level security;

create policy "Customers manage own profile"
  on customer_profiles for all
  using (auth.uid() = user_id);

create index idx_customer_profiles_user_id on customer_profiles(user_id);

-- ============================================================
-- WORKER PROFILES (detailed — gig worker identity)
-- ============================================================
create type worker_status as enum ('available', 'busy', 'offline');
create type payout_status as enum ('pending', 'processing', 'completed', 'failed');

create table worker_profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users not null unique,
  full_name text not null,
  phone text,
  avatar_url text,
  bio text,
  -- Documents (placeholder — store URLs, real verification in v2)
  aadhaar_verified boolean default false,
  pan_verified boolean default false,
  background_check_cleared boolean default false,
  -- Location
  current_lat numeric(10,7),
  current_lng numeric(10,7),
  service_radius_miles int default 15,
  home_address text,
  home_lat numeric(10,7),
  home_lng numeric(10,7),
  vehicle_type text, -- 'bike' | 'car' | 'truck' | 'none'
  -- Status
  status worker_status default 'offline',
  is_verified boolean default false,
  -- Ratings (denormalized)
  avg_rating numeric(3,2) default 0,
  total_reviews int default 0,
  completion_rate numeric(5,2) default 100.00,
  total_jobs_completed int default 0,
  -- Pricing
  hourly_rate numeric(10,2) default 0,
  -- Onboarding
  onboarding_completed boolean default false,
  created_at timestamp default now(),
  updated_at timestamp default now()
);

alter table worker_profiles enable row level security;

create policy "Workers manage own profile"
  on worker_profiles for all
  using (auth.uid() = user_id);

create policy "Anyone can read worker profiles"
  on worker_profiles for select
  using (true);

create index idx_worker_profiles_user_id on worker_profiles(user_id);
create index idx_worker_profiles_status on worker_profiles(status);
create index idx_worker_profiles_location on worker_profiles(current_lat, current_lng);
create index idx_worker_profiles_rating on worker_profiles(avg_rating desc);
create index idx_worker_profiles_verified on worker_profiles(is_verified);

-- ============================================================
-- WORKER SKILLS
-- ============================================================
create table worker_skills (
  id uuid primary key default uuid_generate_v4(),
  worker_id uuid references worker_profiles on delete cascade not null,
  skill_name text not null,
  is_verified boolean default false,
  years_experience int default 0,
  created_at timestamp default now(),
  unique(worker_id, skill_name)
);

alter table worker_skills enable row level security;

create policy "Workers manage own skills"
  on worker_skills for all
  using (
    worker_id in (
      select id from worker_profiles where user_id = auth.uid()
    )
  );

create policy "Anyone can read worker skills"
  on worker_skills for select
  using (true);

create index idx_worker_skills_worker on worker_skills(worker_id);
create index idx_worker_skills_name on worker_skills(skill_name);

-- ============================================================
-- WORKER AVAILABILITY (recurring weekly schedule)
-- ============================================================
create table worker_availability (
  id uuid primary key default uuid_generate_v4(),
  worker_id uuid references worker_profiles on delete cascade not null,
  day_of_week int check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  is_active boolean default true,
  created_at timestamp default now(),
  unique(worker_id, day_of_week, start_time)
);

alter table worker_availability enable row level security;

create policy "Workers manage own availability"
  on worker_availability for all
  using (
    worker_id in (
      select id from worker_profiles where user_id = auth.uid()
    )
  );

create policy "Anyone can read worker availability"
  on worker_availability for select
  using (true);

create index idx_worker_availability_worker on worker_availability(worker_id);

-- ============================================================
-- SERVICE CATEGORIES (platform-defined, seeded by admin)
-- ============================================================
create table service_categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  slug text not null unique,
  description text,
  icon text,
  is_active boolean default true,
  created_at timestamp default now()
);

alter table service_categories enable row level security;

create policy "Everyone can read service categories"
  on service_categories for select
  using (true);

-- Seed default categories
insert into service_categories (name, slug, description, icon) values
  ('Plumbing', 'plumbing', 'Pipe repairs, faucet installation, water heater services', 'Wrench'),
  ('Electrical', 'electrical', 'Wiring, switch/outlet repair, panel upgrades', 'Zap'),
  ('Cleaning', 'cleaning', 'Home/office deep cleaning, move-in/out cleaning', 'Sparkles'),
  ('Handyman', 'handyman', 'Furniture assembly, minor repairs, mounting', 'Hammer'),
  ('HVAC', 'hvac', 'AC/Heating repair, maintenance, installation', 'Thermometer'),
  ('Painting', 'painting', 'Interior/exterior painting, touch-ups, texture work', 'Paintbrush'),
  ('Moving', 'moving', 'Local moving, loading/unloading, furniture transport', 'Truck'),
  ('Landscaping', 'landscaping', 'Lawn mowing, garden maintenance, tree trimming', 'TreePine'),
  ('Pest Control', 'pest-control', 'Insect/rodent removal, fumigation, prevention', 'Bug'),
  ('Delivery', 'delivery', 'Package delivery, food delivery, courier services', 'Package');

-- ============================================================
-- SERVICE REQUESTS (customer posts these)
-- ============================================================
create type request_status as enum ('open', 'assigned', 'in_progress', 'completed', 'cancelled');

create table service_requests (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid references customer_profiles not null,
  category_id uuid references service_categories,
  title text not null,
  description text not null,
  -- Location
  location_text text,
  lat numeric(10,7),
  lng numeric(10,7),
  -- Timing
  preferred_date date,
  preferred_time time,
  is_flexible_timing boolean default true,
  estimated_duration_minutes int,
  -- Pricing
  budget_min numeric(10,2),
  budget_max numeric(10,2),
  is_budget_negotiable boolean default false,
  final_price numeric(10,2),
  platform_fee_percent numeric(5,2) default 10.00,
  -- Status & assignment
  status request_status default 'open',
  assigned_worker_id uuid references worker_profiles,
  assigned_at timestamp,
  completed_at timestamp,
  -- Review
  customer_rating int check (customer_rating between 1 and 5),
  customer_review text,
  created_at timestamp default now(),
  updated_at timestamp default now()
);

alter table service_requests enable row level security;

create policy "Customers manage own requests"
  on service_requests for all
  using (
    customer_id in (
      select id from customer_profiles where user_id = auth.uid()
    )
  );

create policy "Workers can view open requests"
  on service_requests for select
  using (
    status = 'open'
    or assigned_worker_id in (
      select wp.id from worker_profiles wp where wp.user_id = auth.uid()
    )
  );

create index idx_requests_customer on service_requests(customer_id, created_at desc);
create index idx_requests_status on service_requests(status);
create index idx_requests_category on service_requests(category_id);
create index idx_requests_location on service_requests(lat, lng);
create index idx_requests_worker on service_requests(assigned_worker_id);

-- ============================================================
-- JOB APPLICATIONS (worker applies to requests)
-- ============================================================
create type application_status as enum ('pending', 'accepted', 'rejected', 'withdrawn');

create table job_applications (
  id uuid primary key default uuid_generate_v4(),
  request_id uuid references service_requests on delete cascade not null,
  worker_id uuid references worker_profiles not null,
  bid_amount numeric(10,2),
  cover_letter text,
  status application_status default 'pending',
  customer_read boolean default false,
  created_at timestamp default now(),
  updated_at timestamp default now(),
  unique(request_id, worker_id)
);

alter table job_applications enable row level security;

create policy "Workers manage own applications"
  on job_applications for all
  using (
    worker_id in (
      select id from worker_profiles where user_id = auth.uid()
    )
  );

create policy "Customers see applications on their requests"
  on job_applications for select
  using (
    request_id in (
      select id from service_requests where customer_id in (
        select id from customer_profiles where user_id = auth.uid()
      )
    )
  );

create index idx_applications_request on job_applications(request_id);
create index idx_applications_worker on job_applications(worker_id);
create index idx_applications_status on job_applications(status);

-- ============================================================
-- WORKER EARNINGS
-- ============================================================
create table worker_earnings (
  id uuid primary key default uuid_generate_v4(),
  worker_id uuid references worker_profiles not null,
  request_id uuid references service_requests not null,
  amount numeric(10,2) not null,
  platform_fee numeric(10,2) default 0,
  worker_payout numeric(10,2) not null,
  bonus_amount numeric(10,2) default 0,
  bonus_reason text,
  payout_status payout_status default 'pending',
  payout_method text,
  payout_reference text,
  paid_at timestamp,
  created_at timestamp default now()
);

alter table worker_earnings enable row level security;

create policy "Workers see own earnings"
  on worker_earnings for all
  using (
    worker_id in (
      select id from worker_profiles where user_id = auth.uid()
    )
  );

create policy "Customers see earnings on their requests"
  on worker_earnings for select
  using (
    request_id in (
      select id from service_requests where customer_id in (
        select id from customer_profiles where user_id = auth.uid()
      )
    )
  );

create index idx_earnings_worker on worker_earnings(worker_id, created_at desc);
create index idx_earnings_payout on worker_earnings(payout_status);

-- ============================================================
-- INCENTIVES CONFIGURATION
-- ============================================================
create table incentives (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  type text not null check (type in ('distance_bonus', 'peak_hour', 'completion_bonus', 'rating_bonus', 'referral', 'first_job')),
  config jsonb not null default '{}',
  is_active boolean default true,
  starts_at timestamp,
  ends_at timestamp,
  created_at timestamp default now()
);

alter table incentives enable row level security;

create policy "Workers see active incentives"
  on incentives for select
  using (is_active = true);

-- ============================================================
-- EXTEND EXISTING REVIEWS TABLE
-- ============================================================
-- Add worker reviews (customer reviews a worker after job)
alter table reviews add column if not exists worker_id uuid references worker_profiles;
alter table reviews add column if not exists request_id uuid references service_requests;
alter table reviews add column if not exists reviewer_type text check (reviewer_type in ('customer', 'worker'));
alter table reviews add column if not exists rating_communication int check (rating_communication between 1 and 5);
alter table reviews add column if not exists rating_quality int check (rating_quality between 1 and 5);

create index if not exists idx_reviews_worker on reviews(worker_id);
create index if not exists idx_reviews_request on reviews(request_id);

-- ============================================================
-- HAVERSINE FUNCTION: Nearby Workers
-- ============================================================
create or replace function nearby_workers(
  p_lat numeric,
  p_lng numeric,
  p_radius_miles int default 15,
  p_skill text default null,
  p_limit int default 20
)
returns table (
  worker_id uuid,
  full_name text,
  avatar_url text,
  avg_rating numeric,
  total_jobs_completed int,
  completion_rate numeric,
  hourly_rate numeric,
  distance_miles numeric,
  skill_match boolean
) language sql stable as $$
  select
    wp.id,
    wp.full_name,
    wp.avatar_url,
    wp.avg_rating,
    wp.total_jobs_completed,
    wp.completion_rate,
    wp.hourly_rate,
    (3958.8 * acos(
      cos(radians(p_lat)) * cos(radians(wp.current_lat)) *
      cos(radians(wp.current_lng) - radians(p_lng)) +
      sin(radians(p_lat)) * sin(radians(wp.current_lat))
    ))::numeric(10,2) as distance_miles,
    case when p_skill is not null then
      exists (select 1 from worker_skills ws where ws.worker_id = wp.id and ws.skill_name = p_skill)
    else false end as skill_match
  from worker_profiles wp
  where wp.status = 'available'
    and wp.is_verified = true
    and wp.current_lat is not null
    and wp.current_lng is not null
    and (3958.8 * acos(
      cos(radians(p_lat)) * cos(radians(wp.current_lat)) *
      cos(radians(wp.current_lng) - radians(p_lng)) +
      sin(radians(p_lat)) * sin(radians(wp.current_lat))
    )) <= p_radius_miles
  order by
    case when p_skill is not null and exists (
      select 1 from worker_skills ws where ws.worker_id = wp.id and ws.skill_name = p_skill
    ) then 0 else 1 end,
    distance_miles asc,
    wp.avg_rating desc
  limit p_limit;
$$;

-- ============================================================
-- TRIGGER: update updated_at timestamps
-- ============================================================
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_customer_profiles_updated_at
  before update on customer_profiles
  for each row execute function update_updated_at_column();

create trigger set_worker_profiles_updated_at
  before update on worker_profiles
  for each row execute function update_updated_at_column();

create trigger set_service_requests_updated_at
  before update on service_requests
  for each row execute function update_updated_at_column();

create trigger set_job_applications_updated_at
  before update on job_applications
  for each row execute function update_updated_at_column();
