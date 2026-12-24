
<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import { useRecipeStore } from '../stores/recipeStore'
import { useCategoryStore } from '../stores/categoryStore'
import type { Recipe } from '../models/Recipe'
import { resolveRecipeImage } from '../data/images'
import '../assets/styles/recipe-management.css'

const recipeStore = useRecipeStore()
const categoryStore = useCategoryStore()

const searchQuery = ref('')
const errorMessage = ref('')
const successMessage = ref('')

const isEditing = ref(false)
const isSaving = ref(false)

const selectedImage = ref<File | null>(null)
const imagePreview = ref('')
const imageInput = ref<HTMLInputElement | null>(null)
const originalImage = ref('')

const editForm = ref({
  id: 0,
  title: '',
  description: '',
  category: '',
  ingredients: '',
  instructions: '',
  preparationTime: 0,
  cookingTime: 0,
})

const filteredRecipes = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase()

  return recipeStore.recipes.filter(recipe =>
    recipe.title.toLowerCase().includes(keyword) ||
    recipe.author.toLowerCase().includes(keyword) ||
    recipe.category.toLowerCase().includes(keyword)
  )
})

onMounted(async () => {
  await Promise.all([
    recipeStore.fetchRecipes(),
    categoryStore.fetchCategories(),
  ])
})

onBeforeUnmount(() => {
  clearImagePreview()
})

function clearImagePreview() {
  if (imagePreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(imagePreview.value)
  }

  imagePreview.value = ''
}

function handleEditRecipe(recipe: Recipe) {
  errorMessage.value = ''
  successMessage.value = ''

  clearImagePreview()
  selectedImage.value = null

  originalImage.value = resolveRecipeImage(recipe.image)
  imagePreview.value = originalImage.value

  editForm.value = {
    id: recipe.id,
    title: recipe.title,
    description: recipe.description,
    category: recipe.category,
    ingredients: recipe.ingredients.join('\n'),
    instructions: recipe.instructions.join('\n'),
    preparationTime: recipe.preparationTime,
    cookingTime: recipe.cookingTime,
  }

  isEditing.value = true
}

function handleImageChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) return

  errorMessage.value = ''

  if (!file.type.startsWith('image/')) {
    errorMessage.value = 'Please select a valid image file.'
    input.value = ''
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    errorMessage.value = 'Image size must be less than 5 MB.'
    input.value = ''
    return
  }

  clearImagePreview()

  selectedImage.value = file
  imagePreview.value = URL.createObjectURL(file)
}

function convertImageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Unable to read image.'))
      }
    }

    reader.onerror = () => {
      reject(new Error('Unable to read image.'))
    }

    reader.readAsDataURL(file)
  })
}

function cancelEdit() {
  isEditing.value = false
  selectedImage.value = null
  clearImagePreview()

  if (imageInput.value) {
    imageInput.value.value = ''
  }

  errorMessage.value = ''
}

async function handleSaveRecipe() {
  errorMessage.value = ''
  successMessage.value = ''

  if (
    !editForm.value.title.trim() ||
    !editForm.value.description.trim() ||
    !editForm.value.category.trim()
  ) {
    errorMessage.value = 'Please complete all required fields.'
    return
  }

  const ingredients = editForm.value.ingredients
    .split('\n')
    .map(item => item.trim())
    .filter(Boolean)

  const instructions = editForm.value.instructions
    .split('\n')
    .map(item => item.trim())
    .filter(Boolean)

  if (ingredients.length === 0 || instructions.length === 0) {
    errorMessage.value =
      'Please provide at least one ingredient and instruction.'
    return
  }

  if (
    !Number.isFinite(editForm.value.preparationTime) ||
    !Number.isFinite(editForm.value.cookingTime) ||
    editForm.value.preparationTime < 0 ||
    editForm.value.cookingTime < 0
  ) {
    errorMessage.value =
      'Cooking times must be valid non-negative numbers.'
    return
  }

  const originalRecipe = recipeStore.recipes.find(
    recipe => recipe.id === editForm.value.id,
  )

  if (!originalRecipe) {
    errorMessage.value = 'Recipe not found.'
    return
  }

  isSaving.value = true

  try {
    const image = selectedImage.value
      ? await convertImageToBase64(selectedImage.value)
      : originalRecipe.image

    const updatedData: Partial<Recipe> = {
      title: editForm.value.title.trim(),
      description: editForm.value.description.trim(),
      category: editForm.value.category.trim(),
      ingredients,
      instructions,
      preparationTime: editForm.value.preparationTime,
      cookingTime: editForm.value.cookingTime,
      image,
    }

    await recipeStore.adminUpdateRecipe(
      editForm.value.id,
      updatedData,
    )

    successMessage.value = 'Recipe updated successfully!'
    isEditing.value = false
    selectedImage.value = null
    clearImagePreview()
  } catch (error) {
    errorMessage.value =
      error instanceof Error
        ? error.message
        : 'Unable to update recipe.'
  } finally {
    isSaving.value = false
  }
}

async function handleDeleteRecipe(id: number, title: string) {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${title}"?`,
  )

  if (!confirmed) return

  errorMessage.value = ''
  successMessage.value = ''

  try {
    await recipeStore.adminDeleteRecipe(id)
    successMessage.value = 'Recipe deleted successfully!'
  } catch (error) {
    errorMessage.value =
      error instanceof Error
        ? error.message
        : 'Unable to delete recipe.'
  }
}

</script>

<template>
  <div class="recipe-management-page">
    <header class="recipe-admin-header">
      <div class="recipe-admin-brand">
        <span class="recipe-admin-mark">T</span>
        <div>
          <span class="recipe-admin-eyebrow">TASTEIT • ADMINISTRATION</span>
          <h1>Recipe Management</h1>
          <p>Manage your platform's published recipes.</p>
        </div>
      </div>
    </header>

    <main class="recipe-management-content">
      <div class="management-heading">
        <div>
          <span class="admin-label">ADMINISTRATION</span>
          <h2>Manage Recipes</h2>
          <p>View and manage all published recipes.</p>
        </div>

        <RouterLink to="/admin" class="back-dashboard">
          Back to Dashboard
        </RouterLink>
      </div>

      <div class="recipe-management-summary">
        <div>
          <span>Total Recipes</span>
          <strong>{{ recipeStore.recipes.length }}</strong>
        </div>
      </div>

      <input
        v-model="searchQuery"
        class="recipe-search-input"
        type="text"
        placeholder="Search by recipe title, author, or category..."
      />

      <p v-if="errorMessage" class="management-error">
        {{ errorMessage }}
      </p>

      <p v-if="successMessage" class="management-success">
        {{ successMessage }}
      </p>

      <!-- Edit Recipe Form -->
      <section v-if="isEditing" class="recipe-edit-form">
        <h2>Edit Recipe</h2>
        <p>Update the information and picture for this recipe.</p>

        <form @submit.prevent="handleSaveRecipe">
          <label for="edit-title">Recipe Title</label>
          <input
            id="edit-title"
            v-model="editForm.title"
            type="text"
            required
          />

          <label for="edit-description">Description</label>
          <textarea
            id="edit-description"
            v-model="editForm.description"
            rows="3"
            required
          ></textarea>

          <label for="edit-category">Category</label>

            <select
            id="edit-category"
            v-model="editForm.category"
            :disabled="categoryStore.loading"
            required
            >
            <option value="" disabled>Select a category</option>

            <option
                v-for="category in categoryStore.categories"
                :key="category.id"
                :value="category.name"
            >
                {{ category.name }}
            </option>
            </select>

            <p v-if="categoryStore.error" class="management-error">
            {{ categoryStore.error }}
            </p>

          <!-- Recipe Image -->
          <div class="admin-image-field">
            <label>Recipe Picture</label>

            <div v-if="imagePreview" class="admin-image-preview">
              <img :src="imagePreview" alt="Recipe image preview" />
            </div>

            <label for="admin-recipe-image" class="admin-image-upload">
              <span>📷</span>
              <strong>Choose a new picture</strong>
              <small>PNG, JPG or WEBP · Maximum 5 MB</small>
            </label>

            <input
              id="admin-recipe-image"
              ref="imageInput"
              class="hidden-admin-image-input"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              @change="handleImageChange"
            />

            <p class="edit-image-note">
              Leave the current picture unchanged if you don't select a new one.
            </p>
          </div>

          <label for="edit-ingredients">
            Ingredients (one per line)
          </label>
          <textarea
            id="edit-ingredients"
            v-model="editForm.ingredients"
            rows="5"
            required
          ></textarea>

          <label for="edit-instructions">
            Instructions (one step per line)
          </label>
          <textarea
            id="edit-instructions"
            v-model="editForm.instructions"
            rows="5"
            required
          ></textarea>

          <label for="edit-preparation-time">
            Preparation Time (minutes)
          </label>
          <input
            id="edit-preparation-time"
            v-model.number="editForm.preparationTime"
            type="number"
            min="0"
            required
          />

          <label for="edit-cooking-time">
            Cooking Time (minutes)
          </label>
          <input
            id="edit-cooking-time"
            v-model.number="editForm.cookingTime"
            type="number"
            min="0"
            required
          />

          <div class="edit-form-actions">
            <button
              type="submit"
              :disabled="isSaving"
              class="save-recipe-button"
            >
              {{ isSaving ? 'Saving...' : 'Save Changes' }}
            </button>

            <button
              type="button"
              class="cancel-edit-button"
              :disabled="isSaving"
              @click="cancelEdit"
            >
              Cancel
            </button>
          </div>
        </form>
      </section>

      <p v-if="recipeStore.loading">
        Loading recipes...
      </p>

      <p v-else-if="recipeStore.error" class="management-error">
        {{ recipeStore.error }}
      </p>

      <div v-else-if="filteredRecipes.length === 0" class="empty-recipes">
        No recipes found.
      </div>

      <div v-else class="managed-recipe-list">
        <article
          v-for="recipe in filteredRecipes"
          :key="recipe.id"
          class="managed-recipe-card"
        >
          <img
            :src="resolveRecipeImage(recipe.image)"
            :alt="recipe.title"
            class="managed-recipe-image"
          />

          <div class="managed-recipe-info">
            <span class="recipe-category">
              {{ recipe.category }}
            </span>

            <h3>{{ recipe.title }}</h3>

            <p>{{ recipe.description }}</p>

            <small>By {{ recipe.author }}</small>
          </div>

          <div class="managed-recipe-actions">
            <RouterLink
              :to="`/recipes/${recipe.id}`"
              class="view-recipe-button"
            >
              View
            </RouterLink>

            <button
              class="edit-recipe-button"
              @click="handleEditRecipe(recipe)"
            >
              Edit
            </button>

            <button
              class="delete-recipe-button"
              @click="handleDeleteRecipe(recipe.id, recipe.title)"
            >
              Delete
            </button>
          </div>
        </article>
      </div>
    </main>
  </div>
</template>
