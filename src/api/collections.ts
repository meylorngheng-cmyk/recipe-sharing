
import type { Collection } from '../models/Collection'
import { http } from './http'

// Get all collections
export function getCollections(): Promise<Collection[]> {
  return http<Collection[]>('/collections')
}

// Get one collection
export function getCollectionById(
  id: number,
): Promise<Collection> {
  return http<Collection>(`/collections/${id}`)
}

// Create collection
export function createCollection(
  name: string,
  description: string,
): Promise<Collection> {
  return http<Collection>('/collections', {
    method: 'POST',
    body: JSON.stringify({
      name,
      description,
    }),
  })
}

// Update collection
export function updateCollection(
  id: number,
  name: string,
  description: string,
): Promise<Collection> {
  return http<Collection>(`/collections/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({
      name,
      description,
    }),
  })
}

// Delete collection
export function deleteCollection(
  id: number,
): Promise<void> {
  return http<void>(`/collections/${id}`, {
    method: 'DELETE',
  })
}

// Add recipe to collection
export function addRecipeToCollection(
  collectionId: number,
  recipeId: number,
) {
  return http(`/collections/${collectionId}/recipes/${recipeId}`, {
    method: 'POST',
  })
}

// Remove recipe from collection
export function removeRecipeFromCollection(
  collectionId: number,
  recipeId: number,
) {
  return http(
    `/collections/${collectionId}/recipes/${recipeId}`,
    {
      method: 'DELETE',
    },
  )
}
