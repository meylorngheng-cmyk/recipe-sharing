
import type { Category } from '../models/Category'
import { http } from './http'

// Get all categories
export function getCategories(): Promise<Category[]> {
  return http<Category[]>('/categories')
}

// Get one category by ID
export function getCategoryById(id: number): Promise<Category> {
  return http<Category>(`/categories/${id}`)
}

// Create a category
export function createCategory(
  category: Omit<Category, 'id'>
): Promise<Category> {
  return http<Category>('/categories', {
    method: 'POST',
    body: JSON.stringify(category),
  })
}

// Update a category
export function updateCategory(
  id: number,
  category: Partial<Category>
): Promise<Category> {
  return http<Category>(`/categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(category),
  })
}

// Delete a category
export function deleteCategory(id: number): Promise<void> {
  return http<void>(`/categories/${id}`, {
    method: 'DELETE',
  })
}