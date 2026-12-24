
<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useAuthStore } from '../stores/authStore'
import { useRecipeStore } from '../stores/recipeStore'
import { useCategoryStore } from '../stores/categoryStore'
import { useRouter, RouterLink } from 'vue-router'
import { resolveRecipeImage } from '../data/images'
import '../assets/styles/admin-dashboard.css'

const authStore = useAuthStore()
const recipeStore = useRecipeStore()
const categoryStore = useCategoryStore()
const router = useRouter()

onMounted(async () => {
  await Promise.all([
    recipeStore.fetchRecipes(),
    categoryStore.fetchCategories(),
  ])
})

// Dashboard statistics
const contributorCount = computed(() => {
  const authors = recipeStore.recipes
    .map(recipe => recipe.author.trim().toLowerCase())
    .filter(Boolean)

  return new Set(authors).size
})

const averageCookingTime = computed(() => {
  const recipes = recipeStore.recipes

  if (recipes.length === 0) return 0

  const totalTime = recipes.reduce(
    (total, recipe) =>
      total + recipe.preparationTime + recipe.cookingTime,
    0,
  )

  return Math.round(totalTime / recipes.length)
})

// Count recipes in each category
const categoryStats = computed(() => {
  const counts = categoryStore.categories.map(category => ({
    name: category.name,
    count: recipeStore.recipes.filter(
      recipe => recipe.category === category.name,
    ).length,
  }))

  const maxCount = Math.max(
    1,
    ...counts.map(category => category.count),
  )

  return counts.map(category => ({
    ...category,
    percentage: (category.count / maxCount) * 100,
  }))
})

// Show the latest recipes first (using their IDs)
const recentRecipes = computed(() => {
  return [...recipeStore.recipes]
    .sort((a, b) => b.id - a.id)
    .slice(0, 4)
})

function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<template>
  <div class="admin-layout">

    <!-- Sidebar -->
    <aside class="admin-sidebar">
      <div class="sidebar-brand">
        <span class="brand-icon">T</span>
        <h2>Tasteit</h2>
      </div>

      <p class="sidebar-label">MAIN MENU</p>

      <nav class="sidebar-nav">
        <RouterLink
          to="/admin"
          class="sidebar-link"
          exact-active-class="active"
        >
          <span>▦</span>
          Dashboard
        </RouterLink>

        <RouterLink
          to="/admin/recipes"
          class="sidebar-link"
        >
          <span>♨</span>
          Recipe Management
        </RouterLink>

        <RouterLink
          to="/admin/categories"
          class="sidebar-link"
        >
          <span>▤</span>
          Category Management
        </RouterLink>

        <RouterLink
            to="/admin/users"
            class="sidebar-link"
            >
            <span>♙</span>
            User Management
         </RouterLink>

        <RouterLink to="/" class="sidebar-link">
          <span>⌂</span>
          View Website
        </RouterLink>


      </nav>

      <div class="sidebar-bottom">
        <button
          class="sidebar-logout"
          type="button"
          @click="handleLogout"
        >
          <span>↪</span>
          Logout
        </button>
      </div>
    </aside>

    <!-- Main Dashboard -->
    <main class="admin-main">

      <!-- Header -->
      <header class="admin-topbar">
        <div>
          <span class="topbar-label">ADMINISTRATION</span>
          <h1>Dashboard Overview</h1>
        </div>

        <div class="admin-user">
          <div class="user-avatar">
            {{ authStore.currentUser?.name?.charAt(0).toUpperCase() }}
          </div>

          <div>
            <strong>{{ authStore.currentUser?.name }}</strong>
            <span>Administrator</span>
          </div>
        </div>
      </header>

      <!-- Welcome -->
      <section class="admin-welcome">
        <div>
          <h2>Welcome back, {{ authStore.currentUser?.name }}!</h2>
          <p>Here's what's happening on your Tasteit platform.</p>
        </div>

        <span class="welcome-icon">✦</span>
      </section>

      <!-- Statistics -->
      <section class="dashboard-stats">

        <article class="stat-card featured-stat">
          <div class="stat-heading">
            <span class="stat-icon">♨</span>
            <span>CONTENT</span>
          </div>

          <h3>{{ recipeStore.recipes.length }}</h3>
          <p>Published Recipes</p>
        </article>

        <article class="stat-card">
          <div class="stat-heading">
            <span class="stat-icon">▤</span>
            <span>ORGANIZATION</span>
          </div>

          <h3>{{ categoryStore.categories.length }}</h3>
          <p>Recipe Categories</p>
        </article>

        <article class="stat-card">
          <div class="stat-heading">
            <span class="stat-icon">♙</span>
            <span>COMMUNITY</span>
          </div>

          <h3>{{ contributorCount }}</h3>
          <p>Recipe Contributors</p>
        </article>

        <article class="stat-card">
          <div class="stat-heading">
            <span class="stat-icon">◷</span>
            <span>COOKING</span>
          </div>

          <h3>{{ averageCookingTime }}<small> min</small></h3>
          <p>Average Recipe Time</p>
        </article>

      </section>

      <!-- Analytics -->
      <section class="dashboard-content-grid">

        <article class="dashboard-panel analytics-panel">
          <div class="panel-heading">
            <div>
              <h2>Recipe Analytics</h2>
              <p>Recipes organized by category.</p>
            </div>

            <span class="panel-label">CATEGORIES</span>
          </div>

          <div
            v-if="categoryStore.loading || recipeStore.loading"
            class="dashboard-empty"
          >
            Loading analytics...
          </div>

          <div
            v-else-if="categoryStats.length === 0"
            class="dashboard-empty"
          >
            No categories available yet.
          </div>

          <div v-else class="category-chart">
            <div
              v-for="category in categoryStats"
              :key="category.name"
              class="category-chart-row"
            >
              <div class="category-chart-label">
                <span>{{ category.name }}</span>
                <strong>{{ category.count }}</strong>
              </div>

              <div class="category-bar-track">
                <div
                  class="category-bar-fill"
                  :style="{ width: `${category.percentage}%` }"
                ></div>
              </div>
            </div>
          </div>
        </article>

        <!-- Popular Recipe Preview -->
        <article class="dashboard-panel popular-panel">
          <div class="panel-heading">
            <div>
              <h2>Recipe Collection</h2>
              <p>Explore your published recipes.</p>
            </div>
          </div>

          <div class="collection-highlight">
            <span class="collection-icon">✦</span>

            <div>
              <strong>{{ recipeStore.recipes.length }} recipes</strong>
              <p>Available on Tasteit</p>
            </div>
          </div>

          <RouterLink
            to="/admin/recipes"
            class="panel-link"
          >
            Explore all recipes
            <span>→</span>
          </RouterLink>
        </article>

      </section>

      <!-- Recently Added Recipes -->
      <section class="dashboard-panel recent-panel">

        <div class="panel-heading">
          <div>
            <h2>Recently Added Recipes</h2>
            <p>The latest recipes shared on Tasteit.</p>
          </div>

          <RouterLink
            to="/admin/recipes"
            class="view-all-link"
          >
            View All →
          </RouterLink>
        </div>

        <div
          v-if="recipeStore.loading"
          class="dashboard-empty"
        >
          Loading recipes...
        </div>

        <div
          v-else-if="recentRecipes.length === 0"
          class="dashboard-empty"
        >
          No recipes have been published yet.
        </div>

        <div v-else class="recent-recipe-grid">

          <article
            v-for="recipe in recentRecipes"
            :key="recipe.id"
            class="recent-recipe-card"
          >
            <img
            :src="resolveRecipeImage(recipe.image)"
            :alt="recipe.title"
            class="recent-recipe-image"
            />

            <div class="recent-recipe-info">
              <span>{{ recipe.category }}</span>
              <h3>{{ recipe.title }}</h3>
              <p>By {{ recipe.author }}</p>
            </div>
          </article>

        </div>
      </section>

      <!-- Quick Access -->
      <section class="quick-access">
        <div>
          <span class="topbar-label">QUICK ACCESS</span>
          <h2>Manage Your Platform</h2>
        </div>

        <div class="quick-access-links">
            <RouterLink to="/admin/recipes">
                ♨ Recipe Management →
            </RouterLink>

            <RouterLink to="/admin/categories">
                ▤ Category Management →
            </RouterLink>

            <RouterLink to="/admin/users">
                ♙ User Management →
            </RouterLink>
        </div>
      </section>

    </main>
  </div>
</template>
