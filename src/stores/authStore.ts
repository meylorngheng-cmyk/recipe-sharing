
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { http } from '../api/http'

type UserRole = 'user' | 'admin'

interface User {
  id: number
  name: string
  email: string
  avatar?: string
  role: UserRole
}

interface BackendUser {
  id: number
  name: string
  email: string
  role: 'USER' | 'ADMIN'
  avatar?: string | null
}

interface AuthResponse {
  message: string
  accessToken: string
  user: BackendUser
}

interface ProfileResponse {
  message: string
  user: BackendUser
}

function loadCurrentUser(): User | null {
  try {
    const savedUser = localStorage.getItem('tasteit_current_user')
    return savedUser ? JSON.parse(savedUser) as User : null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const currentUser = ref<User | null>(loadCurrentUser())
  const accessToken = ref(localStorage.getItem('tasteit_access_token') ?? '')

  const isAuthenticated = computed(
    () => currentUser.value !== null && accessToken.value !== '',
  )

  const isAdmin = computed(() => currentUser.value?.role === 'admin')

  function saveCurrentUser() {
    if (currentUser.value) {
      localStorage.setItem(
        'tasteit_current_user',
        JSON.stringify(currentUser.value),
      )
    }
  }

  async function register(name: string, email: string, password: string) {
    return http('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    })
  }

  async function login(email: string, password: string): Promise<boolean> {
    try {
      const response = await http<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })

      accessToken.value = response.accessToken

      currentUser.value = {
        id: response.user.id,
        name: response.user.name,
        email: response.user.email,
        role: response.user.role === 'ADMIN' ? 'admin' : 'user',
        avatar: response.user.avatar ?? undefined,
      }

      localStorage.setItem('tasteit_access_token', response.accessToken)
      saveCurrentUser()

      return true
    } catch (error) {
      console.error('Login failed:', error)
      return false
    }
  }

  async function fetchProfile(): Promise<boolean> {
    if (!accessToken.value) return false

    try {
      const response = await http<ProfileResponse>('/auth/profile', {
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
      })

      currentUser.value = {
        id: response.user.id,
        name: response.user.name,
        email: response.user.email,
        role: response.user.role === 'ADMIN' ? 'admin' : 'user',
        avatar: response.user.avatar ?? undefined,
      }

      saveCurrentUser()
      return true
    } catch (error) {
      console.error('Profile retrieval failed:', error)
      logout()
      return false
    }
  }

  async function updateProfile(
    name: string,
    avatar: string | null,
  ): Promise<void> {
    if (!accessToken.value) {
      throw new Error('Please log in before updating your profile.')
    }

    const response = await http<ProfileResponse>('/auth/profile', {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
      },
      body: JSON.stringify({
        name,
        avatar,
      }),
    })

    currentUser.value = {
      id: response.user.id,
      name: response.user.name,
      email: response.user.email,
      role: response.user.role === 'ADMIN' ? 'admin' : 'user',
      avatar: response.user.avatar ?? undefined,
    }

    saveCurrentUser()
  }

  function logout() {
    currentUser.value = null
    accessToken.value = ''

    localStorage.removeItem('tasteit_current_user')
    localStorage.removeItem('tasteit_access_token')
  }

  return {
    currentUser,
    accessToken,
    isAuthenticated,
    isAdmin,
    register,
    login,
    fetchProfile,
    updateProfile,
    logout,
  }
})
