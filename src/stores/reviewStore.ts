
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Review } from '../models/Review'
import {
  getReviewsByRecipe as fetchRecipeReviews,
  createReview as postReview,
  updateReview as patchReview,
  deleteReview as removeReview,
} from '../api/reviews'
import { useAuthStore } from './authStore'

export const useReviewStore = defineStore('review', () => {
  const reviews = ref<Review[]>([])
  const authStore = useAuthStore()

  // Get reviews for one recipe from the backend
  async function fetchReviewsByRecipe(recipeId: number) {
    const data = await fetchRecipeReviews(recipeId)

    // Replace old reviews for this recipe
    reviews.value = [
      ...reviews.value.filter(
        review => review.recipeId !== recipeId,
      ),
      ...data,
    ]

    return data
  }

  // Get reviews for multiple recipes
  async function fetchReviewsForRecipes(recipeIds: number[]) {
    const results = await Promise.all(
      recipeIds.map(id => fetchRecipeReviews(id)),
    )

    const fetchedReviews = results.flat()

    const fetchedRecipeIds = new Set(recipeIds)

    reviews.value = [
      ...reviews.value.filter(
        review => !fetchedRecipeIds.has(review.recipeId),
      ),
      ...fetchedReviews,
    ]

    return fetchedReviews
  }

  // Get reviews for one recipe from local store
  function getReviewsByRecipe(recipeId: number) {
    return reviews.value.filter(
      review => review.recipeId === recipeId,
    )
  }

  // Calculate average rating
  function getAverageRating(recipeId: number) {
    const recipeReviews = getReviewsByRecipe(recipeId)

    if (recipeReviews.length === 0) return 0

    const total = recipeReviews.reduce(
      (sum, review) => sum + review.rating,
      0,
    )

    return total / recipeReviews.length
  }

  // Check whether current user already reviewed
  function hasUserReviewed(recipeId: number) {
    const userId = authStore.currentUser?.id

    if (!userId) return false

    return reviews.value.some(
      review =>
        review.recipeId === recipeId &&
        review.userId === userId,
    )
  }

  // Create a review
  async function addReview(
    recipeId: number,
    rating: number,
    comment: string,
  ) {
    if (!authStore.isAuthenticated) {
      throw new Error('Please log in to submit a review.')
    }

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      throw new Error('Please select a rating from 1 to 5.')
    }

    if (!comment.trim()) {
      throw new Error('Please enter a comment.')
    }

    if (hasUserReviewed(recipeId)) {
      throw new Error('You have already reviewed this recipe.')
    }

    await postReview(recipeId, rating, comment.trim())

    // Refresh to get the user information from the backend
    await fetchReviewsByRecipe(recipeId)

    return true
  }

  // Update your review
  async function editReview(
    reviewId: number,
    recipeId: number,
    rating: number,
    comment: string,
  ) {
    await patchReview(reviewId, rating, comment)

    await fetchReviewsByRecipe(recipeId)

    return true
  }

  // Delete your review
  async function deleteReview(reviewId: number) {
    const review = reviews.value.find(
      item => item.id === reviewId,
    )

    if (!review) {
      throw new Error('Review not found.')
    }

    if (review.userId !== authStore.currentUser?.id) {
      throw new Error('You can only delete your own review.')
    }

    await removeReview(reviewId)

    reviews.value = reviews.value.filter(
      item => item.id !== reviewId,
    )

    return true
  }

  const reviewCount = computed(() => reviews.value.length)

  return {
    reviews,
    reviewCount,
    fetchReviewsByRecipe,
    fetchReviewsForRecipes,
    getReviewsByRecipe,
    getAverageRating,
    hasUserReviewed,
    addReview,
    editReview,
    deleteReview,
  }
})
