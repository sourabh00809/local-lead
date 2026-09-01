export type WorkerStatus = "available" | "busy" | "offline";
export type PayoutStatus = "pending" | "processing" | "completed" | "failed";
export type RequestStatus = "open" | "assigned" | "in_progress" | "completed" | "cancelled";
export type ApplicationStatus = "pending" | "accepted" | "rejected" | "withdrawn";

export interface CustomerProfile {
  id: string;
  user_id: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  default_lat: number | null;
  default_lng: number | null;
  default_address: string | null;
  is_business: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkerProfile {
  id: string;
  user_id: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  bio: string | null;
  aadhaar_verified: boolean;
  pan_verified: boolean;
  background_check_cleared: boolean;
  current_lat: number | null;
  current_lng: number | null;
  service_radius_miles: number;
  home_address: string | null;
  home_lat: number | null;
  home_lng: number | null;
  vehicle_type: string | null;
  status: WorkerStatus;
  is_verified: boolean;
  avg_rating: number;
  total_reviews: number;
  completion_rate: number;
  total_jobs_completed: number;
  hourly_rate: number;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkerSkill {
  id: string;
  worker_id: string;
  skill_name: string;
  is_verified: boolean;
  years_experience: number;
  created_at: string;
}

export interface WorkerAvailability {
  id: string;
  worker_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_active: boolean;
  created_at: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ServiceRequest {
  id: string;
  customer_id: string;
  category_id: string | null;
  title: string;
  description: string;
  location_text: string | null;
  lat: number | null;
  lng: number | null;
  preferred_date: string | null;
  preferred_time: string | null;
  is_flexible_timing: boolean;
  estimated_duration_minutes: number | null;
  budget_min: number | null;
  budget_max: number | null;
  is_budget_negotiable: boolean;
  final_price: number | null;
  platform_fee_percent: number;
  status: RequestStatus;
  assigned_worker_id: string | null;
  assigned_at: string | null;
  completed_at: string | null;
  customer_rating: number | null;
  customer_review: string | null;
  created_at: string;
  updated_at: string;
}

export interface JobApplication {
  id: string;
  request_id: string;
  worker_id: string;
  bid_amount: number | null;
  cover_letter: string | null;
  status: ApplicationStatus;
  customer_read: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkerEarning {
  id: string;
  worker_id: string;
  request_id: string;
  amount: number;
  platform_fee: number;
  worker_payout: number;
  bonus_amount: number;
  bonus_reason: string | null;
  payout_status: PayoutStatus;
  payout_method: string | null;
  payout_reference: string | null;
  paid_at: string | null;
  created_at: string;
}

export interface Review {
  id: string;
  worker_id: string;
  request_id: string;
  customer_name: string | null;
  review_text: string | null;
  rating: number;
  reviewer_type: "customer" | "worker";
  created_at: string;
}

export interface NearbyWorker extends WorkerProfile {
  distance_miles: number;
  skill_match: boolean;
}
