import type { PlanRequest, PlanResponse } from "./types";

const MODEL = "gemini-3.5-flash";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const PLAN_SCHEMA = {
  type: "OBJECT",
  properties: {
    mealPlan: {
      type: "OBJECT",
      properties: {
        breakfast: { type: "STRING" },
        lunch: { type: "STRING" },
        dinner: { type: "STRING" },
      },
      required: ["breakfast", "lunch", "dinner"],
    },
    groceryList: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          item: { type: "STRING" },
          quantity: { type: "STRING" },
          estCost: { type: "NUMBER" },
        },
        required: ["item", "quantity", "estCost"],
      },
    },
    substitutions: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          original: { type: "STRING" },
          substitute: { type: "STRING" },
          reason: { type: "STRING" },
        },
        required: ["original", "substitute", "reason"],
      },
    },
    budgetCheck: {
      type: "OBJECT",
      properties: {
        estimatedTotalCost: { type: "NUMBER" },
        statedBudget: { type: "NUMBER" },
        feasible: { type: "BOOLEAN" },
        notes: { type: "STRING" },
      },
      required: ["estimatedTotalCost", "statedBudget", "feasible", "notes"],
    },
  },
  required: ["mealPlan", "groceryList", "substitutions", "budgetCheck"],
};

export async function generatePlan(input: PlanRequest): Promise<PlanResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }

  const res = await fetch(`${API_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Plan one day of meals (breakfast, lunch, dinner) for someone with:
- Time available to cook: ${input.timeAvailable}
- Dietary preference: ${input.dietary}
- Budget: $${input.budget}

For each meal, give a short recipe name and 1-2 sentence description that fits the time constraint.
Then derive a grocery list from that exact meal plan, with realistic per-item cost estimates in USD.
Then suggest ingredient substitutions that could lower cost or fit the dietary preference better.
Finally, sum the grocery list cost and check it against the stated budget, noting whether it's feasible.`,
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: PLAN_SCHEMA,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("No text response from model");
  }

  return JSON.parse(text) as PlanResponse;
}
