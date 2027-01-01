
import type { Recipe } from '../models/Recipe'

import {
  getRecipes,
  getRecipeById as fetchRecipeById,
  getRecipeCategories,
  updateRecipe as patchRecipe,
  createRecipe as postRecipe,
  deleteRecipe as removeRecipe,
  type BackendRecipe,
  type CreateRecipePayload,
} from '../api/recipes'

import { getRecipeImage } from '../data/images'

// Convert backend data into frontend Recipe format
function mapBackendRecipe(data: BackendRecipe): Recipe {
  const imageFiles: Record<string, string> = {
    'Korean Chili Tofu Salad': 'tofu-salad.jpg',
    'Grilled Chicken': 'Grilled chichken.jpg',
    Pancakes: 'pancakes.jpg',
  }

  const imageFilename = imageFiles[data.title] ?? ''

  return {
    id: data.id,
    title: data.title,
    description: data.description,
    image: data.image || (
      imageFilename ? getRecipeImage(imageFilename) : ''
    ),
    category: data.category.name,
    ingredients: data.ingredients,
    instructions: data.instructions
      .split('\n')
      .filter(instruction => instruction.trim() !== ''),
    preparationTime: data.preparationTime,
    cookingTime: data.cookingTime,
    author: data.user.name,
    authorEmail: data.user.email,
  }
}

// Get all recipes
export async function getAllRecipes(): Promise<Recipe[]> {
  const data = await getRecipes()
  return data.map(mapBackendRecipe)
}

// Get one recipe by ID
export async function getRecipeById(
  id: number,
): Promise<Recipe | undefined> {
  try {
    const data = await fetchRecipeById(id)
    return mapBackendRecipe(data)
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

// Create recipe
export async function addRecipe(
  recipe: CreateRecipePayload,
  token: string,
): Promise<Recipe> {
  const data = await postRecipe(recipe, token)
  return mapBackendRecipe(data)
}

// Update recipe
export async function updateRecipeById(
  id: number,
  recipe: Partial<Recipe>,
  token: string,
): Promise<Recipe> {
  const categories = await getRecipeCategories()

  const category = recipe.category
    ? categories.find(
        item =>
          item.name.toLowerCase() === recipe.category!.toLowerCase(),
      )
    : undefined

  if (recipe.category && !category) {
    throw new Error('Selected recipe category was not found.')
  }

  const payload: Partial<CreateRecipePayload> = {
    ...(recipe.title !== undefined && {
      title: recipe.title,
    }),
    ...(recipe.description !== undefined && {
      description: recipe.description,
    }),
    ...(category && {
      categoryId: category.id,
    }),
    ...(recipe.ingredients !== undefined && {
      ingredients: recipe.ingredients,
    }),
    ...(recipe.instructions !== undefined && {
      instructions: recipe.instructions,
    }),
    ...(recipe.preparationTime !== undefined && {
      preparationTime: recipe.preparationTime,
    }),
    ...(recipe.cookingTime !== undefined && {
      cookingTime: recipe.cookingTime,
    }),
    ...(recipe.image !== undefined && {
      image: recipe.image,
    }),
  }

  const data = await patchRecipe(id, payload, token)

  return mapBackendRecipe(data)
}

// Delete recipe
export async function deleteRecipeById(
  id: number,
  token: string,
): Promise<void> {
  await removeRecipe(id, token)
}
