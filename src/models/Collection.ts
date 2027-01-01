
export interface Collection {
  id: number
  userId: number
  name: string
  description: string | null
  createdAt: string
  updatedAt?: string

  _count?: {
    recipes: number
  }

  recipes?: {
    collectionId: number
    recipeId: number
    recipe: {
      id: number
      title: string
      image?: string | null
      category?: string
      description?: string
    }
  }[]
}
