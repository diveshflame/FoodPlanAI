import { NextRequest, NextResponse } from "next/server";
import { generatePlan } from "@/lib/generatePlan";
import type { PlanRequest } from "@/lib/types";

export async function POST(req: NextRequest) {
  let body: Partial<PlanRequest>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { timeAvailable, dietary, budget } = body;
  if (!timeAvailable || !dietary || !budget) {
    return NextResponse.json(
      { error: "timeAvailable, dietary, and budget are all required" },
      { status: 400 }
    );
  }

  try {
    const plan = await generatePlan({ timeAvailable, dietary, budget });
    return NextResponse.json(plan);
  } catch (err) {
    console.error("generatePlan failed:", err);
    return NextResponse.json(
      { error: "Failed to generate plan. Please try again." },
      { status: 500 }
    );
  }
}
