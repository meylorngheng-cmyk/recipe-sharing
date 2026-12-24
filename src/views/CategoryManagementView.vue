<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useCategoryStore } from '../stores/categoryStore'
import { useRecipeStore } from '../stores/recipeStore'
import { RouterLink } from 'vue-router'
import '../assets/styles/category-management.css'

const categoryStore = useCategoryStore()
const recipeStore = useRecipeStore()

const newCategoryName = ref('')
const editingId = ref<number | null>(null)
const editingName = ref('')
const errorMessage = ref('')
const successMessage = ref('')

onMounted(async () => {
  await Promise.all([
    categoryStore.fetchCategories(),
    recipeStore.fetchRecipes(),
  ])
})

async function handleAddCategory() {
  errorMessage.value = ''
  successMessage.value = ''

  try {
    await categoryStore.createCategory(newCategoryName.value)
    newCategoryName.value = ''
    successMessage.value = 'Category added successfully!'
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to add category.'
  }
}

function startEdit(id: number, name: string) {
  editingId.value = id
  editingName.value = name
  errorMessage.value = ''
  successMessage.value = ''
}

function cancelEdit() {
  editingId.value = null
  editingName.value = ''
}

async function handleEditCategory(id: number) {
  errorMessage.value = ''
  successMessage.value = ''

  try {
    await categoryStore.editCategory(id, editingName.value)
    cancelEdit()
    successMessage.value = 'Category updated successfully!'
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to update category.'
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

        <button type="submit" :disabled="categoryStore.loading">
          Add Category
        </button>
      </form>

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

      <div v-else-if="categoryStore.categories.length === 0" class="empty-categories">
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

            <div class="category-actions">
              <button
                class="save-category-button"
                type="button"
                @click="handleEditCategory(item.id)"
              >
                Save
              </button>

              <button
                class="cancel-category-button"
                type="button"
                @click="cancelEdit"
              >
                Cancel
              </button>
            </div>
          </template>

          <template v-else>
            <div class="category-card-heading">
              <span class="category-symbol">✦</span>
              <h3>{{ item.name }}</h3>
            </div>

            <div class="category-actions">
              <button
                class="edit-category-button"
                type="button"
                @click="startEdit(item.id, item.name)"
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
