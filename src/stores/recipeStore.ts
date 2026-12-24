
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Recipe } from '../models/Recipe'
import { useAuthStore } from './authStore'

import {
  getAllRecipes,
  updateRecipeById,
  addRecipe as createRecipe,
  deleteRecipeById,
} from '../services/recipeService'

export const useRecipeStore = defineStore('recipe', () => {
  const authStore = useAuthStore()

  // State
  const recipes = ref<Recipe[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const searchKeyword = ref('')
  const selectedCategory = ref('All')

  // Getters
  const filteredRecipes = computed(() => {
    return recipes.value.filter(recipe => {
      const keyword = searchKeyword.value.toLowerCase().trim()

      const matchesSearch =
        recipe.title.toLowerCase().includes(keyword) ||
        recipe.description.toLowerCase().includes(keyword) ||
        recipe.category.toLowerCase().includes(keyword) ||
        recipe.ingredients.some(ingredient =>
          ingredient.toLowerCase().includes(keyword),
        )

      const matchesCategory =
        selectedCategory.value === 'All' ||
        recipe.category.toLowerCase() ===
          selectedCategory.value.toLowerCase()

      return matchesSearch && matchesCategory
    })
  })

  // Check whether the current user owns the recipe
  function ownsRecipe(id: number): boolean {
    const user = authStore.currentUser

    if (!user) return false

    const recipe = recipes.value.find(item => item.id === id)

    return (
      recipe?.authorEmail?.toLowerCase() ===
      user.email.toLowerCase()
    )
  }

  // Fetch recipes
  async function fetchRecipes() {
    loading.value = true
    error.value = null

    try {
      const [data] = await Promise.all([
        getAllRecipes(),
        new Promise(resolve => setTimeout(resolve, 600)),
      ])

      recipes.value = data
    } catch (err) {
      console.error('Failed to fetch recipes:', err)
      error.value = 'Unable to load recipes. Please try again.'
    } finally {
      loading.value = false
    }
  }

  // Create recipe
  async function addRecipe(recipe: Omit<Recipe, 'id'>) {
    const user = authStore.currentUser

    if (!user) {
      throw new Error('Please log in before creating a recipe.')
    }

    const newRecipeData = {
      ...recipe,
      author: user.name,
      authorEmail: user.email,
    }

    const newRecipe = await createRecipe(newRecipeData)

    recipes.value.unshift(newRecipe)

    return newRecipe
  }

  // Update own recipe
  async function updateRecipe(
    id: number,
    updatedData: Partial<Recipe>,
  ) {
    if (!ownsRecipe(id)) {
      throw new Error('You are not allowed to edit this recipe.')
    }

    // Do not allow ownership information to be changed
    const {
      author: _author,
      authorEmail: _authorEmail,
      id: _id,
      ...safeData
    } = updatedData

    const updatedRecipe = await updateRecipeById(id, safeData)

    const index = recipes.value.findIndex(
      recipe => recipe.id === id,
    )

    if (index !== -1) {
      recipes.value[index] = updatedRecipe
    }

    return updatedRecipe
  }

  // Admin update recipe
  async function adminUpdateRecipe(
    id: number,
    updatedData: Partial<Recipe>,
  ) {
    if (!authStore.isAdmin) {
      throw new Error('Only administrators can edit recipes.')
    }

    // Do not allow ownership information to be changed
    const {
      author: _author,
      authorEmail: _authorEmail,
      id: _id,
      ...safeData
    } = updatedData

    const updatedRecipe = await updateRecipeById(id, safeData)

    const index = recipes.value.findIndex(
      recipe => recipe.id === id,
    )

    if (index !== -1) {
      recipes.value[index] = updatedRecipe
    }

    return updatedRecipe
  }

  // Delete own recipe
  async function deleteRecipe(id: number) {
    if (!ownsRecipe(id)) {
      throw new Error('You are not allowed to delete this recipe.')
    }

    await deleteRecipeById(id)

    recipes.value = recipes.value.filter(
      recipe => recipe.id !== id,
    )
  }

  // Admin delete recipe
  async function adminDeleteRecipe(id: number) {
    if (!authStore.isAdmin) {
      throw new Error('Only administrators can delete recipes.')
    }

    await deleteRecipeById(id)

    recipes.value = recipes.value.filter(
      recipe => recipe.id !== id,
    )
  }

  return {
    recipes,
    loading,
    error,
    searchKeyword,
    selectedCategory,
    filteredRecipes,
    fetchRecipes,
    addRecipe,
    updateRecipe,
    adminUpdateRecipe,
    deleteRecipe,
    adminDeleteRecipe,
  }
})
