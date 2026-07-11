"use client";

import { useState } from "react";
import type { PlanResponse } from "@/lib/types";

export default function Home() {
  const [timeAvailable, setTimeAvailable] = useState("30 minutes");
  const [dietary, setDietary] = useState("No restrictions");
  const [budget, setBudget] = useState("25");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<PlanResponse | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setPlan(null);

    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timeAvailable, dietary, budget }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Something went wrong");
      }
      setPlan(data as PlanResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-full bg-stone-50 text-stone-900">
      <main className="mx-auto max-w-2xl px-6 py-14">
        <header className="mb-10">
          <h1 className="text-3xl font-semibold tracking-tight">
            Cooking To-Do List
          </h1>
          <p className="mt-2 text-stone-600">
            Tell it your time, diet, and budget — get a day of meals, a
            grocery list, swaps, and a cost check.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm"
        >
          <div className="grid gap-5 sm:grid-cols-3">
            <label className="block">
              <span className="text-sm font-medium text-stone-700">
                Time available
              </span>
              <input
                type="text"
                value={timeAvailable}
                onChange={(e) => setTimeAvailable(e.target.value)}
                placeholder="e.g. 30 minutes"
                required
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm focus:border-stone-500 focus:outline-none focus:ring-1 focus:ring-stone-500"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-stone-700">
                Dietary preference
              </span>
              <input
                type="text"
                value={dietary}
                onChange={(e) => setDietary(e.target.value)}
                placeholder="e.g. vegetarian"
                required
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm focus:border-stone-500 focus:outline-none focus:ring-1 focus:ring-stone-500"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-stone-700">
                Budget (USD)
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                required
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm focus:border-stone-500 focus:outline-none focus:ring-1 focus:ring-stone-500"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-md bg-stone-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Planning your day..." : "Generate plan"}
          </button>
        </form>

        {error && (
          <div className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {plan && (
          <div className="mt-10 space-y-8">
            <section>
              <h2 className="text-lg font-semibold">Today&apos;s meals</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {(["breakfast", "lunch", "dinner"] as const).map((meal) => (
                  <div
                    key={meal}
                    className="rounded-lg border border-stone-200 bg-white p-4"
                  >
                    <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
                      {meal}
                    </p>
                    <p className="mt-1 text-sm text-stone-800">
                      {plan.mealPlan[meal]}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-lg font-semibold">Grocery list</h2>
              <div className="mt-3 overflow-hidden rounded-lg border border-stone-200 bg-white">
                <table className="w-full text-sm">
                  <thead className="bg-stone-100 text-left text-xs uppercase tracking-wide text-stone-500">
                    <tr>
                      <th className="px-4 py-2 font-medium">Item</th>
                      <th className="px-4 py-2 font-medium">Quantity</th>
                      <th className="px-4 py-2 font-medium text-right">
                        Est. cost
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {plan.groceryList.map((g, i) => (
                      <tr
                        key={i}
                        className="border-t border-stone-100 last:border-b-0"
                      >
                        <td className="px-4 py-2">{g.item}</td>
                        <td className="px-4 py-2 text-stone-600">
                          {g.quantity}
                        </td>
                        <td className="px-4 py-2 text-right">
                          ${g.estCost.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h2 className="text-lg font-semibold">Substitutions</h2>
              <ul className="mt-3 space-y-2">
                {plan.substitutions.map((s, i) => (
                  <li
                    key={i}
                    className="rounded-lg border border-stone-200 bg-white p-4 text-sm"
                  >
                    <span className="font-medium">{s.original}</span>
                    <span className="text-stone-500"> → </span>
                    <span className="font-medium">{s.substitute}</span>
                    <p className="mt-1 text-stone-600">{s.reason}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold">Budget check</h2>
              <div
                className={`mt-3 rounded-lg border p-4 text-sm ${
                  plan.budgetCheck.feasible
                    ? "border-green-200 bg-green-50"
                    : "border-amber-200 bg-amber-50"
                }`}
              >
                <p className="font-medium">
                  Estimated total: ${plan.budgetCheck.estimatedTotalCost.toFixed(2)}{" "}
                  &middot; Budget: ${plan.budgetCheck.statedBudget.toFixed(2)}{" "}
                  &middot;{" "}
                  {plan.budgetCheck.feasible
                    ? "Within budget"
                    : "Over budget"}
                </p>
                <p className="mt-1 text-stone-600">{plan.budgetCheck.notes}</p>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
