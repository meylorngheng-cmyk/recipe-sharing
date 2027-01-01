
import { http } from './http'

// Data format returned by NestJS
export interface BackendRecipe {
  id: number
  title: string
  description: string
  image: string | null
  category: {
    id: number
    name: string
  }
  ingredients: string[]
  instructions: string
  preparationTime: number
  cookingTime: number
  user: {
    id: number
    name: string
    email: string
  }
}

// Data sent when creating a recipe
export interface CreateRecipePayload {
  title: string
  description: string
  image?: string
  categoryId: number
  ingredients: string[]
  instructions: string[]
  preparationTime: number
  cookingTime: number
}

export interface BackendCategory {
  id: number
  name: string
}

// Get recipe categories
export function getRecipeCategories(): Promise<BackendCategory[]> {
  return http<BackendCategory[]>('/recipes/categories')
}

// Get all recipes
export function getRecipes(): Promise<BackendRecipe[]> {
  return http<BackendRecipe[]>('/recipes')
}

// Get one recipe
export function getRecipeById(id: number): Promise<BackendRecipe> {
  return http<BackendRecipe>(`/recipes/${id}`)
}

// Create a recipe (login required)
export function createRecipe(
  recipe: CreateRecipePayload,
  token: string,
): Promise<BackendRecipe> {
  return http<BackendRecipe>('/recipes', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(recipe),
  })
}

// Update recipe
// Update recipe (login required)
export function updateRecipe(
  id: number,
  recipe: Partial<CreateRecipePayload>,
  token: string,
): Promise<BackendRecipe> {
  return http<BackendRecipe>(`/recipes/${id}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(recipe),
  })
}

// Delete recipe
export function deleteRecipe(
  id: number,
  token: string,
): Promise<void> {
  return http<void>(`/recipes/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}