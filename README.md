# FoodPlanAI — Cooking To-Do List

A minimal AI-powered meal planner. Give it your available time, dietary preference, and budget, and it generates a one-day meal plan, a matching grocery list with cost estimates, ingredient substitutions, and a budget feasibility check — in a single LLM call.

**Live app:** https://cooking-todo-list-neon.vercel.app

## How it works

1. Fill in the form: time available to cook, dietary preference, and budget.
2. The client posts to `/api/plan`, a server-side Next.js API route.
3. The route calls the Gemini API with a JSON schema (`responseSchema`), guaranteeing a well-formed structured response covering all four outputs in one round trip:
   - Breakfast / lunch / dinner plan
   - Grocery list derived from that plan, with per-item cost estimates
   - Ingredient substitutions (cost- or diet-driven)
   - Budget feasibility check (estimated total vs. stated budget)
4. The results render below the form. No database, no auth — everything is in-memory for the current session.

## Stack

- **Next.js (App Router)** + **TypeScript** + **Tailwind CSS**
- **Gemini API** (`gemini-3.5-flash`), called server-side only — the API key never reaches the client
- Deployed on **Vercel**

## Project structure

```
app/
  page.tsx          # form + results UI (client component)
  api/plan/route.ts # POST handler — validates input, calls generatePlan
  layout.tsx
lib/
  generatePlan.ts   # Gemini API call + response schema
  types.ts          # shared request/response types
```

## Running locally

```bash
npm install
```

Create `.env.local` with your Gemini API key:

```
GEMINI_API_KEY=your-key-here
```

Then:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploying

The app is deployed on Vercel. `GEMINI_API_KEY` must be set in the Vercel project's Environment Variables (Production and Preview) — it is **not** read from `.env.local` in deployed builds. After adding or changing it, redeploy for the change to take effect.
