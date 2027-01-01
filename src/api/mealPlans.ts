import { http } from './http'
import type {
  MealPlan,
  CreateMealPlanDto,
  UpdateMealPlanDto,
} from '../models/MealPlan'

export function getMealPlans(): Promise<MealPlan[]> {
  return http<MealPlan[]>('/meal-plans')
}

export function getMealPlanById(id: number): Promise<MealPlan> {
  return http<MealPlan>(`/meal-plans/${id}`)
}

export function createMealPlan(
  data: CreateMealPlanDto,
): Promise<MealPlan> {
  return http<MealPlan>('/meal-plans', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateMealPlan(
  id: number,
  data: UpdateMealPlanDto,
): Promise<MealPlan> {
  return http<MealPlan>(`/meal-plans/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export function deleteMealPlan(id: number): Promise<MealPlan> {
  return http<MealPlan>(`/meal-plans/${id}`, {
    method: 'DELETE',
  })
}