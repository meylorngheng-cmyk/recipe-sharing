
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Category } from '../models/Category'
import { useRecipeStore } from './recipeStore'

import {
  getAllCategories,
  addCategory,
  updateCategoryById,
  deleteCategoryById,
} from '../services/categoryService'

export const useCategoryStore = defineStore('category', () => {
  const recipeStore = useRecipeStore()

  // State
  const categories = ref<Category[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Get all category names
  const categoryNames = computed(() =>
    categories.value.map(category => category.name),
  )

  // Load categories
  async function fetchCategories() {
    loading.value = true
    error.value = null

    try {
      categories.value = await getAllCategories()
    } catch (err) {
      console.error('Failed to fetch categories:', err)
      error.value = 'Unable to load categories. Please try again.'
    } finally {
      loading.value = false
    }
  }

  // Add category
  async function createCategory(name: string) {
    const trimmedName = name.trim()

    if (!trimmedName) {
      throw new Error('Category name cannot be empty.')
    }

    const alreadyExists = categories.value.some(
      category => category.name.toLowerCase() === trimmedName.toLowerCase(),
    )

    if (alreadyExists) {
      throw new Error('This category already exists.')
    }

    const newCategory = await addCategory({ name: trimmedName })

    categories.value.push(newCategory)

    return newCategory
  }

  // Edit category
  async function editCategory(id: number, name: string) {
    const trimmedName = name.trim()

    if (!trimmedName) {
      throw new Error('Category name cannot be empty.')
    }

    const existingCategory = categories.value.find(
      category => category.id === id,
    )

    if (!existingCategory) {
      throw new Error('Category not found.')
    }

    const duplicate = categories.value.some(
      category =>
        category.id !== id &&
        category.name.toLowerCase() === trimmedName.toLowerCase(),
    )

    if (duplicate) {
      throw new Error('This category already exists.')
    }

    const oldName = existingCategory.name

    // Prevent renaming a category currently used by recipes.
    const isUsed = recipeStore.recipes.some(
      recipe => recipe.category.toLowerCase() === oldName.toLowerCase(),
    )

    if (isUsed) {
      throw new Error(
        'This category is currently used by recipes. Reassign those recipes before renaming it.',
      )
    }

    const updatedCategory = await updateCategoryById(id, {
      name: trimmedName,
    })

    const index = categories.value.findIndex(
      category => category.id === id,
    )

    if (index !== -1) {
      categories.value[index] = updatedCategory
    }

    return updatedCategory
  }

  // Delete category
  async function removeCategory(id: number) {
    const category = categories.value.find(
      item => item.id === id,
    )

    if (!category) {
      throw new Error('Category not found.')
    }

    const isUsed = recipeStore.recipes.some(
      recipe =>
        recipe.category.toLowerCase() === category.name.toLowerCase(),
    )

    if (isUsed) {
      throw new Error(
        'You cannot delete this category because recipes are using it.',
      )
    }

    await deleteCategoryById(id)

    categories.value = categories.value.filter(
      item => item.id !== id,
    )
  }

  return {
    categories,
    categoryNames,
    loading,
    error,
    fetchCategories,
    createCategory,
    editCategory,
    removeCategory,
  }
})
