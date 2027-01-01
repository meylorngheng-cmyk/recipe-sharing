
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Collection } from '../models/Collection'
import {
  getCollections,
  getCollectionById,
  createCollection as postCollection,
  updateCollection as patchCollection,
  deleteCollection as removeCollection,
  addRecipeToCollection as postRecipeToCollection,
  removeRecipeFromCollection as deleteRecipeFromCollection,
} from '../api/collections'

export const useCollectionStore = defineStore('collection', () => {
  const allCollections = ref<Collection[]>([])
  const loading = ref(false)
  const error = ref('')

  // Collections returned by the backend belong to the logged-in user
  const collections = computed(() => allCollections.value)

  // Fetch all collections
  async function fetchCollections() {
    loading.value = true
    error.value = ''

    try {
      allCollections.value = await getCollections()
    } catch (err) {
      error.value =
        err instanceof Error
          ? err.message
          : 'Failed to load collections.'
      throw err
    } finally {
      loading.value = false
    }
  }

  // Fetch one collection
  async function fetchCollectionById(id: number) {
    const collection = await getCollectionById(id)

    const index = allCollections.value.findIndex(
      item => item.id === id,
    )

    if (index === -1) {
      allCollections.value.push(collection)
    } else {
      allCollections.value[index] = collection
    }

    return collection
  }

  // Check whether collection belongs to current user's list
  function ownsCollection(id: number): boolean {
    return allCollections.value.some(
      collection => collection.id === id,
    )
  }

  // Create collection
  async function createCollection(
    name: string,
    description: string,
  ) {
    if (!name.trim()) {
      throw new Error('Collection name is required.')
    }

    const collection = await postCollection(
      name.trim(),
      description.trim(),
    )

    allCollections.value.unshift(collection)

    return collection
  }

  // Update collection
  async function updateCollection(
    id: number,
    name: string,
    description: string,
  ) {
    if (!ownsCollection(id)) {
      throw new Error('Collection not found.')
    }

    if (!name.trim()) {
      throw new Error('Collection name is required.')
    }

    const updated = await patchCollection(
      id,
      name.trim(),
      description.trim(),
    )

    const index = allCollections.value.findIndex(
      item => item.id === id,
    )

    if (index !== -1) {
      allCollections.value[index] = {
        ...allCollections.value[index],
        ...updated,
      }
    }

    return updated
  }

  // Delete collection
  async function deleteCollection(id: number) {
    if (!ownsCollection(id)) {
      throw new Error('Collection not found.')
    }

    await removeCollection(id)

    allCollections.value = allCollections.value.filter(
      collection => collection.id !== id,
    )
  }

  // Add recipe to collection
  async function addRecipeToCollection(
    collectionId: number,
    recipeId: number,
  ) {
    if (!ownsCollection(collectionId)) {
      throw new Error('Collection not found.')
    }

    await postRecipeToCollection(collectionId, recipeId)

    await fetchCollectionById(collectionId)
  }

  // Remove recipe from collection
  async function removeRecipeFromCollection(
    collectionId: number,
    recipeId: number,
  ) {
    if (!ownsCollection(collectionId)) {
      throw new Error('Collection not found.')
    }

    await deleteRecipeFromCollection(collectionId, recipeId)

    await fetchCollectionById(collectionId)
  }

  const collectionCount = computed(
    () => collections.value.length,
  )

  return {
    collections,
    collectionCount,
    allCollections,
    loading,
    error,
    fetchCollections,
    fetchCollectionById,
    createCollection,
    updateCollection,
    deleteCollection,
    addRecipeToCollection,
    removeRecipeFromCollection,
    ownsCollection,
  }
})
