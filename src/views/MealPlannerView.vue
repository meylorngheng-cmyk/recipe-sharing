
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { useRecipeStore } from '../stores/recipeStore'
import { useMealPlanStore } from '../stores/mealPlanStore'
import type { MealType as ApiMealType } from '../models/MealPlan'
import { resolveRecipeImage } from '../data/images'
import '../assets/styles/meal-planner.css'

type MealType = 'breakfast' | 'lunch' | 'dinner'
type DayPlan = Partial<Record<MealType, number>>
type MealPlans = Record<string, DayPlan>

interface PlannerDay {
  key: string
  date: Date
  name: string
  dateNumber: number
  isToday: boolean
}

const authStore = useAuthStore()
const recipeStore = useRecipeStore()
const mealPlanStore = useMealPlanStore()
const router = useRouter()

const mealTypes: {
  key: MealType
  label: string
  icon: string
  description: string
}[] = [
  { key: 'breakfast', label: 'Breakfast', icon: '☀', description: 'A fresh start' },
  { key: 'lunch', label: 'Lunch', icon: '◒', description: 'Midday favourite' },
  { key: 'dinner', label: 'Dinner', icon: '☾', description: 'End the day well' },
]

const weekStart = ref(getMonday(new Date()))
const showRecipePicker = ref(false)
const selectedDayKey = ref('')
const selectedMeal = ref<MealType | ''>('')
const recipeSearch = ref('')
const actionError = ref('')
const savingMeal = ref(false)

function getMonday(date: Date): Date {
  const monday = new Date(date)
  monday.setHours(0, 0, 0, 0)

  const day = monday.getDay()
  monday.setDate(monday.getDate() - (day === 0 ? 6 : day - 1))

  return monday
}

function toDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function formatWeekRange(start: Date): string {
  const end = new Date(start)
  end.setDate(start.getDate() + 6)

  const sameMonth = start.getMonth() === end.getMonth()

  const startText = start.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })

  const endText = end.toLocaleDateString('en-US', {
    month: sameMonth ? undefined : 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return `${startText} – ${endText}`
}

// Convert the backend meal plans into the format used by the page.
const plans = computed<MealPlans>(() => {
  const result: MealPlans = {}

  for (const plan of mealPlanStore.allMealPlans) {
    const dateKey = plan.date.slice(0, 10)
    const mealKey = plan.mealType.toLowerCase() as MealType

    if (!result[dateKey]) {
      result[dateKey] = {}
    }

    result[dateKey][mealKey] = plan.recipeId
  }

  return result
})

const weekDays = computed<PlannerDay[]>(() => {
  const todayKey = toDateKey(new Date())

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart.value)
    date.setDate(weekStart.value.getDate() + index)

    const key = toDateKey(date)

    return {
      key,
      date,
      name: date.toLocaleDateString('en-US', {
        weekday: 'long',
      }),
      dateNumber: date.getDate(),
      isToday: key === todayKey,
    }
  })
})

const weekLabel = computed(() => formatWeekRange(weekStart.value))

const filteredRecipes = computed(() => {
  const query = recipeSearch.value.trim().toLowerCase()

  if (!query) return recipeStore.recipes

  return recipeStore.recipes.filter(recipe =>
    `${recipe.title} ${recipe.category} ${recipe.description}`
      .toLowerCase()
      .includes(query),
  )
})

const plannedMealCount = computed(() =>
  mealPlanStore.allMealPlans.length,
)

const currentWeekMealCount = computed(() => {
  return weekDays.value.reduce((total, day) => {
    return total +
      Object.values(plans.value[day.key] ?? {}).filter(Boolean).length
  }, 0)
})

const currentWeekProgress = computed(() =>
  Math.round((currentWeekMealCount.value / 21) * 100),
)

function getRecipe(recipeId: number) {
  return recipeStore.recipes.find(recipe => recipe.id === recipeId)
}

function requireLogin(): boolean {
  if (!authStore.currentUser) {
    router.push('/login')
    return false
  }

  return true
}

function toApiMealType(meal: MealType): ApiMealType {
  return meal.toUpperCase() as ApiMealType
}

function openRecipePicker(dayKey: string, meal: MealType) {
  if (!requireLogin()) return

  selectedDayKey.value = dayKey
  selectedMeal.value = meal
  recipeSearch.value = ''
  actionError.value = ''
  showRecipePicker.value = true
}

function openQuickPlanner() {
  if (!requireLogin()) return

  selectedDayKey.value = toDateKey(new Date())
  selectedMeal.value = ''
  recipeSearch.value = ''
  actionError.value = ''
  showRecipePicker.value = true
}

function closeRecipePicker() {
  showRecipePicker.value = false
  recipeSearch.value = ''
  actionError.value = ''
}

async function addRecipeToPlan(recipeId: number) {
  if (
    !requireLogin() ||
    !selectedDayKey.value ||
    !selectedMeal.value ||
    savingMeal.value
  ) {
    return
  }

  savingMeal.value = true
  actionError.value = ''

  try {
    const date = selectedDayKey.value
    const mealType = toApiMealType(selectedMeal.value)

    const existingPlan = mealPlanStore.getMealPlan(date, mealType)

    // Do nothing if the same recipe is already in this meal slot.
    if (existingPlan?.recipeId === recipeId) {
      closeRecipePicker()
      return
    }

    // Create the new plan first.
    const newPlan = await mealPlanStore.addMealPlan({
      recipeId,
      date,
      mealType,
    })

    // Remove the previous plan from the same slot, if one exists.
    if (existingPlan) {
      try {
        await mealPlanStore.deleteMealPlan(existingPlan.id)
      } catch (error) {
        console.error('Could not replace the previous meal:', error)
        actionError.value =
          'The new meal was added, but the previous meal could not be removed. Please refresh your planner.'
        return
      }
    }

    // Keep the newly created plan in the store.
    const newPlanIndex = mealPlanStore.allMealPlans.findIndex(
      item => item.id === newPlan.id,
    )

    if (newPlanIndex === -1) {
      mealPlanStore.allMealPlans.push(newPlan)
    }

    closeRecipePicker()
  } catch (error) {
    actionError.value =
      error instanceof Error
        ? error.message
        : 'Could not add this recipe to your meal plan.'
  } finally {
    savingMeal.value = false
  }
}

async function removeRecipe(dayKey: string, meal: MealType) {
  if (!requireLogin()) return

  actionError.value = ''

  const existingPlan = mealPlanStore.getMealPlan(
    dayKey,
    toApiMealType(meal),
  )

  if (!existingPlan) return

  try {
    await mealPlanStore.deleteMealPlan(existingPlan.id)
  } catch (error) {
    console.error('Could not remove meal:', error)
    actionError.value =
      error instanceof Error
        ? error.message
        : 'Could not remove this meal.'
  }
}

function changeWeek(amount: number) {
  const nextWeek = new Date(weekStart.value)
  nextWeek.setDate(nextWeek.getDate() + amount * 7)
  weekStart.value = nextWeek
}

function goToThisWeek() {
  weekStart.value = getMonday(new Date())
}

// Load backend meal plans when the signed-in account changes.
watch(
  () => authStore.currentUser?.email,
  async email => {
    showRecipePicker.value = false
    selectedDayKey.value = ''
    selectedMeal.value = ''
    recipeSearch.value = ''
    actionError.value = ''

    if (!email) {
      mealPlanStore.allMealPlans = []
      return
    }

    try {
      await mealPlanStore.fetchMealPlans()
    } catch (error) {
      console.error('Could not load meal plans:', error)
    }
  },
  { immediate: true },
)

onMounted(async () => {
  if (recipeStore.recipes.length === 0) {
    try {
      await recipeStore.fetchRecipes()
    } catch (error) {
      console.error('Could not load recipes:', error)
    }
  }
})
</script>

<template>
  <main class="meal-planner-page">
    <section class="meal-planner-shell">
      <section v-if="!authStore.currentUser" class="planner-guest-card">
        <div class="planner-brand-mark" aria-hidden="true">T</div>
        <span class="planner-eyebrow">A LITTLE MORE ORGANIZED</span>
        <h1>Make room for good food.</h1>
        <p>
          Sign in to build your weekly meal plan, bring your favourite recipes
          together, and make everyday cooking feel easier.
        </p>
        <RouterLink to="/login" class="planner-primary-button">
          Sign in to plan
        </RouterLink>
        <RouterLink to="/" class="planner-guest-link">
          Explore recipes <span aria-hidden="true">↗</span>
        </RouterLink>
      </section>

      <template v-else>
        <header class="planner-hero">
          <div class="planner-hero-copy">
            <div class="planner-brand-line">
              <span class="planner-brand-mark" aria-hidden="true">T</span>
              <span class="planner-eyebrow">
                TASTEIT · YOUR WEEK, WELL PLANNED
              </span>
            </div>
            <h1>Meal Planner</h1>
            <p>Plan ahead, eat well, and make every meal count.</p>
          </div>

          <div class="planner-hero-stat">
            <span class="stat-caption">YOUR WEEK AT A GLANCE</span>
            <div class="stat-number-row">
              <strong>{{ currentWeekMealCount }}</strong>
              <span> / 21 meals</span>
            </div>
            <div
              class="progress-track"
              aria-label="Weekly meal planning progress"
            >
              <span :style="{ width: `${currentWeekProgress}%` }"></span>
            </div>
            <small>{{ plannedMealCount }} meals in your full plan</small>
          </div>
        </header>

        <section class="planner-toolbar" aria-label="Week navigation">
          <div class="week-heading">
            <span class="toolbar-kicker">WEEKLY OVERVIEW</span>
            <h2>{{ weekLabel }}</h2>
          </div>

          <div class="week-controls">
            <button
              type="button"
              class="week-arrow"
              aria-label="Previous week"
              @click="changeWeek(-1)"
            >
              ‹
            </button>
            <button
              type="button"
              class="this-week-button"
              @click="goToThisWeek"
            >
              Today
            </button>
            <button
              type="button"
              class="week-arrow"
              aria-label="Next week"
              @click="changeWeek(1)"
            >
              ›
            </button>
          </div>
        </section>

        <p v-if="mealPlanStore.loading" class="picker-empty-state">
          Loading your meal plans...
        </p>

        <section class="planner-days">
          <article
            v-for="day in weekDays"
            :key="day.key"
            class="planner-day-card"
            :class="{ 'is-today': day.isToday }"
          >
            <header class="planner-day-heading">
              <div class="planner-day-date">
                <span class="planner-day-name">{{ day.name }}</span>
                <strong class="day-number">{{ day.dateNumber }}</strong>
              </div>

              <span v-if="day.isToday" class="today-pill">TODAY</span>
              <span v-else class="day-meal-count">
                {{ Object.values(plans[day.key] ?? {}).filter(Boolean).length }}/3
              </span>
            </header>

            <div class="meal-slots">
              <section
                v-for="meal in mealTypes"
                :key="meal.key"
                class="meal-slot"
              >
                <div class="meal-slot-label">
                  <span
                    class="meal-icon"
                    :class="`meal-icon-${meal.key}`"
                  >
                    {{ meal.icon }}
                  </span>
                  <span>{{ meal.label }}</span>
                </div>

                <div
                  v-if="
                    plans[day.key]?.[meal.key] &&
                    getRecipe(plans[day.key]![meal.key]!)
                  "
                  class="planned-recipe"
                >
                  <img
                    :src="
                      resolveRecipeImage(
                        getRecipe(plans[day.key]![meal.key]!)?.image ?? '',
                      )
                    "
                    :alt="
                      getRecipe(plans[day.key]![meal.key]!)?.title ??
                      'Planned recipe'
                    "
                  />

                  <div class="planned-recipe-info">
                    <strong>
                      {{ getRecipe(plans[day.key]![meal.key]!)?.title }}
                    </strong>
                    <span>
                      {{ getRecipe(plans[day.key]![meal.key]!)?.category }}
                    </span>
                  </div>

                  <button
                    type="button"
                    class="remove-meal-button"
                    :aria-label="`Remove ${meal.label} recipe`"
                    @click="removeRecipe(day.key, meal.key)"
                  >
                    ×
                  </button>
                </div>

                <button
                  v-else
                  type="button"
                  class="add-meal-button"
                  @click="openRecipePicker(day.key, meal.key)"
                >
                  <span class="add-meal-plus">+</span>
                  <span>Add a recipe</span>
                </button>
              </section>
            </div>
          </article>
        </section>

        <footer class="planner-footer">
          <p>
            <span class="save-indicator" aria-hidden="true"></span>
            Your plan is saved to your account.
          </p>

          <button
            type="button"
            class="footer-add-button"
            @click="openQuickPlanner"
          >
            <span aria-hidden="true">＋</span> Plan a meal
          </button>
        </footer>
      </template>
    </section>

    <div
      v-if="showRecipePicker && authStore.currentUser"
      class="recipe-picker-backdrop"
      @click.self="closeRecipePicker"
    >
      <section
        class="recipe-picker-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="recipe-picker-title"
      >
        <header class="picker-header">
          <div>
            <span class="planner-eyebrow">MAKE IT DELICIOUS</span>
            <h2 id="recipe-picker-title">
              {{
                selectedMeal
                  ? `Choose a ${selectedMeal} recipe`
                  : 'Add to your plan'
              }}
            </h2>
            <p>Pick a recipe and give it a place in your week.</p>
          </div>

          <button
            type="button"
            class="picker-close-button"
            aria-label="Close recipe picker"
            @click="closeRecipePicker"
          >
            ×
          </button>
        </header>

        <div class="planner-picker-fields">
          <label class="planner-date-field">
            <span class="field-caption">PLAN FOR</span>
            <input
              v-model="selectedDayKey"
              type="date"
              class="picker-select"
            />
          </label>
        </div>

        <div class="meal-choice-section">
          <span class="field-caption">CHOOSE A MEAL</span>

          <div class="meal-choice-grid">
            <button
              v-for="meal in mealTypes"
              :key="meal.key"
              type="button"
              class="meal-choice-button"
              :class="{ active: selectedMeal === meal.key }"
              @click="selectedMeal = meal.key"
            >
              <span class="meal-choice-icon">{{ meal.icon }}</span>
              <span class="meal-choice-text">
                <strong>{{ meal.label }}</strong>
                <small>{{ meal.description }}</small>
              </span>
              <span
                v-if="selectedMeal === meal.key"
                class="meal-choice-check"
              >
                ✓
              </span>
            </button>
          </div>
        </div>

        <div class="recipe-list-heading">
          <div>
            <span class="field-caption">FROM YOUR COLLECTION</span>
            <h3>Find your next meal</h3>
          </div>
          <span class="recipe-result-count">
            {{ filteredRecipes.length }} recipes
          </span>
        </div>

        <label class="recipe-search-wrap">
          <span class="search-symbol" aria-hidden="true">⌕</span>
          <input
            v-model="recipeSearch"
            class="recipe-search-input"
            type="search"
            placeholder="Search recipes or categories..."
          />
        </label>

        <p v-if="actionError" class="picker-empty-state">
          {{ actionError }}
        </p>

        <p v-if="!selectedMeal" class="picker-selection-hint">
          Choose Breakfast, Lunch, or Dinner to see recipes you can add.
        </p>

        <div
          v-if="recipeStore.loading"
          class="picker-empty-state"
        >
          Loading recipes...
        </div>

        <div
          v-else-if="recipeStore.error"
          class="picker-empty-state"
        >
          {{ recipeStore.error }}
        </div>

        <div
          v-else-if="selectedMeal && filteredRecipes.length"
          class="recipe-picker-list"
        >
          <button
            v-for="recipe in filteredRecipes"
            :key="recipe.id"
            type="button"
            class="recipe-picker-item"
            :disabled="!selectedMeal || !selectedDayKey || savingMeal"
            @click="addRecipeToPlan(recipe.id)"
          >
            <img
              :src="resolveRecipeImage(recipe.image)"
              :alt="recipe.title"
            />

            <span class="picker-recipe-info">
              <strong>{{ recipe.title }}</strong>
              <small>
                {{ recipe.category }}
                <span v-if="recipe.preparationTime">
                  · {{ recipe.preparationTime }} min
                </span>
              </small>
            </span>

            <span class="picker-add-icon">
              {{ savingMeal ? '...' : '＋' }}
            </span>
          </button>
        </div>

        <div
          v-else-if="selectedMeal"
          class="picker-empty-state"
        >
          <span class="empty-icon">♡</span>
          <strong>No recipes found</strong>
          <p>
            {{
              recipeStore.recipes.length
                ? 'Try another search or add a recipe to Tasteit first.'
                : 'Add your first recipe to start planning your meals.'
            }}
          </p>
        </div>
      </section>
    </div>
  </main>
</template>
