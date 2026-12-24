
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Collection } from '../models/Collection'
import { useAuthStore } from './authStore'

function loadCollections(): Collection[] {
  try {
    const saved = localStorage.getItem('tasteit_collections')
    return saved ? (JSON.parse(saved) as Collection[]) : []
  } catch {
    return []
  }
}

export const useCollectionStore = defineStore('collection', () => {
  const authStore = useAuthStore()

  // Load all collections from localStorage
  const allCollections = ref<Collection[]>(loadCollections())

  // Show only collections belonging to the logged-in account
  const collections = computed(() => {
    const user = authStore.currentUser

    if (!user) return []

    return allCollections.value.filter(
      collection =>
        collection.ownerEmail?.toLowerCase() === user.email.toLowerCase(),
    )
  })

  function saveToStorage() {
    localStorage.setItem(
      'tasteit_collections',
      JSON.stringify(allCollections.value),
    )
  }

  // Check collection ownership
  function ownsCollection(id: number): boolean {
    const user = authStore.currentUser

    if (!user) return false

    return allCollections.value.some(
      collection =>
        collection.id === id &&
        collection.ownerEmail?.toLowerCase() === user.email.toLowerCase(),
    )
  }

  // Create collection
  function createCollection(name: string, description: string) {
    const user = authStore.currentUser
    const trimmedName = name.trim()

    if (!user || !trimmedName) return

    const newCollection: Collection = {
      id: Date.now(),
      name: trimmedName,
      description: description.trim(),
      recipeIds: [],
      createdAt: new Date().toISOString(),
      ownerEmail: user.email,
    }

    allCollections.value.push(newCollection)
    saveToStorage()
  }

  // Delete collection
  function deleteCollection(id: number) {
    if (!ownsCollection(id)) return

    allCollections.value = allCollections.value.filter(
      collection => collection.id !== id,
    )

    saveToStorage()
  }

  // Add recipe to collection
  function addRecipeToCollection(collectionId: number, recipeId: number) {
    if (!ownsCollection(collectionId)) return

    const collection = allCollections.value.find(
      item => item.id === collectionId,
    )

    if (!collection || collection.recipeIds.includes(recipeId)) return

    collection.recipeIds.push(recipeId)
    saveToStorage()
  }

  // Remove recipe from collection
  function removeRecipeFromCollection(
    collectionId: number,
    recipeId: number,
  ) {
    if (!ownsCollection(collectionId)) return

    const collection = allCollections.value.find(
      item => item.id === collectionId,
    )

    if (!collection) return

    collection.recipeIds = collection.recipeIds.filter(
      id => id !== recipeId,
    )

    saveToStorage()
  }

  // Update collection
  function updateCollection(
    id: number,
    name: string,
    description: string,
  ) {
    if (!ownsCollection(id) || !name.trim()) return

    const collection = allCollections.value.find(
      item => item.id === id,
    )

    if (!collection) return

    collection.name = name.trim()
    collection.description = description.trim()

    saveToStorage()
  }

  const collectionCount = computed(() => collections.value.length)

  return {
    collections,
    collectionCount,
    createCollection,
    updateCollection,
    deleteCollection,
    addRecipeToCollection,
    removeRecipeFromCollection,
  }
})
