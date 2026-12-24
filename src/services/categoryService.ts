
import type { Category } from '../models/Category'

import {
  getCategories,
  getCategoryById as fetchCategoryById,
  createCategory as postCategory,
  updateCategory as patchCategory,
  deleteCategory as removeCategory,
} from '../api/categories'

// Get all categories
export async function getAllCategories(): Promise<Category[]> {
  return await getCategories()
}

// Get one category by ID
export async function getCategoryById(
  id: number
): Promise<Category | undefined> {
  try {
    return await fetchCategoryById(id)
  } catch (error) {
    if (error instanceof Error && error.message.includes('404')) {
      return undefined
    }

    throw error
  }
}

// Create a category
export async function addCategory(
  category: Omit<Category, 'id'>
): Promise<Category> {
  return await postCategory(category)
}

// Update a category
export async function updateCategoryById(
  id: number,
  category: Partial<Category>
): Promise<Category> {
  return await patchCategory(id, category)
}

// Delete a category
export async function deleteCategoryById(id: number): Promise<void> {
  await removeCategory(id)
}