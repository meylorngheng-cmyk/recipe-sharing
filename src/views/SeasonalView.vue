
<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useRecipeStore } from '../stores/recipeStore'
import { resolveRecipeImage } from '../data/images'
import '../assets/styles/seasonal.css'

type SeasonKey = 'spring' | 'summer' | 'autumn' | 'winter' | 'dry' | 'rainy'

interface Season {
  key: SeasonKey
  name: string
  subtitle: string
  description: string
  ingredients: string[]
  mood: string
  kind: 'world' | 'cambodia'
}

const recipeStore = useRecipeStore()

// No season is selected when the page first opens.
const activeSeason = ref<SeasonKey | null>(null)

const seasons: Season[] = [
  {
    key: 'spring',
    name: 'Spring',
    subtitle: 'Fresh beginnings',
    description: 'Bright flavors, tender greens and fresh ideas for lighter days.',
    ingredients: ['Strawberries', 'Asparagus', 'Peas', 'Fresh herbs'],
    mood: 'Fresh & vibrant',
    kind: 'world',
  },
  {
    key: 'summer',
    name: 'Summer',
    subtitle: 'A little sunshine',
    description: 'Cool, colorful dishes and juicy fruit-inspired favorites.',
    ingredients: ['Mango', 'Watermelon', 'Pineapple', 'Cucumber'],
    mood: 'Fresh & refreshing',
    kind: 'world',
  },
  {
    key: 'autumn',
    name: 'Autumn',
    subtitle: 'Gather around',
    description: 'Comforting bowls, roasted vegetables and warm seasonal flavors.',
    ingredients: ['Pumpkin', 'Sweet potato', 'Mushrooms', 'Apple'],
    mood: 'Warm & cozy',
    kind: 'world',
  },
  {
    key: 'winter',
    name: 'Winter',
    subtitle: 'Comfort in every bite',
    description: 'Hearty meals and warming recipes for slower, cozy days.',
    ingredients: ['Potato', 'Carrot', 'Citrus', 'Beans'],
    mood: 'Hearty & comforting',
    kind: 'world',
  },
  {
    key: 'dry',
    name: 'Cambodia · Dry Season',
    subtitle: 'Tropical days',
    description: 'Celebrate sunny days with tropical fruit, crisp vegetables and refreshing dishes.',
    ingredients: ['Mango', 'Banana', 'Coconut', 'Dragon fruit'],
    mood: 'Tropical & bright',
    kind: 'cambodia',
  },
  {
    key: 'rainy',
    name: 'Cambodia · Rainy Season',
    subtitle: 'Fresh from the rain',
    description: 'Find inspiration in fresh herbs, vegetables, rice and comforting family meals.',
    ingredients: ['Morning glory', 'Pumpkin', 'Mushrooms', 'Fresh herbs'],
    mood: 'Fresh & comforting',
    kind: 'cambodia',
  },
]

// Find the currently selected season.
const selectedSeason = computed(() =>
  seasons.find(season => season.key === activeSeason.value)
)

const featuredRecipes = computed(() => recipeStore.recipes.slice(0, 6))
const heroImage = computed(() => recipeStore.recipes[0]?.image || '')

// Select a season and show its details.
async function selectSeason(key: SeasonKey) {
  activeSeason.value = key

  await nextTick()

  document.querySelector('.season-feature')?.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  })
}

onMounted(async () => {
  if (recipeStore.recipes.length === 0) {
    await recipeStore.fetchRecipes()
  }
})
</script>

<template>
  <main class="seasonal-page">
    <!-- HERO SECTION -->
    <section class="seasonal-hero">
      <div class="seasonal-hero-copy">
        <span class="seasonal-kicker">
          THE TASTEIT JOURNAL · SEASONAL EDITION
        </span>

        <h1>A taste for<br /><em>every season.</em></h1>

        <p>
          Discover ingredients, flavors and recipes inspired by the changing
          seasons — from around the world to right here in Cambodia.
        </p>

        <a href="#season-explorer" class="seasonal-hero-link">
          Explore the seasons <span>↓</span>
        </a>
      </div>

      <div
        class="seasonal-hero-visual"
        :class="{ 'has-recipe-image': heroImage }"
      >
        <img
          v-if="heroImage"
          :src="resolveRecipeImage(heroImage)"
          alt="A recipe from the Tasteit kitchen"
          class="seasonal-hero-image"
        />

        <div class="hero-image-caption">
          <span>GOOD FOOD, ALL YEAR ROUND</span>
          <span class="hero-caption-mark">T.</span>
        </div>

        <div class="hero-stamp">
          <span>MADE FOR</span>
          <strong>Every<br />season</strong>
          <span>WITH LOVE ♡</span>
        </div>
      </div>
    </section>

    <!-- SEASON EXPLORER -->
    <section id="season-explorer" class="season-explorer">
      <div class="seasonal-section-heading">
        <div>
          <span class="seasonal-kicker">FIND YOUR FLAVOR</span>
          <h2>Explore the seasons</h2>
        </div>

        <p>Six ways to find a little inspiration for your table.</p>
      </div>

      <!-- FOUR SEASONS -->
      <div class="season-group-label">
        <span>01</span>
        <h3>Four seasons around the world</h3>
        <div></div>
      </div>

      <div class="season-card-grid world-season-grid">
        <button
          v-for="(season, index) in seasons.filter(item => item.kind === 'world')"
          :key="season.key"
          type="button"
          class="season-editorial-card"
          :class="[
            `season-${season.key}`,
            { selected: activeSeason === season.key },
          ]"
          @click="selectSeason(season.key)"
        >
          <span class="season-card-number">
            {{ String(index + 1).padStart(2, '0') }}
          </span>

          <span class="season-card-bottom">
            <span class="season-card-subtitle">
              {{ season.subtitle }}
            </span>

            <strong>{{ season.name }}</strong>

            <span class="season-card-action">
              Explore collection ↗
            </span>
          </span>
        </button>
      </div>

      <!-- CAMBODIAN SEASONS -->
      <div class="season-group-label cambodia-group-label">
        <span>02</span>
        <h3>Inspired by Cambodia</h3>
        <div></div>
      </div>

      <div class="season-card-grid cambodia-season-grid">
        <button
          v-for="(season, index) in seasons.filter(item => item.kind === 'cambodia')"
          :key="season.key"
          type="button"
          class="season-editorial-card"
          :class="[
            `season-${season.key}`,
            { selected: activeSeason === season.key },
          ]"
          @click="selectSeason(season.key)"
        >
          <span class="season-card-number">
            {{ String(index + 5).padStart(2, '0') }}
          </span>

          <span class="season-card-bottom">
            <span class="season-card-subtitle">
              {{ season.subtitle }}
            </span>

            <strong>
              {{ season.name.replace('Cambodia · ', '') }}
            </strong>

            <span class="season-card-action">
              Explore collection ↗
            </span>
          </span>
        </button>
      </div>
    </section>

    <!-- SEASON DETAILS: ONLY SHOW AFTER CLICKING A CARD -->
    <section v-if="selectedSeason" class="season-feature">
      <div class="season-feature-copy">
        <span class="seasonal-kicker">
          THE SEASONAL EDIT · {{ selectedSeason.mood }}
        </span>

        <h2>{{ selectedSeason.name }}</h2>

        <p class="season-feature-subtitle">
          {{ selectedSeason.subtitle }}
        </p>

        <p class="season-feature-description">
          {{ selectedSeason.description }}
        </p>

        <div class="season-ingredient-block">
          <span class="ingredient-heading">
            INGREDIENTS TO GET INSPIRED BY
          </span>

          <div class="ingredient-list">
            <span
              v-for="ingredient in selectedSeason.ingredients"
              :key="ingredient"
            >
              {{ ingredient }}
            </span>
          </div>
        </div>
      </div>

      <div
        class="season-feature-art"
        :class="`feature-${selectedSeason.key}`"
      >
        <span class="feature-art-small">A FRESH PERSPECTIVE</span>

        <span class="feature-art-large">
          {{ selectedSeason.name.split(' ').slice(-1)[0]?.slice(0, 1) }}
        </span>

        <span class="feature-art-bottom">
          TASTE THE MOMENT · TASTEIT
        </span>
      </div>
    </section>

    <!-- RECIPE COLLECTION -->
    <section class="seasonal-recipes">
      <div class="seasonal-section-heading">
        <div>
          <span class="seasonal-kicker">FROM OUR RECIPE COLLECTION</span>
          <h2>Find something delicious</h2>
        </div>

        <RouterLink to="/" class="seasonal-view-all">
          Browse all recipes ↗
        </RouterLink>
      </div>

      <div v-if="recipeStore.loading" class="seasonal-message">
        Loading recipes...
      </div>

      <div v-else-if="recipeStore.error" class="seasonal-message">
        {{ recipeStore.error }}
      </div>

      <div
        v-else-if="featuredRecipes.length"
        class="seasonal-recipe-grid"
      >
        <RouterLink
          v-for="recipe in featuredRecipes"
          :key="recipe.id"
          :to="`/recipes/${recipe.id}`"
          class="seasonal-recipe-card"
        >
          <div class="seasonal-recipe-image-wrap">
            <img :src="resolveRecipeImage(recipe.image)" :alt="recipe.title" />
            <span class="recipe-image-arrow">↗</span>
          </div>

          <div class="seasonal-recipe-info">
            <span>{{ recipe.category }}</span>
            <h3>{{ recipe.title }}</h3>
            <p>{{ recipe.description }}</p>
          </div>
        </RouterLink>
      </div>

      <div v-else class="seasonal-empty-state">
        <span>♡</span>
        <h3>Your seasonal story starts here.</h3>
        <p>
          Add recipes to Tasteit and they will appear in this collection.
        </p>
        <RouterLink to="/add-recipe">
          Add your first recipe ↗
        </RouterLink>
      </div>
    </section>

    <!-- FOOTER NOTE -->
    <section class="seasonal-note">
      <span class="seasonal-kicker">A LITTLE NOTE FROM TASTEIT</span>

      <p>
        Seasons are an invitation to explore. Choose what is fresh, cook what
        you love, and make every meal your own.
      </p>
    </section>
  </main>
</template>
