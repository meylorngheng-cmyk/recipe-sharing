
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import AdminDashboardView from '../views/AdminDashboardView.vue'

import HomeView from '../views/HomeView.vue'
import RecipeDetailView from '../views/RecipeDetailView.vue'
import AddRecipeView from '../views/AddRecipeView.vue'
import MyRecipesView from '../views/MyRecipesView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import ProfileView from '../views/ProfileView.vue'
import CollectionsView from '../views/CollectionsView.vue'
import EditRecipeView from '../views/EditRecipeView.vue'
import MyReviewsView from '../views/MyReviewsView.vue'
import NotFoundView from '../views/NotFoundView.vue'
import MealPlannerView from '../views/MealPlannerView.vue'
import SeasonalView from '../views/SeasonalView.vue'
import CategoryManagementView from '../views/CategoryManagementView.vue'
import RecipeManagementView from '../views/RecipeManagementView.vue'
import UserManagementView from '../views/UserManagementView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/recipes/:id',
      name: 'recipe-detail',
      component: RecipeDetailView,
    },
    {
      path: '/add-recipe',
      name: 'add-recipe',
      component: AddRecipeView,
    },
    {
      path: '/my-recipes',
      name: 'my-recipes',
      component: MyRecipesView,
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
    },
    {
      path: '/profile',
      name: 'profile',
      component: ProfileView,
    },
    {
      path: '/collections',
      name: 'collections',
      component: CollectionsView,
    },
    {
      path: '/my-reviews',
      name: 'my-reviews',
      component: MyReviewsView,
    },
    {
      path: '/plan',
      name: 'meal-planner',
      component: MealPlannerView,
    },
    {
      path: '/recipes/:id/edit',
      name: 'edit-recipe',
      component: EditRecipeView,
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView,
    },
    {
      path: '/seasonal',
      name: 'seasonal',
      component: SeasonalView,
    },
    {
      path: '/admin',
      name: 'admin-dashboard',
      component: AdminDashboardView,
      meta: { requiresAdmin: true },
    },
    {
      path: '/admin/categories',
      name: 'admin-categories',
      component: CategoryManagementView,
      meta: { requiresAdmin: true },
    },
    {
      path: '/admin/recipes',
      name: 'admin-recipes',
      component: RecipeManagementView,
      meta: { requiresAdmin: true },
    },
    {
      path: '/admin/users',
      name: 'admin-users',
      component: UserManagementView,
      meta: { requiresAdmin: true },
    },
  ],
})


router.beforeEach(async (to) => {
  const authStore = useAuthStore()

  // Restore the user from the backend if a token exists.
  if (authStore.accessToken && !authStore.currentUser) {
    const restored = await authStore.fetchProfile()

    if (!restored) {
      return {
        name: 'login',
        query: { redirect: to.fullPath },
      }
    }
  }

  const requiresAuth = [
    'profile',
    'my-recipes',
    'add-recipe',
    'collections',
    'my-reviews',
    'meal-planner',
    'edit-recipe',
  ].includes(String(to.name))

  if (requiresAuth && !authStore.isAuthenticated) {
    return {
      name: 'login',
      query: { redirect: to.fullPath },
    }
  }

  // Protect all admin pages.
  if (to.meta.requiresAdmin) {
    if (!authStore.isAuthenticated) {
      return {
        name: 'login',
        query: { redirect: to.fullPath },
      }
    }

    if (!authStore.isAdmin) {
      return '/'
    }
  }

  // Redirect authenticated users away from login/register.
  if (
    authStore.isAuthenticated &&
    (to.name === 'login' || to.name === 'register')
  ) {
    return '/'
  }

  return true
})

export default router
