
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { http } from '../api/http'
import '../assets/styles/user-management.css'

type UserRole = 'user' | 'admin'

interface BackendUser {
  id: number
  name: string
  email: string
  role: 'USER' | 'ADMIN'
  avatar: string | null
  createdAt: string
}

interface UsersResponse {
  message: string
  users: BackendUser[]
}

interface User {
  id: number
  name: string
  email: string
  role: UserRole
  avatar?: string
}

const authStore = useAuthStore()

const users = ref<User[]>([])
const loading = ref(true)
const errorMessage = ref('')

const totalUsers = computed(() => users.value.length)

const regularUsers = computed(
  () => users.value.filter(user => user.role === 'user').length,
)

const adminUsers = computed(
  () => users.value.filter(user => user.role === 'admin').length,
)

async function fetchUsers() {
  loading.value = true
  errorMessage.value = ''

  try {
    if (!authStore.accessToken) {
      throw new Error('Please log in before accessing user management.')
    }

    const response = await http<UsersResponse>('/auth/users', {
      headers: {
        Authorization: `Bearer ${authStore.accessToken}`,
      },
    })

    users.value = response.users.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role === 'ADMIN' ? 'admin' : 'user',
      avatar: user.avatar ?? undefined,
    }))
  } catch (error) {
    console.error('Failed to fetch users:', error)
    errorMessage.value =
      error instanceof Error
        ? error.message
        : 'Unable to load registered users.'
  } finally {
    loading.value = false
  }
}

onMounted(fetchUsers)
</script>

<template>
  <main class="user-management-page">
    <header class="user-management-topbar">
      <div class="user-admin-brand">
        <span class="user-admin-mark">T</span>
        <div>
          <span class="user-admin-eyebrow">TASTEIT • ADMINISTRATION</span>
          <h1>User Management</h1>
          <p>Manage and view the people using your platform.</p>
        </div>
      </div>
    </header>

    <div class="user-management-content">
      <section class="user-management-header">
        <div>
          <p class="user-management-label">ADMINISTRATION</p>
          <h2>Manage Users</h2>
          <p>View registered accounts and their roles on Tasteit.</p>
        </div>

        <RouterLink to="/admin" class="user-back-dashboard">
          Back to Dashboard
        </RouterLink>
      </section>

      <p v-if="errorMessage" class="form-message error" role="alert">
        {{ errorMessage }}
      </p>

      <section class="user-statistics">
        <article class="user-stat-card user-stat-featured">
          <span class="user-stat-icon">♙</span>
          <h3>Total Users</h3>
          <p>{{ totalUsers }}</p>
        </article>

        <article class="user-stat-card">
          <span class="user-stat-icon">♧</span>
          <h3>Regular Users</h3>
          <p>{{ regularUsers }}</p>
        </article>

        <article class="user-stat-card">
          <span class="user-stat-icon">✦</span>
          <h3>Administrators</h3>
          <p>{{ adminUsers }}</p>
        </article>
      </section>

      <section class="registered-users-section">
        <div class="registered-users-heading">
          <div>
            <h2>Registered Accounts</h2>
            <p>Information about Tasteit members.</p>
          </div>
          <span>{{ totalUsers }} accounts</span>
        </div>

        <p v-if="loading">Loading registered users...</p>

        <div v-else-if="users.length" class="user-table-wrapper">
          <table class="user-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="user in users" :key="user.id">
                <td>
                  <div class="user-name-cell">
                    <img
                      v-if="user.avatar"
                      :src="user.avatar"
                      :alt="user.name"
                      class="user-avatar"
                    />
                    <div v-else class="user-avatar-placeholder">
                      {{ user.name.charAt(0).toUpperCase() }}
                    </div>

                    <span>{{ user.name }}</span>
                  </div>
                </td>

                <td>{{ user.email }}</td>

                <td>
                  <span
                    class="user-role"
                    :class="user.role === 'admin' ? 'admin-role' : 'regular-role'"
                  >
                    {{ user.role }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else-if="!loading && !errorMessage" class="empty-users">
          <h3>No registered users yet</h3>
          <p>New accounts will appear here after registration.</p>
        </div>
      </section>
    </div>
  </main>
</template>
