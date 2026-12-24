export interface Review {
  id: number
  recipeId: number
  userEmail: string
  userName: string
  rating: number
  comment: string
  createdAt: string
}