
import type { Recipe } from '../models/Recipe'
import {
  getRecipes,
  getRecipeById as fetchRecipeById,
  updateRecipe as patchRecipe,
  createRecipe as postRecipe,
  deleteRecipe as removeRecipe,
} from '../api/recipes'

// Get all recipes
export async function getAllRecipes(): Promise<Recipe[]> {
  return await getRecipes()
}

// Get one recipe by ID
export async function getRecipeById(
  id: number,
): Promise<Recipe | undefined> {
  try {
    return await fetchRecipeById(id)
  } catch (error) {
    if (error instanceof Error && error.message.includes('404')) {
      return undefined
    }

    throw error
  }
}

// Get recipes by category
export async function getRecipesByCategory(
  category: string,
): Promise<Recipe[]> {
  const recipes = await getAllRecipes()

  return recipes.filter(
    recipe => recipe.category.toLowerCase() === category.toLowerCase(),
  )
}

// Search recipes
export async function searchRecipes(
  keyword: string,
): Promise<Recipe[]> {
  const recipes = await getAllRecipes()
  const search = keyword.toLowerCase().trim()

  return recipes.filter(recipe =>
    recipe.title.toLowerCase().includes(search) ||
    recipe.description.toLowerCase().includes(search) ||
    recipe.category.toLowerCase().includes(search) ||
    recipe.ingredients.some(ingredient =>
      ingredient.toLowerCase().includes(search),
    ),
  )
}

// Update an existing recipe
export async function updateRecipeById(
  id: number,
  recipe: Partial<Recipe>,
): Promise<Recipe> {
  return await patchRecipe(id, recipe)
}

// Create a new recipe
export async function addRecipe(
  recipe: Omit<Recipe, 'id'>,
): Promise<Recipe> {
  return await postRecipe(recipe)
}

// Delete an existing recipe
export async function deleteRecipeById(id: number): Promise<void> {
  await removeRecipe(id)
}
