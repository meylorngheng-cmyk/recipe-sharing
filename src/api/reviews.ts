
import type { Review } from '../models/Review'
import { http } from './http'

// Get all reviews for one recipe
export function getReviewsByRecipe(
  recipeId: number,
): Promise<Review[]> {
  return http<Review[]>(`/reviews/recipe/${recipeId}`)
}

// Create a review
export function createReview(
  recipeId: number,
  rating: number,
  comment: string,
): Promise<Review> {
  return http<Review>(`/reviews/recipe/${recipeId}`, {
    method: 'POST',
    body: JSON.stringify({
      rating,
      comment,
    }),
  })
}

// Update a review
export function updateReview(
  reviewId: number,
  rating: number,
  comment: string,
): Promise<Review> {
  return http<Review>(`/reviews/${reviewId}`, {
    method: 'PATCH',
    body: JSON.stringify({
      rating,
      comment,
    }),
  })
}

// Delete a review
export function deleteReview(
  reviewId: number,
): Promise<void> {
  return http<void>(`/reviews/${reviewId}`, {
    method: 'DELETE',
  })
}
