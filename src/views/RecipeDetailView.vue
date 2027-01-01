
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { getRecipeById } from '../services/recipeService'
import type { Recipe } from '../models/Recipe'
import { useReviewStore } from '../stores/reviewStore'
import { useAuthStore } from '../stores/authStore'
import { resolveRecipeImage } from '../data/images'
import '../assets/styles/recipe-detail.css'

const route = useRoute()
const reviewStore = useReviewStore()
const authStore = useAuthStore()

const recipe = ref<Recipe | undefined>()
const loading = ref(true)

const selectedRating = ref(0)
const comment = ref('')
const reviewMessage = ref('')
const reviewSuccess = ref(false)
const submittingReview = ref(false)

const recipeReviews = computed(() => {
  if (!recipe.value) return []
  return reviewStore.getReviewsByRecipe(recipe.value.id)
})

const averageRating = computed(() => {
  if (!recipe.value) return 0
  return reviewStore.getAverageRating(recipe.value.id)
})

const hasReviewed = computed(() => {
  if (!recipe.value) return false
  return reviewStore.hasUserReviewed(recipe.value.id)
})

// Load recipe and reviews from backend
onMounted(async () => {
  const id = Number(route.params.id)

  // Step 1: Load the recipe
  try {
    recipe.value = await getRecipeById(id)
  } catch (error) {
    console.error('Failed to load recipe:', error)
    recipe.value = undefined
    loading.value = false
    return
  }

  // Step 2: Load reviews separately
  if (recipe.value) {
    try {
      await reviewStore.fetchReviewsByRecipe(id)
    } catch (error) {
      console.error('Failed to load reviews:', error)
    }
  }

  loading.value = false
})


// Submit review
async function submitReview() {
  if (!recipe.value || submittingReview.value) return

  if (!authStore.isAuthenticated) {
    reviewSuccess.value = false
    reviewMessage.value = 'Please log in to submit a review.'
    return
  }

  if (selectedRating.value === 0) {
    reviewSuccess.value = false
    reviewMessage.value = 'Please select a star rating.'
    return
  }

  if (!comment.value.trim()) {
    reviewSuccess.value = false
    reviewMessage.value = 'Please write a comment.'
    return
  }

  submittingReview.value = true

  try {
    await reviewStore.addReview(
      recipe.value.id,
      selectedRating.value,
      comment.value,
    )

    reviewSuccess.value = true
    reviewMessage.value = 'Your review has been submitted!'

    selectedRating.value = 0
    comment.value = ''
  } catch (error) {
    reviewSuccess.value = false
    reviewMessage.value =
      error instanceof Error
        ? error.message
        : 'Failed to submit your review.'
  } finally {
    submittingReview.value = false
  }
}

// Delete your own review
async function deleteMyReview(reviewId: number) {
  try {
    await reviewStore.deleteReview(reviewId)

    reviewSuccess.value = true
    reviewMessage.value = 'Your review has been deleted.'
  } catch (error) {
    reviewSuccess.value = false
    reviewMessage.value =
      error instanceof Error
        ? error.message
        : 'Failed to delete your review.'
  }
}

// Format review date
function formatDate(date: string) {
  return new Date(date).toLocaleDateString()
}
</script>

<template>
  <main class="recipe-detail-page">

    <!-- Loading -->
    <div v-if="loading" class="recipe-loading">
      <div class="loading-spinner"></div>
      <p>Preparing your recipe...</p>
    </div>

    <!-- Not Found -->
    <div v-else-if="!recipe" class="recipe-not-found">
      <span class="not-found-icon">🍽️</span>
      <h2>Recipe Not Found</h2>
      <p>Sorry, we couldn't find this recipe.</p>
      <RouterLink to="/" class="back-home-button">
        Back to Recipes
      </RouterLink>
    </div>

    <!-- Recipe Details -->
    <div v-else class="recipe-detail">

      <RouterLink to="/" class="back-link">
        <span>←</span> Back to Recipes
      </RouterLink>

      <!-- Recipe Hero -->
      <section class="recipe-hero">

        <div class="recipe-hero-image">
          <img :src="resolveRecipeImage(recipe.image)" :alt="recipe.title" />
          <span class="hero-category">
            {{ recipe.category }}
          </span>
        </div>

        <div class="recipe-hero-information">

          <span class="recipe-eyebrow">
            TASTEIT RECIPE COLLECTION
          </span>

          <h1>{{ recipe.title }}</h1>

          <p class="recipe-description">
            {{ recipe.description }}
          </p>

          <div class="recipe-author">
            <div class="author-avatar">
              {{ recipe.author.charAt(0).toUpperCase() }}
            </div>

            <div>
              <span class="author-label">RECIPE BY</span>
              <strong>{{ recipe.author }}</strong>
            </div>
          </div>

          <div class="recipe-stats">

            <div class="stat-card">
              <span class="stat-icon">◷</span>
              <span class="stat-label">Preparation</span>
              <strong>{{ recipe.preparationTime }} min</strong>
            </div>

            <div class="stat-card">
              <span class="stat-icon">♨</span>
              <span class="stat-label">Cooking</span>
              <strong>{{ recipe.cookingTime }} min</strong>
            </div>

            <div class="stat-card total-stat">
              <span class="stat-icon">⏱</span>
              <span class="stat-label">Total Time</span>
              <strong>
                {{ recipe.preparationTime + recipe.cookingTime }} min
              </strong>
            </div>

          </div>
        </div>
      </section>

      <!-- Recipe Content -->
      <section class="recipe-detail-content">

        <!-- Ingredients -->
        <div class="ingredients-card">
          <div class="section-heading">
            <span class="section-icon">🥕</span>
            <div>
              <h2>Ingredients</h2>
              <p>{{ recipe.ingredients.length }} ingredients needed</p>
            </div>
          </div>

          <ul class="ingredients-list">
            <li
              v-for="(ingredient, index) in recipe.ingredients"
              :key="index"
            >
              <span class="ingredient-check">✓</span>
              <span>{{ ingredient }}</span>
            </li>
          </ul>
        </div>

        <!-- Instructions -->
        <div class="instructions-card">
          <div class="section-heading">
            <span class="section-icon">👩‍🍳</span>
            <div>
              <h2>Cooking Instructions</h2>
              <p>Follow these steps to prepare your dish</p>
            </div>
          </div>

          <div class="instructions-list">
            <div
              v-for="(instruction, index) in recipe.instructions"
              :key="index"
              class="instruction-item"
            >
              <span class="step-number">
                {{ String(index + 1).padStart(2, '0') }}
              </span>

              <p>{{ instruction }}</p>
            </div>
          </div>
        </div>

      </section>

      <!-- Reviews and Ratings -->
      <section class="reviews-section">

        <div class="section-heading">
          <span class="section-icon">⭐</span>
          <div>
            <h2>Reviews & Ratings</h2>
            <p>See what people think about this recipe.</p>
          </div>
        </div>

        <!-- Average Rating -->
        <div class="average-rating-card">
          <strong class="average-number">
            {{ averageRating.toFixed(1) }}
          </strong>

          <div class="average-rating-details">
            <div class="average-stars">
              <span
                v-for="star in 5"
                :key="star"
                :class="{ active: star <= Math.round(averageRating) }"
              >★</span>
            </div>

            <p>
              Based on {{ recipeReviews.length }}
              {{ recipeReviews.length === 1 ? 'review' : 'reviews' }}
            </p>
          </div>
        </div>

        <!-- Review Form -->
        <div class="review-form-card">

          <h3>Write a Review</h3>

          <div v-if="!authStore.isAuthenticated" class="review-login-message">
            Please <RouterLink to="/login">log in</RouterLink>
            to share your review.
          </div>

          <div v-else-if="hasReviewed" class="review-login-message">
            You have already reviewed this recipe. Thank you!
          </div>

          <form v-else @submit.prevent="submitReview">

            <label>Choose your rating</label>

            <div class="rating-input">
              <button
                v-for="star in 5"
                :key="star"
                type="button"
                :class="{ selected: star <= selectedRating }"
                :aria-label="`Rate ${star} stars`"
                @click="selectedRating = star"
              >
                ★
              </button>
            </div>

            <label for="review-comment">Your comment</label>

            <textarea
              id="review-comment"
              v-model="comment"
              placeholder="Share your experience with this recipe..."
              rows="4"
            ></textarea>

            <button
              type="submit"
              class="submit-review-button"
              :disabled="submittingReview"
            >
              {{ submittingReview ? 'Submitting...' : 'Submit Review' }}
            </button>
          </form>

          <p
            v-if="reviewMessage"
            class="review-message"
            :class="{ success: reviewSuccess }"
          >
            {{ reviewMessage }}
          </p>

        </div>

        <!-- Review List -->
        <div class="review-list">

          <h3>What People Say</h3>

          <div
            v-if="recipeReviews.length === 0"
            class="no-reviews-message"
          >
            No reviews yet. Be the first to share your experience!
          </div>

          <div
            v-for="review in recipeReviews"
            :key="review.id"
            class="review-card"
          >

            <div class="review-header">
              <div class="review-user-avatar">
                {{ (review.user?.name ?? 'A').charAt(0).toUpperCase() }}
              </div>

              <div class="review-user-info">
                <strong>{{ review.user?.name ?? 'Anonymous' }}</strong>
                <small>{{ formatDate(review.createdAt) }}</small>
              </div>

              <button
                v-if="authStore.currentUser?.id === review.userId"
                type="button"
                class="delete-review-button"
                @click="deleteMyReview(review.id)"
              >
                Delete
              </button>
            </div>

            <div class="review-stars">
              <span
                v-for="star in 5"
                :key="star"
                :class="{ active: star <= review.rating }"
              >★</span>
            </div>

            <p class="review-comment">
              {{ review.comment }}
            </p>

          </div>
        </div>

      </section>

      <div class="recipe-footer">
        <span>Made with love, shared on Tasteit.</span>
        <RouterLink to="/">Explore more recipes →</RouterLink>
      </div>

    </div>
  </main>
</template>
