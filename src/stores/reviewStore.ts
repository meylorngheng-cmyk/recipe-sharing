
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Review } from '../models/Review'
import { useAuthStore } from './authStore'

function loadReviews(): Review[] {
  try {
    const saved = localStorage.getItem('tasteit_reviews')
    return saved ? (JSON.parse(saved) as Review[]) : []
  } catch {
    return []
  }
}

export const useReviewStore = defineStore('review', () => {
  const reviews = ref<Review[]>(loadReviews())
  const authStore = useAuthStore()

  function saveToStorage() {
    localStorage.setItem(
      'tasteit_reviews',
      JSON.stringify(reviews.value),
    )
  }

  // Get reviews for a specific recipe
  function getReviewsByRecipe(recipeId: number) {
    return reviews.value.filter(
      review => review.recipeId === recipeId,
    )
  }

  // Calculate the average rating of a recipe
  function getAverageRating(recipeId: number) {
    const recipeReviews = getReviewsByRecipe(recipeId)

    if (recipeReviews.length === 0) return 0

    const totalRating = recipeReviews.reduce(
      (total, review) => total + review.rating,
      0,
    )

    return totalRating / recipeReviews.length
  }

  // Check whether the current user has reviewed a recipe
  function hasUserReviewed(recipeId: number) {
    const userEmail = authStore.currentUser?.email

    if (!userEmail) return false

    return reviews.value.some(
      review =>
        review.recipeId === recipeId &&
        review.userEmail === userEmail,
    )
  }

  // Add a new review
  function addReview(
    recipeId: number,
    rating: number,
    comment: string,
  ) {
    const user = authStore.currentUser

    if (!user) return false
    if (rating < 1 || rating > 5) return false
    if (!Number.isInteger(rating)) return false
    if (!comment.trim()) return false
    if (hasUserReviewed(recipeId)) return false

    const newReview: Review = {
      id: Date.now(),
      recipeId,
      userEmail: user.email,
      userName: user.name,
      rating,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    }

    reviews.value.push(newReview)
    saveToStorage()

    return true
  }

  // Delete a review
  function deleteReview(reviewId: number) {
    const userEmail = authStore.currentUser?.email

    if (!userEmail) return

    const review = reviews.value.find(
      item => item.id === reviewId,
    )

    // Users can delete only their own reviews
    if (!review || review.userEmail !== userEmail) return

    reviews.value = reviews.value.filter(
      item => item.id !== reviewId,
    )

    saveToStorage()
  }

  const reviewCount = computed(() => reviews.value.length)

  return {
    reviews,
    reviewCount,
    getReviewsByRecipe,
    getAverageRating,
    hasUserReviewed,
    addReview,
    deleteReview,
  }
})