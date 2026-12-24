
<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { useReviewStore } from '../stores/reviewStore'
import { useRecipeStore } from '../stores/recipeStore'
import '../assets/styles/my-reviews.css'

const authStore = useAuthStore()
const reviewStore = useReviewStore()
const recipeStore = useRecipeStore()

const myReviews = computed(() => {
  const userEmail = authStore.currentUser?.email

  if (!userEmail) return []

  return reviewStore.reviews
    .filter(review => review.userEmail === userEmail)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
})

function getRecipe(recipeId: number) {
  return recipeStore.recipes.find(
    recipe => recipe.id === recipeId
  )
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString()
}

function handleDeleteReview(reviewId: number) {
  const confirmed = window.confirm(
    'Are you sure you want to delete this review?'
  )

  if (!confirmed) return

  reviewStore.deleteReview(reviewId)
}

onMounted(async () => {
  if (recipeStore.recipes.length === 0) {
    await recipeStore.fetchRecipes()
  }
})
</script>

<template>
  <main class="my-reviews-page">

    <!-- Guest -->
    <div v-if="!authStore.isAuthenticated" class="my-reviews-card">
      <div class="lock-icon">
        <span>♡</span>
      </div>

      <h1>My Reviews</h1>

      <p>
        Sign in to view and manage the reviews you have written.
      </p>

      <div class="my-reviews-actions">
        <RouterLink to="/login" class="login-action">
          Log In
        </RouterLink>

        <RouterLink to="/register" class="register-action">
          Create Account
        </RouterLink>
      </div>

      <RouterLink to="/" class="back-home">
        ← Explore Recipes
      </RouterLink>
    </div>

    <!-- Logged-in User -->
    <section v-else class="my-reviews-content">

      <header class="my-reviews-header">
        <div>
          <h1>My Reviews</h1>
          <p>Welcome, {{ authStore.currentUser?.name }}!</p>
          <p>Manage the reviews you have shared on Tasteit.</p>
        </div>

        <RouterLink to="/" class="login-action">
          Explore Recipes
        </RouterLink>
      </header>

      <!-- Review Count -->
      <div class="my-reviews-summary">
        <strong>{{ myReviews.length }}</strong>
        <span>
          {{ myReviews.length === 1 ? 'Review written' : 'Reviews written' }}
        </span>
      </div>

      <!-- Empty State -->
      <div v-if="myReviews.length === 0" class="my-reviews-card">
        <span class="empty-review-icon">⭐</span>
        <h2>No reviews yet</h2>
        <p>You haven't reviewed any recipes yet.</p>

        <RouterLink to="/" class="login-action">
          Discover Recipes
        </RouterLink>
      </div>

      <!-- Reviews List -->
      <div v-else class="my-reviews-list">

        <article
          v-for="review in myReviews"
          :key="review.id"
          class="my-review-card"
        >

          <!-- Recipe Image -->
          <div class="my-review-image">
            <img
              v-if="getRecipe(review.recipeId)"
              :src="getRecipe(review.recipeId)?.image"
              :alt="getRecipe(review.recipeId)?.title"
            />

            <div v-else class="missing-recipe-image">
              🍽️
            </div>
          </div>

          <!-- Review Information -->
          <div class="my-review-information">

            <div class="my-review-top">
              <div>
                <span class="my-review-label">MY REVIEW</span>

                <h2>
                  {{ getRecipe(review.recipeId)?.title || 'Recipe unavailable' }}
                </h2>
              </div>

              <span class="my-review-date">
                {{ formatDate(review.createdAt) }}
              </span>
            </div>

            <!-- Stars -->
            <div class="my-review-stars">
              <span
                v-for="star in 5"
                :key="star"
                :class="{ active: star <= review.rating }"
              >★</span>
            </div>

            <!-- Comment -->
            <p class="my-review-comment">
              {{ review.comment }}
            </p>

            <!-- Actions -->
            <div class="my-review-actions">

              <RouterLink
                v-if="getRecipe(review.recipeId)"
                :to="`/recipes/${review.recipeId}`"
                class="view-review-recipe"
              >
                View Recipe
              </RouterLink>

              <button
                type="button"
                class="delete-review-action"
                @click="handleDeleteReview(review.id)"
              >
                Delete Review
              </button>

            </div>

          </div>
        </article>

      </div>

    </section>
  </main>
</template>
