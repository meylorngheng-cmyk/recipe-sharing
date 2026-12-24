<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { useRecipeStore } from '../stores/recipeStore'
import { resolveRecipeImage } from '../data/images'
import '../assets/styles/my-recipes.css'

const authStore = useAuthStore()
const recipeStore = useRecipeStore()

const myRecipes = computed(() =>
  recipeStore.recipes.filter(
    recipe => recipe.authorEmail === authStore.currentUser?.email
  )
)

onMounted(async () => {
  if (recipeStore.recipes.length === 0) {
    await recipeStore.fetchRecipes()
  }
})

async function handleDeleteRecipe(id: number, title: string) {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${title}"?`
  )

  if (!confirmed) return

  try {
    await recipeStore.deleteRecipe(id)
  } catch (error) {
    console.error('Failed to delete recipe:', error)
    window.alert('Unable to delete this recipe. Please try again.')
  }
}
</script>

<template>
  <main class="my-recipes-page">
    <!-- Guest -->
    <div v-if="!authStore.isAuthenticated" class="my-recipes-card guest-card">
      <div class="lock-icon" aria-hidden="true">♡</div>
      <span class="my-recipes-eyebrow">YOUR TASTEIT COLLECTION</span>
      <h1>Your Recipe Collection</h1>
      <p>Sign in to create recipes and manage your personal collection.</p>

      <div class="my-recipes-actions">
        <RouterLink to="/login" class="primary-action">Log In</RouterLink>
        <RouterLink to="/register" class="secondary-action">Create Account</RouterLink>
      </div>

      <RouterLink to="/" class="text-action">← Explore Recipes</RouterLink>
    </div>

    <!-- Logged-in User -->
    <section v-else class="my-recipes-content">
      <header class="my-recipes-header">
        <div class="my-recipes-heading">
          <span class="my-recipes-eyebrow">YOUR PERSONAL COLLECTION</span>
          <h1>My Recipes</h1>
          <p class="my-recipes-welcome">Welcome, {{ authStore.currentUser?.name }}!</p>
          <p>Manage the recipes you have created.</p>
        </div>

        <RouterLink to="/add-recipe" class="primary-action add-recipe-action">
          <span aria-hidden="true">＋</span> Add Recipe
        </RouterLink>
      </header>

      <div v-if="recipeStore.loading" class="my-recipes-state">
        <span class="state-mark" aria-hidden="true">✦</span>
        <p>Loading your recipes...</p>
      </div>

      <div v-else-if="recipeStore.error" class="my-recipes-state">
        <h2>We couldn't load your recipes</h2>
        <p>{{ recipeStore.error }}</p>
      </div>

      <div v-else-if="myRecipes.length === 0" class="my-recipes-card empty-card">
        <div class="lock-icon" aria-hidden="true">✧</div>
        <h2>No recipes yet</h2>
        <p>You haven't created any recipes yet. Start your collection with your first dish.</p>
        <RouterLink to="/add-recipe" class="primary-action">
          Create Your First Recipe
        </RouterLink>
      </div>

      <div v-else class="my-recipes-grid">
        <article
          v-for="recipe in myRecipes"
          :key="recipe.id"
          class="my-recipe-card"
        >
          <RouterLink
            :to="`/recipes/${recipe.id}`"
            class="my-recipe-image-link"
            :aria-label="`View ${recipe.title}`"
          >
            <img
              :src="resolveRecipeImage(recipe.image)"
              :alt="recipe.title"
              class="my-recipe-image"
            />
            <span class="my-recipe-category">{{ recipe.category }}</span>
          </RouterLink>

          <div class="my-recipe-information">
            <h2>{{ recipe.title }}</h2>
            <p>{{ recipe.description }}</p>

            <div class="my-recipe-actions">
              <RouterLink
                :to="`/recipes/${recipe.id}`"
                class="text-action"
              >
                View recipe
              </RouterLink>

              <div class="recipe-management-actions">
                <RouterLink
                  :to="`/recipes/${recipe.id}/edit`"
                  class="edit-action"
                >
                  Edit
                </RouterLink>

                <button
                  type="button"
                  class="delete-action"
                  @click="handleDeleteRecipe(recipe.id, recipe.title)"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  </main>
</template>
