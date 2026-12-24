<script setup lang="ts">
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { useRecipeStore } from '../stores/recipeStore'
import type { Recipe } from '../models/Recipe'
import { resolveRecipeImage } from '../data/images'
import '../assets/styles/add-recipe.css'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const recipeStore = useRecipeStore()

const recipeId = Number(route.params.id)

const loading = ref(true)
const saving = ref(false)
const recipeNotFound = ref(false)

let recipeOwnerEmail: string | undefined

const title = ref('')
const description = ref('')
const category = ref('Breakfast')
const preparationTime = ref(10)
const cookingTime = ref(20)
const ingredients = ref('')
const instructions = ref('')

const selectedImage = ref<File | null>(null)
const imagePreview = ref('')
const originalImage = ref('')
let temporaryImageUrl = ''

const errors = reactive({
  title: '',
  description: '',
  preparationTime: '',
  cookingTime: '',
  ingredients: '',
  instructions: '',
  general: '',
})

// Load recipe and check ownership
onMounted(async () => {
  try {
    if (!authStore.currentUser) {
      await router.replace('/login')
      return
    }

    const recipe =
      recipeStore.recipes.find(item => item.id === recipeId) ??
      await import('../services/recipeService')
        .then(module => module.getRecipeById(recipeId))

    if (!recipe) {
      recipeNotFound.value = true
      return
    }

    if (recipe.authorEmail !== authStore.currentUser.email) {
      await router.replace(`/recipes/${recipeId}`)
      return
    }

    recipeOwnerEmail = recipe.authorEmail

    title.value = recipe.title
    description.value = recipe.description
    category.value = recipe.category
    preparationTime.value = recipe.preparationTime
    cookingTime.value = recipe.cookingTime
    ingredients.value = recipe.ingredients.join('\n')
    instructions.value = recipe.instructions.join('\n')

    // Keep the current image unless the user selects a replacement.
    originalImage.value = recipe.image
    imagePreview.value = resolveRecipeImage(recipe.image)
  } catch (error) {
    console.error('Failed to load recipe:', error)
    errors.general = 'Unable to load this recipe. Please try again.'
  } finally {
    loading.value = false
  }
})

function handleImageChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) return

  if (!file.type.startsWith('image/')) {
    errors.general = 'Please select an image file.'
    input.value = ''
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    errors.general = 'Image size must be less than 5 MB.'
    input.value = ''
    return
  }

  if (temporaryImageUrl) {
    URL.revokeObjectURL(temporaryImageUrl)
  }

  selectedImage.value = file
  temporaryImageUrl = URL.createObjectURL(file)
  imagePreview.value = temporaryImageUrl
  errors.general = ''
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

    reader.onerror = () => reject(new Error('Unable to read image.'))
    reader.readAsDataURL(file)
  })
}

// Validate form
function validateForm(): boolean {
  Object.keys(errors).forEach(key => {
    errors[key as keyof typeof errors] = ''
  })

  if (!title.value.trim()) {
    errors.title = 'Recipe title is required.'
  }

  if (!description.value.trim()) {
    errors.description = 'Description is required.'
  }

  if (!Number.isFinite(preparationTime.value) || preparationTime.value < 0) {
    errors.preparationTime = 'Enter a valid preparation time.'
  }

  if (!Number.isFinite(cookingTime.value) || cookingTime.value < 0) {
    errors.cookingTime = 'Enter a valid cooking time.'
  }

  if (!ingredients.value.trim()) {
    errors.ingredients = 'Enter at least one ingredient.'
  }

  if (!instructions.value.trim()) {
    errors.instructions = 'Enter the instructions.'
  }

  return !Object.values(errors).some(message => message !== '')
}

// Update recipe
async function handleUpdateRecipe() {
  if (!validateForm()) return

  if (!authStore.currentUser) {
    await router.push('/login')
    return
  }

  if (authStore.currentUser.email !== recipeOwnerEmail) {
    errors.general = 'You are not allowed to edit this recipe.'
    return
  }

  saving.value = true

  try {
    const updatedData: Partial<Recipe> = {
      title: title.value.trim(),
      description: description.value.trim(),
      category: category.value,
      preparationTime: preparationTime.value,
      cookingTime: cookingTime.value,
      ingredients: ingredients.value
        .split('\n')
        .map(item => item.trim())
        .filter(Boolean),
      instructions: instructions.value
        .split('\n')
        .map(item => item.trim())
        .filter(Boolean),
    }

    // Only replace the saved image if the user selected a new one.
    if (selectedImage.value) {
      updatedData.image = await convertImageToBase64(selectedImage.value)
    }

    await recipeStore.updateRecipe(recipeId, updatedData)
    await router.push(`/recipes/${recipeId}`)
  } catch (error) {
    console.error('Failed to update recipe:', error)
    errors.general = 'Unable to update recipe. Please try again.'
  } finally {
    saving.value = false
  }
}

onBeforeUnmount(() => {
  if (temporaryImageUrl) {
    URL.revokeObjectURL(temporaryImageUrl)
  }
})
</script>

<template>
  <main class="add-recipe-page">
    <div v-if="loading">
      <p>Loading recipe...</p>
    </div>

    <div v-else-if="recipeNotFound">
      <h1>Recipe Not Found</h1>
      <RouterLink to="/">Back to Recipes</RouterLink>
    </div>

    <template v-else-if="recipeOwnerEmail">
      <h1>Edit Your Recipe</h1>
      <p>Update your recipe information below.</p>

      <form class="recipe-form" @submit.prevent="handleUpdateRecipe">
        <label>
          Recipe Title
          <input
            v-model="title"
            type="text"
            placeholder="Enter recipe title"
          />
          <p v-if="errors.title" class="error-message">
            {{ errors.title }}
          </p>
        </label>

        <label>
          Description
          <textarea
            v-model="description"
            placeholder="Describe your recipe"
          />
          <p v-if="errors.description" class="error-message">
            {{ errors.description }}
          </p>
        </label>

        <!-- Recipe Image Upload -->
        <div class="recipe-image-field">
          <span class="recipe-image-label">Recipe Picture</span>

          <label for="edit-recipe-image" class="image-upload-box">
            <template v-if="!imagePreview">
              <div class="upload-icon">📷</div>
              <h3>Upload your food picture</h3>
              <p>Click here to choose an image from your device</p>
              <span class="upload-hint">PNG, JPG or WEBP · Maximum 5 MB</span>
            </template>

            <template v-else>
              <div class="upload-success">
                <span>{{ selectedImage ? '✓ New picture selected' : 'Current recipe picture' }}</span>
                <span class="change-image-text">Click to change picture</span>
              </div>
            </template>

            <input
              id="edit-recipe-image"
              class="hidden-image-input"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              @change="handleImageChange"
            />
          </label>

          <div v-if="imagePreview" class="image-preview">
            <img :src="imagePreview" alt="Recipe image preview" />
          </div>
        </div>

        <label>
          Category
          <select v-model="category">
            <option>Breakfast</option>
            <option>Lunch</option>
            <option>Dinner</option>
            <option>Dessert</option>
            <option>Snack</option>
          </select>
        </label>

        <div class="time-fields">
          <label>
            Preparation Time (minutes)
            <input
              v-model.number="preparationTime"
              type="number"
              min="0"
            />
            <p v-if="errors.preparationTime" class="error-message">
              {{ errors.preparationTime }}
            </p>
          </label>

          <label>
            Cooking Time (minutes)
            <input
              v-model.number="cookingTime"
              type="number"
              min="0"
            />
            <p v-if="errors.cookingTime" class="error-message">
              {{ errors.cookingTime }}
            </p>
          </label>
        </div>

        <label>
          Ingredients
          <textarea
            v-model="ingredients"
            placeholder="Write one ingredient per line"
          />
          <p v-if="errors.ingredients" class="error-message">
            {{ errors.ingredients }}
          </p>
        </label>

        <label>
          Instructions
          <textarea
            v-model="instructions"
            placeholder="Write one step per line"
          />
          <p v-if="errors.instructions" class="error-message">
            {{ errors.instructions }}
          </p>
        </label>

        <p v-if="errors.general" class="error-message" role="alert">
          {{ errors.general }}
        </p>

        <button
          type="submit"
          class="submit-recipe-button"
          :disabled="saving"
        >
          {{ saving ? 'Saving...' : 'Save Changes' }}
        </button>

        <RouterLink :to="`/recipes/${recipeId}`">
          Cancel
        </RouterLink>
      </form>
    </template>
  </main>
</template>
