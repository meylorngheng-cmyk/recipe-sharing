import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import type {
  MealPlan,
  MealType,
  CreateMealPlanDto,
  UpdateMealPlanDto,
} from '../models/MealPlan'

import {
  getMealPlans,
  getMealPlanById,
  createMealPlan as postMealPlan,
  updateMealPlan as patchMealPlan,
  deleteMealPlan as removeMealPlan,
} from '../api/mealPlans'

export const useMealPlanStore = defineStore('mealPlan', () => {
  const allMealPlans = ref<MealPlan[]>([])
  const loading = ref(false)
  const error = ref('')

  const mealPlans = computed(() => allMealPlans.value)

  async function fetchMealPlans() {
    loading.value = true
    error.value = ''

    try {
      allMealPlans.value = await getMealPlans()
    } catch (err) {
      error.value =
        err instanceof Error
          ? err.message
          : 'Failed to load meal plans.'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchMealPlanById(id: number) {
    const mealPlan = await getMealPlanById(id)

    const index = allMealPlans.value.findIndex(
      item => item.id === id,
    )

    if (index === -1) {
      allMealPlans.value.push(mealPlan)
    } else {
      allMealPlans.value[index] = mealPlan
    }

    return mealPlan
  }

  async function addMealPlan(data: CreateMealPlanDto) {
    const created = await postMealPlan(data)
    allMealPlans.value.push(created)
    return created
  }

  async function updateMealPlan(
    id: number,
    data: UpdateMealPlanDto,
  ) {
    const updated = await patchMealPlan(id, data)

    const index = allMealPlans.value.findIndex(
      item => item.id === id,
    )

    if (index !== -1) {
      allMealPlans.value[index] = updated
    }

    return updated
  }

  async function deleteMealPlan(id: number) {
    await removeMealPlan(id)

    allMealPlans.value = allMealPlans.value.filter(
      item => item.id !== id,
    )
  }

  function getMealPlan(
    date: string,
    mealType: MealType,
  ) {
    return allMealPlans.value.find(item => {
      return (
        item.date.slice(0, 10) === date &&
        item.mealType === mealType
      )
    })
  }

  return {
    mealPlans,
    allMealPlans,
    loading,
    error,
    fetchMealPlans,
    fetchMealPlanById,
    addMealPlan,
    updateMealPlan,
    deleteMealPlan,
    getMealPlan,
  }
})