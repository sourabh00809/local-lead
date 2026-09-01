# LocalLead AI - Deployment Guide

## Prerequisites

- Node.js 18+ installed
- Supabase account (free tier works)
- Vercel account (free tier works)
- Groq API key (for Llama AI — free tier available)

## Step 1: Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note your **Project URL** and **Anon Key** from Settings > API
3. Go to SQL Editor and run the migration scripts:
   - First: `supabase/migrations/001_initial_schema.sql`
   - Then: `supabase/migrations/002_rls_policies.sql`
4. Enable Email Auth in Authentication > Providers

## Step 2: Configure Environment Variables

Create `.env.local` in your project root:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Groq (Llama AI)
NEXT_PUBLIC_GROQ_API_KEY=gsk_your-api-key
```

## Step 3: Deploy to Vercel

### Option A: GitHub Integration (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repository
3. Vercel auto-detects Next.js — keep default settings
4. Add environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `ANTHROPIC_API_KEY`
5. Click Deploy

### Option B: CLI Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Deploy to production
vercel --prod
```

## Step 4: Configure Supabase Auth Redirects

1. In Supabase Dashboard > Authentication > URL Configuration
2. Add your Vercel domain to **Redirect URLs**:
   - `https://your-app.vercel.app/auth/callback`
   - `http://localhost:3000/auth/callback` (for local dev)

## Step 5: Verify Deployment

1. Visit your Vercel URL
2. Click "Get Started Free" on the landing page
3. Enter your email and click "Send Magic Link"
4. Check your email and click the link
5. You should be redirected to the dashboard

## Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open http://localhost:3000
```

## Production Checklist

- [ ] Supabase RLS policies are enabled
- [ ] Auth redirect URLs are configured
- [ ] Environment variables are set in Vercel
- [ ] Groq API key is valid
- [ ] Test magic link login flow
- [ ] Test lead processing
- [ ] Test review reply generation

## Environment Variables Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | Yes |
| `NEXT_PUBLIC_GROQ_API_KEY` | Groq API key for Llama AI | Yes |

## Cost Estimates

| Service | Free Tier | Pro Tier |
|---------|-----------|----------|
| Vercel | 100GB bandwidth/mo | $20/mo |
| Supabase | 500MB database, 50K MAUs | $25/mo |
| Groq | 14,400 requests/day (free) | Pay-per-use |

**Total estimated cost for MVP**: $0-45/month for small businesses.
