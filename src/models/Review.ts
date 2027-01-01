export interface Review {
  id: number
  userId: number
  recipeId: number
  rating: number
  comment: string | null
  createdAt: string
  updatedAt?: string

  user?: {
    id: number
    name: string
    avatar: string | null
  }
}
