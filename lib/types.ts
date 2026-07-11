export interface PlanRequest {
  timeAvailable: string;
  dietary: string;
  budget: string;
}

export interface MealPlan {
  breakfast: string;
  lunch: string;
  dinner: string;
}

export interface GroceryItem {
  item: string;
  quantity: string;
  estCost: number;
}

export interface Substitution {
  original: string;
  substitute: string;
  reason: string;
}

export interface BudgetCheck {
  estimatedTotalCost: number;
  statedBudget: number;
  feasible: boolean;
  notes: string;
}

export interface PlanResponse {
  mealPlan: MealPlan;
  groceryList: GroceryItem[];
  substitutions: Substitution[];
  budgetCheck: BudgetCheck;
}
