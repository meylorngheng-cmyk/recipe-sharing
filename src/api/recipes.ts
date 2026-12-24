
import type { Recipe } from '../models/Recipe'
import { http } from './http'

export function getRecipes(): Promise<Recipe[]> {
  return http<Recipe[]>('/recipes')
}

export function getRecipeById(id: number): Promise<Recipe> {
  return http<Recipe>(`/recipes/${id}`)
}
export function updateRecipe(
  id: number,
  recipe: Partial<Recipe>
): Promise<Recipe> {
  return http<Recipe>(`/recipes/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(recipe),
  })
}

export function createRecipe(
  recipe: Omit<Recipe, 'id'>
): Promise<Recipe> {
  return http<Recipe>('/recipes', {
    method: 'POST',
    body: JSON.stringify(recipe),
  })
}
export function deleteRecipe(id: number): Promise<Recipe> {
  return http<Recipe>(`/recipes/${id}`, {
    method: 'DELETE',
  })
}