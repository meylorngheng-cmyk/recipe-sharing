
import type { Category } from '../models/Category'
import { http } from './http'

const API_BASE_URL = 'http://localhost:3001'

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

// Upload category image
export async function uploadCategoryImage(
  file: File
): Promise<{ image: string }> {
  const token = localStorage.getItem('tasteit_access_token')

  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(
    `${API_BASE_URL}/categories/upload-image`,
    {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    }
  )

  if (!response.ok) {
    let message = `Image upload failed: ${response.status}`

    try {
      const errorData = await response.json()
      message = errorData.message || message
    } catch {
      // Keep the default error message.
    }

    throw new Error(
      Array.isArray(message) ? message.join(', ') : message
    )
  }

  return response.json() as Promise<{ image: string }>
}
