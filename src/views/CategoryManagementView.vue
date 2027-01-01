
<script setup lang="ts">
import { ref, onMounted, computed, onUnmounted } from 'vue'
import { useCategoryStore } from '../stores/categoryStore'
import { useRecipeStore } from '../stores/recipeStore'
import { uploadCategoryImage } from '../api/categories'
import { RouterLink } from 'vue-router'
import '../assets/styles/category-management.css'

const categoryStore = useCategoryStore()
const recipeStore = useRecipeStore()

const API_BASE_URL = 'http://localhost:3001'

const newCategoryName = ref('')
const newCategoryFile = ref<File | null>(null)
const newCategoryPreview = ref('')

const editingId = ref<number | null>(null)
const editingName = ref('')
const editingFile = ref<File | null>(null)
const editingPreview = ref('')
const editingImage = ref('')

const errorMessage = ref('')
const successMessage = ref('')
const saving = ref(false)

const categoryImageUrl = (image?: string | null) => {
  if (!image) return ''
  return image.startsWith('http') ? image : `${API_BASE_URL}${image}`
}

const currentPreview = computed(() =>
  editingPreview.value || categoryImageUrl(editingImage.value),
)

onMounted(async () => {
  await Promise.all([
    categoryStore.fetchCategories(),
    recipeStore.fetchRecipes(),
  ])
})

onUnmounted(() => {
  clearPreview(newCategoryPreview.value)
  clearPreview(editingPreview.value)
})

function clearPreview(url: string) {
  if (url.startsWith('blob:')) {
    URL.revokeObjectURL(url)
  }
}

function handleNewImageChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) return

  if (!file.type.startsWith('image/')) {
    errorMessage.value = 'Please select a valid image.'
    input.value = ''
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    errorMessage.value = 'Image size must not exceed 5 MB.'
    input.value = ''
    return
  }

  clearPreview(newCategoryPreview.value)

  newCategoryFile.value = file
  newCategoryPreview.value = URL.createObjectURL(file)
  errorMessage.value = ''
}

function handleEditingImageChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) return

  if (!file.type.startsWith('image/')) {
    errorMessage.value = 'Please select a valid image.'
    input.value = ''
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    errorMessage.value = 'Image size must not exceed 5 MB.'
    input.value = ''
    return
  }

  clearPreview(editingPreview.value)

  editingFile.value = file
  editingPreview.value = URL.createObjectURL(file)
  errorMessage.value = ''
}

async function handleAddCategory() {
  errorMessage.value = ''
  successMessage.value = ''
  saving.value = true

  try {
    let imagePath: string | undefined

    if (newCategoryFile.value) {
      const result = await uploadCategoryImage(newCategoryFile.value)
      imagePath = result.image
    }

    await categoryStore.createCategory(
      newCategoryName.value,
      imagePath,
    )

    newCategoryName.value = ''
    newCategoryFile.value = null
    clearPreview(newCategoryPreview.value)
    newCategoryPreview.value = ''

    successMessage.value = 'Category added successfully!'
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to add category.'
  } finally {
    saving.value = false
  }
}

function startEdit(id: number, name: string, image?: string | null) {
  editingId.value = id
  editingName.value = name
  editingImage.value = image || ''
  editingFile.value = null
  editingPreview.value = ''

  errorMessage.value = ''
  successMessage.value = ''
}

function cancelEdit() {
  clearPreview(editingPreview.value)

  editingId.value = null
  editingName.value = ''
  editingImage.value = ''
  editingFile.value = null
  editingPreview.value = ''
}

async function handleEditCategory(id: number) {
  errorMessage.value = ''
  successMessage.value = ''
  saving.value = true

  try {
    let imagePath: string | undefined

    if (editingFile.value) {
      const result = await uploadCategoryImage(editingFile.value)
      imagePath = result.image
    }

    await categoryStore.editCategory(
      id,
      editingName.value,
      imagePath,
    )

    cancelEdit()
    successMessage.value = 'Category updated successfully!'
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to update category.'
  } finally {
    saving.value = false
  }
}

async function handleDeleteCategory(id: number, name: string) {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${name}"?`,
  )

  if (!confirmed) return

  errorMessage.value = ''
  successMessage.value = ''

  try {
    await categoryStore.removeCategory(id)
    successMessage.value = 'Category deleted successfully!'
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to delete category.'
  }
}
</script>

<template>
  <div class="category-management-page">
    <header class="category-header">
      <div class="category-admin-brand">
        <span class="category-admin-mark">T</span>
        <div>
          <span class="category-admin-eyebrow">TASTEIT • ADMINISTRATION</span>
          <h1>Category Management</h1>
          <p>Organize the categories for your published recipes.</p>
        </div>
      </div>
    </header>

    <main class="category-content">
      <div class="category-heading">
        <div>
          <span class="category-admin-label">ADMINISTRATION</span>
          <h2>Manage Categories</h2>
          <p>Create, update, and organize recipe categories.</p>
        </div>

        <RouterLink to="/admin" class="back-dashboard">
          Back to Dashboard
        </RouterLink>
      </div>

      <form class="add-category-form" @submit.prevent="handleAddCategory">
        <input
          v-model="newCategoryName"
          type="text"
          placeholder="Enter category name"
          required
        />

        <label class="category-image-label">
          Choose Image
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            @change="handleNewImageChange"
          />
        </label>

        <button type="submit" :disabled="saving || categoryStore.loading">
          {{ saving ? 'Saving...' : 'Add Category' }}
        </button>
      </form>

      <div v-if="newCategoryPreview" class="category-image-preview">
        <img :src="newCategoryPreview" alt="New category preview" />
      </div>

      <p v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </p>

      <p v-if="successMessage" class="success-message">
        {{ successMessage }}
      </p>

      <p v-if="categoryStore.loading" class="category-loading">
        Loading categories...
      </p>

      <div v-else-if="categoryStore.error" class="error-message">
        {{ categoryStore.error }}
      </div>

      <div
        v-else-if="categoryStore.categories.length === 0"
        class="empty-categories"
      >
        No categories available yet. Add your first category above.
      </div>

      <div v-else class="category-list">
        <article
          v-for="item in categoryStore.categories"
          :key="item.id"
          class="category-item"
        >
          <template v-if="editingId === item.id">
            <input
              v-model="editingName"
              class="category-edit-input"
              type="text"
              aria-label="Category name"
            />

            <label class="category-image-label">
              Replace Image
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                @change="handleEditingImageChange"
              />
            </label>

            <div v-if="currentPreview" class="category-image-preview">
              <img :src="currentPreview" alt="Category preview" />
            </div>

            <div class="category-actions">
              <button
                class="save-category-button"
                type="button"
                :disabled="saving"
                @click="handleEditCategory(item.id)"
              >
                {{ saving ? 'Saving...' : 'Save' }}
              </button>

              <button
                class="cancel-category-button"
                type="button"
                :disabled="saving"
                @click="cancelEdit"
              >
                Cancel
              </button>
            </div>
          </template>

          <template v-else>
            <div class="category-card-heading">
              <img
                v-if="item.image"
                :src="categoryImageUrl(item.image)"
                :alt="item.name"
                class="category-card-image"
              />

              <span v-else class="category-symbol">✦</span>
              <h3>{{ item.name }}</h3>
            </div>

            <div class="category-actions">
              <button
                class="edit-category-button"
                type="button"
                @click="startEdit(item.id, item.name, item.image)"
              >
                Edit
              </button>

              <button
                class="delete-category-button"
                type="button"
                @click="handleDeleteCategory(item.id, item.name)"
              >
                Delete
              </button>
            </div>
          </template>
        </article>
      </div>
    </main>
  </div>
</template>
