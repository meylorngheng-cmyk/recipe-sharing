
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { useCollectionStore } from '../stores/collectionStore'
import { resolveRecipeImage } from '../data/images'
import '../assets/styles/collections.css'

const authStore = useAuthStore()
const collectionStore = useCollectionStore()
const router = useRouter()

const showForm = ref(false)
const collectionName = ref('')
const collectionDescription = ref('')

const selectedCollectionId = ref<number | null>(null)

const showEditModal = ref(false)
const editingCollectionId = ref<number | null>(null)
const editCollectionName = ref('')
const editCollectionDescription = ref('')
const editErrorMessage = ref('')

const successMessage = ref('')
const pageError = ref('')

onMounted(async () => {
  if (!authStore.isAuthenticated) return

  try {
    await collectionStore.fetchCollections()
  } catch (error) {
    console.error('Failed to load collections page:', error)
    pageError.value = 'Unable to load your collections.'
  }
})

function requireLogin(): boolean {
  if (!authStore.currentUser) {
    router.push('/login')
    return false
  }

  return true
}

const selectedCollection = computed(() =>
  collectionStore.collections.find(
    collection => collection.id === selectedCollectionId.value,
  ),
)

// The collection detail endpoint returns the saved recipe objects.
const savedRecipes = computed(() => {
  return selectedCollection.value?.recipes?.map(item => item.recipe) ?? []
})

// Open collection and fetch its recipe details
async function openCollection(id: number) {
  try {
    await collectionStore.fetchCollectionById(id)
    selectedCollectionId.value = id
    pageError.value = ''
  } catch (error) {
    console.error('Failed to open collection:', error)
    pageError.value = 'Unable to open this collection.'
  }
}

// Create collection
async function createCollection() {
  if (!requireLogin()) return

  const trimmedName = collectionName.value.trim()

  if (!trimmedName) return

  try {
    await collectionStore.createCollection(
      trimmedName,
      collectionDescription.value,
    )

    collectionName.value = ''
    collectionDescription.value = ''
    showForm.value = false
    successMessage.value = 'Collection created successfully!'
    pageError.value = ''
  } catch (error) {
    console.error('Failed to create collection:', error)
    pageError.value =
      error instanceof Error
        ? error.message
        : 'Unable to create collection.'
  }
}

// Remove recipe
async function removeRecipe(recipeId: number) {
  if (!requireLogin()) return
  if (selectedCollectionId.value === null) return

  try {
    await collectionStore.removeRecipeFromCollection(
      selectedCollectionId.value,
      recipeId,
    )

    successMessage.value = 'Recipe removed from collection.'
  } catch (error) {
    console.error('Failed to remove recipe:', error)
    pageError.value =
      error instanceof Error
        ? error.message
        : 'Unable to remove recipe.'
  }
}

// Open edit modal
function openEditModal(id: number) {
  if (!requireLogin()) return

  const collection = collectionStore.collections.find(
    item => item.id === id,
  )

  if (!collection) return

  editingCollectionId.value = id
  editCollectionName.value = collection.name
  editCollectionDescription.value = collection.description ?? ''
  editErrorMessage.value = ''
  showEditModal.value = true
}

function closeEditModal() {
  showEditModal.value = false
  editingCollectionId.value = null
  editCollectionName.value = ''
  editCollectionDescription.value = ''
  editErrorMessage.value = ''
}

// Save edited collection
async function saveEditedCollection() {
  if (!requireLogin()) return

  const trimmedName = editCollectionName.value.trim()

  if (!trimmedName) {
    editErrorMessage.value = 'Please enter a collection name.'
    return
  }

  if (editingCollectionId.value === null) return

  try {
    await collectionStore.updateCollection(
      editingCollectionId.value,
      trimmedName,
      editCollectionDescription.value,
    )

    closeEditModal()
    successMessage.value = 'Collection updated successfully!'
  } catch (error) {
    console.error('Failed to update collection:', error)
    editErrorMessage.value =
      error instanceof Error
        ? error.message
        : 'Unable to update collection.'
  }
}

// Delete collection
async function deleteCollection(id: number) {
  if (!requireLogin()) return

  const confirmed = window.confirm(
    'Are you sure you want to delete this collection?',
  )

  if (!confirmed) return

  try {
    await collectionStore.deleteCollection(id)

    if (selectedCollectionId.value === id) {
      selectedCollectionId.value = null
    }

    successMessage.value = 'Collection deleted successfully!'
  } catch (error) {
    console.error('Failed to delete collection:', error)
    pageError.value =
      error instanceof Error
        ? error.message
        : 'Unable to delete collection.'
  }
}
</script>


<template>
  <main class="collections-page">
    <p v-if="successMessage" class="collection-success" role="status">
      {{ successMessage }}
    </p>

    <!-- Guest view -->
    <section v-if="!authStore.currentUser" class="empty-collections guest-collections">
      <div class="empty-collections-icon" aria-hidden="true">♡</div>
      <span class="collections-eyebrow">YOUR PERSONAL COOKBOOK</span>
      <h2>Sign in to Create Collections</h2>
      <p>
        Create your personal cookbook, organize your favorite recipes,
        and keep everything in one place.
      </p>
      <RouterLink to="/login" class="create-collection-btn">
        Sign In
      </RouterLink>
    </section>

    <!-- Collection detail view -->
    <section
      v-else-if="selectedCollection"
      class="collection-detail"
    >
      <button
        type="button"
        class="back-collections-btn"
        @click="selectedCollectionId = null"
      >
        ← Back to Collections
      </button>

      <header class="collections-header detail-header">
        <div>
          <span class="collections-eyebrow">YOUR PERSONAL COOKBOOK</span>
          <h1>{{ selectedCollection.name }}</h1>
          <p>
            {{
              selectedCollection.description ||
              'Your personal recipe collection.'
            }}
          </p>
        </div>
      </header>

      <div class="collections-section-heading">
        <h2>Saved Recipes</h2>
        <span>{{ savedRecipes.length }} recipes</span>
      </div>

      <div v-if="savedRecipes.length === 0" class="empty-collections">
        <div class="empty-collections-icon" aria-hidden="true">♡</div>
        <h3>No recipes saved yet</h3>
        <p>Go to the home page and save some recipes to this collection.</p>
        <RouterLink to="/" class="back-collections-btn">
          Explore Recipes
        </RouterLink>
      </div>

      <div v-else class="saved-recipes-grid">
        <article
          v-for="recipe in savedRecipes"
          :key="recipe.id"
          class="saved-recipe-card"
        >
          <RouterLink
            :to="{
              name: 'recipe-detail',
              params: { id: recipe.id },
            }"
            class="saved-recipe-link"
          >
            <img
                :src="resolveRecipeImage(recipe.image ?? '')"
                :alt="recipe.title"
              />
            <div class="saved-recipe-content">
              <span>{{ recipe.category }}</span>
              <h3>{{ recipe.title }}</h3>
              <p>{{ recipe.description }}</p>
            </div>
          </RouterLink>

          <button
            type="button"
            class="remove-saved-recipe-btn"
            @click="removeRecipe(recipe.id)"
          >
            Remove
          </button>
        </article>
      </div>
    </section>

    <!-- Collection list view -->
    <template v-else>
      <header class="collections-header">
        <div>
          <span class="collections-eyebrow">YOUR PERSONAL COOKBOOK</span>
          <h1>My Collections</h1>
          <p>Keep your favorite recipes organized in one place.</p>
        </div>

        <button
          v-if="authStore.currentUser"
          type="button"
          class="create-collection-btn"
          @click="showForm = !showForm"
        >
          + Create Collection
        </button>
      </header>

      <!-- Create collection form -->
      <section
        v-if="showForm && authStore.currentUser"
        class="collection-form"
      >
        <h2>Create a New Collection</h2>

        <form @submit.prevent="createCollection">
          <label for="collection-name">Collection Name</label>
          <input
            id="collection-name"
            v-model="collectionName"
            placeholder="e.g. My Favorite Dinners"
            required
          />

          <label for="collection-description">Description</label>
          <textarea
            id="collection-description"
            v-model="collectionDescription"
            placeholder="What recipes will you save here?"
          />

          <div class="collection-form-actions">
            <button type="button" class="secondary-action" @click="showForm = false">
              Cancel
            </button>
            <button type="submit" class="primary-action">
              Save Collection
            </button>
          </div>
        </form>
      </section>

      <section class="collections-content">
        <div class="collections-section-heading">
          <h2>Your Collections</h2>
          <span>{{ collectionStore.collectionCount }} collections</span>
        </div>

        <div
          v-if="collectionStore.collections.length === 0"
          class="empty-collections"
        >
          <div class="empty-collections-icon" aria-hidden="true">♡</div>
          <h3>No collections yet</h3>
          <p>Create your first collection to organize your favorite recipes.</p>

          <button
            v-if="authStore.currentUser"
            type="button"
            class="create-collection-btn"
            @click="showForm = true"
          >
            Create Your First Collection
          </button>

          <RouterLink
            v-else
            to="/login"
            class="create-collection-btn"
          >
            Sign In to Get Started
          </RouterLink>
        </div>

        <div v-else class="collections-grid">
          <article
            v-for="collection in collectionStore.collections"
            :key="collection.id"
            class="collection-card"
          >
            <div class="collection-card-icon" aria-hidden="true">♡</div>
            <h3>{{ collection.name }}</h3>
            <p>
              {{
                collection.description ||
                'Your personal recipe collection.'
              }}
            </p>
            <span class="saved-count">
              {{ collection._count?.recipes ?? 0 }} saved recipes
            </span>

            <button
              type="button"
              class="view-collection-btn"
              @click="openCollection(collection.id)"
            >
              View Collection →
            </button>
            <button
              type="button"
              class="edit-collection-btn"
              @click="openEditModal(collection.id)"
            >
              Edit
            </button>
            <button
              type="button"
              class="delete-collection-btn"
              @click="deleteCollection(collection.id)"
            >
              Delete
            </button>
          </article>
        </div>
      </section>
    </template>

    <!-- Edit collection modal -->
    <div
      v-if="showEditModal && authStore.currentUser"
      class="edit-collection-overlay"
      @click.self="closeEditModal"
    >
      <section
        class="edit-collection-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-collection-title"
      >
        <div class="edit-modal-heading">
          <div>
            <span class="collections-eyebrow">YOUR PERSONAL COOKBOOK</span>
            <h2 id="edit-collection-title">Edit Collection</h2>
            <p>Update your collection information.</p>
          </div>

          <button
            type="button"
            class="close-edit-modal"
            aria-label="Close"
            @click="closeEditModal"
          >
            ×
          </button>
        </div>

        <form @submit.prevent="saveEditedCollection">
          <label for="edit-collection-name">Collection Name</label>
          <input
            id="edit-collection-name"
            v-model="editCollectionName"
            placeholder="Enter collection name"
            required
          />

          <label for="edit-collection-description">Description</label>
          <textarea
            id="edit-collection-description"
            v-model="editCollectionDescription"
            placeholder="Describe your collection"
          />

          <p v-if="editErrorMessage" class="collection-error" role="alert">
            {{ editErrorMessage }}
          </p>

          <div class="edit-modal-actions">
            <button
              type="button"
              class="cancel-edit-collection-btn"
              @click="closeEditModal"
            >
              Cancel
            </button>
            <button type="submit" class="save-edit-collection-btn">
              Save Changes
            </button>
          </div>
        </form>
      </section>
    </div>
  </main>
</template>
