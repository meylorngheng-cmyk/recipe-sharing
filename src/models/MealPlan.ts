import type { Recipe } from './Recipe'

export type MealType = 'BREAKFAST' | 'LUNCH' | 'DINNER'

export interface MealPlan {
  id: number
  userId: number
  recipeId: number
  date: string
  mealType: MealType
  recipe: Recipe
  createdAt?: string
  updatedAt?: string
}

export interface CreateMealPlanDto {
  recipeId: number
  date: string
  mealType: MealType
}

export interface UpdateMealPlanDto {
  date?: string
  mealType?: MealType
}