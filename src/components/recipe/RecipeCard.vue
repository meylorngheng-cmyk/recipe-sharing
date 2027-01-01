
<script setup lang="ts">
import type { Recipe } from '../../models/Recipe'
import '../../assets/styles/recipe-card.css'
import { RouterLink } from 'vue-router'
import { resolveRecipeImage } from '../../data/images'

defineProps<{
  recipe: Recipe
}>()

const emit = defineEmits<{
  save: [recipeId: number]
}>()
</script>

<template>
  <article class="recipe-card">
    <RouterLink
      :to="{ name: 'recipe-detail', params: { id: recipe.id } }"
      class="recipe-card-link"
    >
      <div class="recipe-image-wrapper">
        <img
          :src="resolveRecipeImage(recipe.image)"
          :alt="recipe.title"
          class="recipe-image"
          loading="lazy"
        />

        <span class="recipe-image-label">
          {{ recipe.category }}
        </span>
      </div>

      <div class="recipe-content">
        <h3>{{ recipe.title }}</h3>

        <p class="recipe-description">
          {{ recipe.description }}
        </p>

        <div class="recipe-info">
          <span>
            <span aria-hidden="true">◷</span>
            {{ recipe.preparationTime + recipe.cookingTime }} min
          </span>

          <span>
            <span aria-hidden="true">🥕</span>
            {{ recipe.ingredients.length }} ingredients
          </span>
        </div>

        <p class="recipe-author">
          By {{ recipe.author }}
        </p>
      </div>
    </RouterLink>

    <div class="recipe-card-footer">
      <button
        type="button"
        class="save-recipe-button"
        @click="emit('save', recipe.id)"
      >
        <span aria-hidden="true">♡</span>
        Save Recipe
      </button>
    </div>
  </article>
</template>
