const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_BASE_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";

// ponytail: only the matching prompt kept; old receptionist/review prompts removed
export const JOB_MATCHING_PROMPT = `You are an AI matching engine for a hyperlocal service marketplace. Your job is to rank and score available workers for a given service request.

## Input Data
- Job: title, description, category, required skills, budget range, location
- Workers list: each with skills, rating, completion rate, distance, hourly rate, total jobs completed

## Scoring Criteria (0-100 total)
1. Skills Match (0-40): Exact match with required skills = full points, partial = half, none = 0
2. Proximity (0-25): Within 1mi = 25, 3mi = 20, 5mi = 15, 10mi = 8, beyond = 0
3. Rating (0-15): 4.5+ = 15, 4.0+ = 12, 3.5+ = 8, 3.0+ = 4, below = 0
4. Completion Rate (0-10): 95%+ = 10, 85%+ = 7, 75%+ = 4, below = 1
5. Pricing Fit (0-10): Rate within budget = 10, slightly over = 5, far over = 0

## Output Format
Return ONLY valid JSON with no markdown fences:
{
  "matches": [
    {
      "worker_id": "uuid",
      "score": 0-100,
      "skill_score": 0-40,
      "proximity_score": 0-25,
      "rating_score": 0-15,
      "completion_score": 0-10,
      "pricing_score": 0-10,
      "reasoning": "Brief explanation why this worker fits"
    }
  ],
  "best_match_worker_id": "uuid or null",
  "confidence": 0.0-1.0,
  "alternatives_count": 0
}

## Rules
- Return workers sorted by score descending
- Only include workers with score > 20 (below that, skip)
- If no workers score above 20, return empty matches with confidence 0
- Be critical — a bad match should score low, not average`;

export interface WorkerMatchInput {
  title: string;
  description: string;
  required_skills?: string[];
  budget_min?: number;
  budget_max?: number;
  lat?: number;
  lng?: number;
}

export interface AvailableWorkerForMatch {
  worker_id: string;
  full_name: string;
  skills: string[];
  avg_rating: number;
  completion_rate: number;
  hourly_rate: number;
  distance_miles: number;
  total_jobs_completed: number;
}

export interface MatchResult {
  worker_id: string;
  score: number;
  skill_score: number;
  proximity_score: number;
  rating_score: number;
  completion_score: number;
  pricing_score: number;
  reasoning: string;
}

export interface JobMatchingResult {
  matches: MatchResult[];
  best_match_worker_id: string | null;
  confidence: number;
  alternatives_count: number;
}

export async function matchWorkersToJob(
  job: WorkerMatchInput,
  workers: AvailableWorkerForMatch[]
): Promise<JobMatchingResult> {
  const prompt = `${JOB_MATCHING_PROMPT}

## Job Details
- Title: ${job.title}
- Description: ${job.description}
- Required Skills: ${job.required_skills?.join(", ") || "None specified"}
- Budget Range: ${job.budget_min ? `$${job.budget_min}` : "N/A"} - ${job.budget_max ? `$${job.budget_max}` : "N/A"}
- Location: ${job.lat ? `${job.lat}, ${job.lng}` : "Not specified"}

## Available Workers
${workers.map((w) => `- Worker ${w.worker_id}: ${w.full_name}, skills=[${w.skills.join(", ")}], rating=${w.avg_rating}, completion=${w.completion_rate}%, rate=$${w.hourly_rate}/hr, distance=${w.distance_miles}mi, jobs=${w.total_jobs_completed}`).join("\n")}`;

  const fallback: JobMatchingResult = { matches: [], best_match_worker_id: null, confidence: 0, alternatives_count: 0 };

  try {
    const responseText = await callGroq(prompt, [
      { role: "user", content: "Score and rank these workers for this job." },
    ]);
    const parsed = parseJSON<JobMatchingResult>(responseText, fallback);
    parsed.matches.sort((a, b) => b.score - a.score);
    return parsed;
  } catch (error) {
    console.error("[AI] matchWorkersToJob error:", error);
    return fallback;
  }
}

async function callGroq(systemPrompt: string, messages: Array<{ role: string; content: string }>): Promise<string> {
  if (!GROQ_API_KEY) throw new Error("GROQ_API_KEY is not set");

  const response = await fetch(GROQ_BASE_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${GROQ_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, messages: [{ role: "system", content: systemPrompt }, ...messages], temperature: 0.7, max_tokens: 1024 }),
  });

  if (!response.ok) throw new Error(`Groq API error: ${response.status}`);
  const data = await response.json();
  return data.choices?.[0]?.message?.content ?? "";
}

function parseJSON<T>(text: string, fallback: T): T {
  try {
    return JSON.parse(text.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/i, "").trim()) as T;
  } catch {
    return fallback;
  }
}
