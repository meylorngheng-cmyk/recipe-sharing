<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import '../assets/styles/home.css'

import { useAuthStore } from '../stores/authStore'
import { useRecipeStore } from '../stores/recipeStore'
import { useCollectionStore } from '../stores/collectionStore'
import { useReviewStore } from '../stores/reviewStore'
import { useCategoryStore } from '../stores/categoryStore'

import RecipeCard from '../components/recipe/RecipeCard.vue'
import { resolveRecipeImage } from '../data/images'

const router = useRouter()
const authStore = useAuthStore()
const recipeStore = useRecipeStore()
const collectionStore = useCollectionStore()
const reviewStore = useReviewStore()
const categoryStore = useCategoryStore()

// Load recipes, categories and recent searches
const RECENT_SEARCHES_KEY = 'tasteit_recent_searches'

const homeSearchInput = ref('')
const submittedSearch = ref('')
const showSearchDropdown = ref(false)
const recentSearches = ref<string[]>([])

onMounted(async () => {
  recipeStore.fetchRecipes()
  categoryStore.fetchCategories()

  // Load collections for the signed-in user from the backend.
  if (authStore.isAuthenticated) {
    try {
      await collectionStore.fetchCollections()
    } catch (error) {
      console.error('Failed to load collections:', error)
    }
  }

  try {
    const saved = localStorage.getItem(RECENT_SEARCHES_KEY)
    recentSearches.value = saved
      ? JSON.parse(saved) as string[]
      : []
  } catch {
    recentSearches.value = []
  }
})

// Search matching helper
function matchesKeyword(
  recipe: (typeof recipeStore.recipes)[number],
  keyword: string,
) {
  return (
    recipe.title.toLowerCase().includes(keyword) ||
    recipe.description.toLowerCase().includes(keyword) ||
    recipe.category.toLowerCase().includes(keyword) ||
    recipe.ingredients.some(ingredient =>
      ingredient.toLowerCase().includes(keyword),
    )
  )
}

// Live search suggestions
const searchSuggestions = computed(() => {
  const keyword = homeSearchInput.value.toLowerCase().trim()

  if (!keyword) return []

  return recipeStore.recipes
    .filter(recipe => matchesKeyword(recipe, keyword))
    .slice(0, 6)
})

// Search results
const searchResults = computed(() => {
  const keyword = submittedSearch.value.toLowerCase().trim()

  if (!keyword) return []

  return recipeStore.recipes.filter(recipe =>
    matchesKeyword(recipe, keyword),
  )
})

function saveRecentSearch(keyword: string) {
  const value = keyword.trim()

  if (!value) return

  recentSearches.value = [
    value,
    ...recentSearches.value.filter(
      item => item.toLowerCase() !== value.toLowerCase(),
    ),
  ].slice(0, 8)

  localStorage.setItem(
    RECENT_SEARCHES_KEY,
    JSON.stringify(recentSearches.value),
  )
}

function handleHomeSearch() {
  const keyword = homeSearchInput.value.trim()

  if (!keyword) return

  submittedSearch.value = keyword
  saveRecentSearch(keyword)
  showSearchDropdown.value = false
}

function applyRecentSearch(keyword: string) {
  homeSearchInput.value = keyword
  submittedSearch.value = keyword
  saveRecentSearch(keyword)
  showSearchDropdown.value = false
}

function selectSuggestion(recipeId: number) {
  const recipe = recipeStore.recipes.find(
    item => item.id === recipeId,
  )

  if (recipe) {
    saveRecentSearch(recipe.title)
    showSearchDropdown.value = false
    router.push(`/recipes/${recipe.id}`)
  }
}

function clearSearch() {
  homeSearchInput.value = ''
  submittedSearch.value = ''
  showSearchDropdown.value = false
}

function clearRecentSearches() {
  recentSearches.value = []
  localStorage.removeItem(RECENT_SEARCHES_KEY)
}

// Popular Recipes
const popularRecipes = computed(() => {
  return recipeStore.recipes
    .map(recipe => ({
      recipe,
      reviewCount: reviewStore.getReviewsByRecipe(recipe.id).length,
      averageRating: reviewStore.getAverageRating(recipe.id),
    }))
    .filter(item => item.reviewCount > 0)
    .sort((a, b) => {
      if (b.reviewCount !== a.reviewCount) {
        return b.reviewCount - a.reviewCount
      }

      return b.averageRating - a.averageRating
    })
    .slice(0, 8)
    .map(item => item.recipe)
})

// Hero carousel
const slides = [
  {
    label: "CHEF'S PICKS",
    title: 'Freshness',
    subtitle: 'in every bite',
    description:
      'Discover beautiful recipes made with fresh ingredients and a little creativity.',
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1400',
  },
  {
    label: 'HEALTHY CHOICES',
    title: 'Eat better',
    subtitle: 'feel better',
    description:
      'Find delicious meals that bring balance and joy to your everyday cooking.',
    image:
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1400',
  },
  {
    label: 'MADE WITH LOVE',
    title: 'Good food',
    subtitle: 'shared with joy',
    description:
      'Explore recipes, share your creations, and make every meal special.',
    image:
      'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1400',
  },
]

const currentSlide = ref(0)

const activeSlide = computed(() => {
  return slides[currentSlide.value] ?? slides[0]!
})

function nextSlide() {
  currentSlide.value = (currentSlide.value + 1) % slides.length
}

function previousSlide() {
  currentSlide.value =
    (currentSlide.value - 1 + slides.length) % slides.length
}

// Category images
const categoryImages: Record<string, string> = {
  breakfast:
    'https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=300',
  lunch:
    'https://images.unsplash.com/photo-1547592180-85f173990554?w=300',
  dinner:
    'https://images.unsplash.com/photo-1547592180-85f173990554?w=300',
  dessert:
    'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300',
  salad:
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300',
  vegetarian:
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=300',
}

// Get categories from the backend and use the administrator's uploaded image.
// Uploaded images are served by the NestJS backend from /uploads.
function getCategoryImage(image: string | null | undefined, categoryName: string) {
  if (image?.trim()) {
    if (/^https?:\/\//i.test(image)) return image
    return `http://localhost:3001${image.startsWith('/') ? image : `/${image}`}`
  }

  return (
    categoryImages[categoryName.toLowerCase()] ??
    'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600'
  )
}

const categoryItems = computed(() => {
  return categoryStore.categories.map(category => ({
    ...category,
    image: getCategoryImage(category.image, category.name),
    count: recipeStore.recipes.filter(
      recipe =>
        recipe.category.toLowerCase() === category.name.toLowerCase(),
    ).length,
  }))
})

// Category filtering
const categoryRecipes = computed(() => {
  return recipeStore.filteredRecipes
})

function selectCategory(category: string) {
  recipeStore.selectedCategory = category
}

function clearCategory() {
  recipeStore.selectedCategory = 'All'
}

// Collection popup
const showSaveMessage = ref(false)
const saveMessage = ref('')
const showCollectionModal = ref(false)
const selectedRecipeId = ref<number | null>(null)
const selectedCollectionId = ref<number | null>(null)

async function handleSaveRecipe(recipeId: number) {
  if (!authStore.isAuthenticated) {
    router.push('/login')
    return
  }

  try {
    // Refresh collections so the popup reflects the backend state.
    await collectionStore.fetchCollections()

    if (collectionStore.collections.length === 0) {
      saveMessage.value = 'Please create a collection first!'
      showSaveMessage.value = true
      return
    }

    selectedRecipeId.value = recipeId
    selectedCollectionId.value = null
    showCollectionModal.value = true
  } catch (error) {
    console.error('Failed to load collections:', error)
    saveMessage.value = 'Unable to load your collections. Please try again.'
    showSaveMessage.value = true
  }
}

async function confirmSaveRecipe() {
  if (
    selectedRecipeId.value === null ||
    selectedCollectionId.value === null
  ) {
    return
  }

  const collection = collectionStore.collections.find(
    item => item.id === selectedCollectionId.value,
  )

  if (!collection) return

  try {
    // Fetch the collection details, including its recipe relationships.
    const detailedCollection =
      await collectionStore.fetchCollectionById(collection.id)

    const alreadySaved = detailedCollection.recipes?.some(
      item => item.recipeId === selectedRecipeId.value,
    ) ?? false

    if (alreadySaved) {
      saveMessage.value = 'This recipe is already in this collection.'
    } else {
      await collectionStore.addRecipeToCollection(
        collection.id,
        selectedRecipeId.value,
      )

      saveMessage.value = `Recipe saved to ${collection.name}!`
    }

    showCollectionModal.value = false
    showSaveMessage.value = true
  } catch (error) {
    console.error('Failed to save recipe:', error)
    saveMessage.value = error instanceof Error
      ? error.message
      : 'Unable to save this recipe. Please try again.'
    showCollectionModal.value = false
    showSaveMessage.value = true
  }
}

function closeCollectionModal() {
  showCollectionModal.value = false
  selectedRecipeId.value = null
  selectedCollectionId.value = null
}
</script>


<template>
  <div class="home-page">

    <!-- Hero carousel -->
    <section class="hero">
      <img
        :key="currentSlide"
        class="hero-image"
        :src="activeSlide.image"
        alt="Fresh and delicious food"
      />

      <div class="hero-overlay"></div>

      <button
        class="hero-arrow hero-arrow-left"
        aria-label="Previous slide"
        @click="previousSlide"
      >
        ‹
      </button>

      <div :key="currentSlide" class="hero-content">
        <p class="hero-label">
          <span></span>
          {{ activeSlide.label }}
        </p>

        <h1>
          {{ activeSlide.title }}
          <br />
          <em>{{ activeSlide.subtitle }}</em>
        </h1>

        <p class="hero-description">
          {{ activeSlide.description }}
        </p>  </div>

      <button
        class="hero-arrow hero-arrow-right"
        aria-label="Next slide"
        @click="nextSlide"
      >
        ›
      </button>

      <div class="hero-dots">
        <button
          v-for="(slide, index) in slides"
          :key="slide.label"
          :class="{ active: currentSlide === index }"
          :aria-label="`Go to slide ${index + 1}`"
          @click="currentSlide = index"
        ></button>
      </div>
    </section>

    <!-- Search and Add Recipe -->
    <div class="search-actions">
      <div class="home-search-wrapper">
        <form class="recipe-search" @submit.prevent="handleHomeSearch">
          <span class="search-icon">⌕</span>

          <input
            v-model="homeSearchInput"
            type="text"
            placeholder="What would you like to cook today?"
            aria-label="Search recipes"
            autocomplete="off"
            @focus="showSearchDropdown = true"
          />

          <button
            v-if="homeSearchInput"
            type="button"
            class="search-clear"
            aria-label="Clear search input"
            @click="homeSearchInput = ''; submittedSearch = ''"
          >
            ×
          </button>

          <button type="submit" class="search-hint">
            Search
          </button>
        </form>

        <!-- Search Dropdown -->
        <div
          v-if="showSearchDropdown"
          class="home-search-dropdown"
        >
          <template v-if="!homeSearchInput.trim()">
            <div class="dropdown-heading">
              <span>Recent Searches</span>

              <button
                v-if="recentSearches.length"
                type="button"
                @mousedown.prevent
                @click="clearRecentSearches"
              >
                Clear
              </button>
            </div>

            <button
              v-for="keyword in recentSearches"
              :key="keyword"
              type="button"
              class="recent-search-item"
              @mousedown.prevent
              @click="applyRecentSearch(keyword)"
            >
              <span class="recent-search-icon">◷</span>
              <span>{{ keyword }}</span>
              <span class="dropdown-arrow">↗</span>
            </button>

            <p
              v-if="recentSearches.length === 0"
              class="dropdown-empty"
            >
              Your recent searches will appear here.
            </p>
          </template>

          <template v-else>
            <div class="dropdown-heading">
              <span>Recipe Suggestions</span>
              <span>{{ searchSuggestions.length }} found</span>
            </div>

            <button
              v-for="recipe in searchSuggestions"
              :key="recipe.id"
              type="button"
              class="recipe-suggestion"
              @mousedown.prevent
              @click="selectSuggestion(recipe.id)"
            >
              <img :src="resolveRecipeImage(recipe.image)" :alt="recipe.title" />

              <span class="suggestion-info">
                <strong>{{ recipe.title }}</strong>
                <small>{{ recipe.category }} · Recipe</small>
              </span>

              <span class="dropdown-arrow">↗</span>
            </button>

            <p
              v-if="searchSuggestions.length === 0"
              class="dropdown-empty"
            >
              No matching recipes found.
            </p>

            <button
              v-if="searchSuggestions.length > 0"
              type="button"
              class="view-all-suggestions"
              @mousedown.prevent
              @click="handleHomeSearch"
            >
              View all search results
            </button>
          </template>
        </div>
      </div>

      <RouterLink
        to="/add-recipe"
        class="add-recipe-home"
        aria-label="Add Recipe"
        title="Add Recipe"
      >
        +
      </RouterLink>
    </div>

    <!-- Click outside to close search -->
    <div
      v-if="showSearchDropdown"
      class="search-dropdown-backdrop"
      @click="showSearchDropdown = false"
    ></div>

    <!-- Search Results -->
    <section
      v-if="submittedSearch"
      id="search-results"
      class="section"
    >
      <div class="section-heading">
        <h2>Search Results</h2>
        <a href="#search-results">
          {{ searchResults.length }} found
        </a>
      </div>

      <div class="recipe-grid">
        <p v-if="searchResults.length === 0">
          No recipes found for "{{ submittedSearch }}".
        </p>

        <RecipeCard
          v-for="recipe in searchResults"
          :key="recipe.id"
          :recipe="recipe"
          @save="handleSaveRecipe"
        />
      </div>

      <button type="button" @click="clearSearch">
        Clear Search
      </button>
    </section>

    <!-- Explore by Cuisine -->
    <section id="categories" class="section">
      <div class="section-heading">
        <h2>Explore by Cuisine</h2>
      </div>

      <div class="category-list">
        <article
          v-for="category in categoryItems"
          :key="category.name"
          class="category-card"
          :class="{
            selected: recipeStore.selectedCategory === category.name
          }"
          role="button"
          tabindex="0"
          @click="selectCategory(category.name)"
          @keydown.enter="selectCategory(category.name)"
          @keydown.space.prevent="selectCategory(category.name)"
        >
          <div class="category-card-image">
            <img :src="category.image" :alt="`${category.name} food`" loading="lazy" />
            <span class="category-image-shade" aria-hidden="true"></span>
          </div>

          <div class="category-card-info">
            <h3>{{ category.name }}</h3>
            <p>{{ category.count }} {{ category.count === 1 ? 'recipe' : 'recipes' }}</p>
          </div>
        </article>
      </div>
    </section>

    <!-- Category Recipe Results -->
    <section
      v-if="recipeStore.selectedCategory !== 'All'"
      id="category-results"
      class="section category-results-section"
    >
      <div class="section-heading">
        <h2>{{ recipeStore.selectedCategory }} Recipes</h2>

        <button
          type="button"
          class="category-view-all"
          @click="clearCategory"
        >
        clear
        </button>
      </div>

      <div class="recipe-grid">
        <p v-if="categoryRecipes.length === 0">
          No {{ recipeStore.selectedCategory.toLowerCase() }} recipes found yet.
        </p>

        <RecipeCard
          v-for="recipe in categoryRecipes"
          :key="recipe.id"
          :recipe="recipe"
          @save="handleSaveRecipe"
        />
      </div>
    </section>

    <!-- Popular Recipes -->
    <section id="popular-recipes" class="section">
      <div class="section-heading">
        <h2>Popular Recipes</h2>
        <a href="#popular-recipes">View All</a>
      </div>

      <div class="recipe-grid">
        <div v-if="recipeStore.loading" class="loading-state">
          <div class="loading-spinner"></div>
          <p>Loading recipes...</p>
        </div>

        <div v-else-if="recipeStore.error" class="error-state">
          <p>{{ recipeStore.error }}</p>
          <button @click="recipeStore.fetchRecipes()">
            Try Again
          </button>
        </div>

        <p v-else-if="popularRecipes.length === 0">
          No popular recipes yet. Recipes will appear here after receiving reviews.
        </p>

        <RecipeCard
          v-else
          v-for="recipe in popularRecipes"
          :key="recipe.id"
          :recipe="recipe"
          @save="handleSaveRecipe"
        />
      </div>
    </section>

    <!-- Seasonal Picks -->
    <section id="seasonal" class="seasonal-section">
      <div class="section-heading">
        <h2>Seasonal Picks</h2>
        <p>Fresh inspiration for your next meal</p>
      </div>

      <div class="seasonal-grid">
        <RecipeCard
          v-for="recipe in recipeStore.recipes.slice(0, 2)"
          :key="recipe.id"
          :recipe="recipe"
          @save="handleSaveRecipe"
        />
      </div>
    </section>

    <!-- Choose Collection Popup -->
    <div
      v-if="showCollectionModal"
      class="save-popup-overlay"
      @click.self="closeCollectionModal"
    >
      <div class="save-popup-card collection-selection-card">
        <div class="save-popup-icon">♡</div>

        <h2>Save to Collection</h2>
        <p>Choose where you want to save this recipe.</p>

        <div class="collection-options">
          <label
            v-for="collection in collectionStore.collections"
            :key="collection.id"
            class="collection-option"
            :class="{
              selected: selectedCollectionId === collection.id
            }"
          >
            <input
              v-model="selectedCollectionId"
              type="radio"
              :value="collection.id"
              name="recipe-collection"
            />

            <span class="collection-option-icon">📁</span>

            <span class="collection-option-info">
              <strong>{{ collection.name }}</strong>
              <small>
                {{ collection._count?.recipes ?? 0 }} saved recipes
              </small>
            </span>
          </label>
        </div>

        <div class="collection-popup-actions">
          <button
            type="button"
            class="cancel-collection-button"
            @click="closeCollectionModal"
          >
            Cancel
          </button>

          <button
            type="button"
            class="confirm-collection-button"
            :disabled="selectedCollectionId === null"
            @click="confirmSaveRecipe"
          >
            Add to Collection
          </button>
        </div>
      </div>
    </div>

    <!-- Save Message Popup -->
    <div
      v-if="showSaveMessage"
      class="save-popup-overlay"
      @click.self="showSaveMessage = false"
    >
      <div class="save-popup-card">
        <div class="save-popup-icon">♡</div>

        <h2>Recipe Saved!</h2>
        <p>{{ saveMessage }}</p>

        <button @click="showSaveMessage = false">
          Okay
        </button>
      </div>
    </div>

  </div>
</template>
