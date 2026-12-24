
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

type UserRole = 'user' | 'admin'

interface User {
  name: string
  email: string
  avatar?: string
  role: UserRole
}

interface Account extends User {
  password: string
}

function loadAccounts(): Account[] {
  try {
    const savedAccounts = localStorage.getItem('tasteit_accounts')

    if (!savedAccounts) return []

    const parsedAccounts = JSON.parse(savedAccounts) as Partial<Account>[]

    // Older accounts automatically become normal users.
    return parsedAccounts.map(account => ({
      ...account,
      role: account.role === 'admin' ? 'admin' : 'user',
    })) as Account[]
  } catch {
    return []
  }
}

function loadCurrentUser(): User | null {
  try {
    const savedUser = localStorage.getItem('tasteit_current_user')

    if (!savedUser) return null

    const user = JSON.parse(savedUser) as Partial<User>

    return {
      name: user.name ?? '',
      email: user.email ?? '',
      avatar: user.avatar,
      role: user.role === 'admin' ? 'admin' : 'user',
    }
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const currentUser = ref<User | null>(loadCurrentUser())
  const accounts = ref<Account[]>(loadAccounts())
  const users = computed(() =>
  accounts.value.map(account => ({
    name: account.name,
    email: account.email,
    avatar: account.avatar,
    role: account.role,
  })),
)

  const isAuthenticated = computed(() => currentUser.value !== null)

  const isAdmin = computed(
    () => currentUser.value?.role === 'admin',
  )

  function saveAccounts() {
    localStorage.setItem('tasteit_accounts', JSON.stringify(accounts.value))
  }

  function saveCurrentUser() {
    if (currentUser.value) {
      localStorage.setItem(
        'tasteit_current_user',
        JSON.stringify(currentUser.value),
      )
    } else {
      localStorage.removeItem('tasteit_current_user')
    }
  }

  function register(
    name: string,
    email: string,
    password: string,
  ): boolean {
    const normalizedEmail = email.trim().toLowerCase()

    const existingAccount = accounts.value.find(
      account => account.email.toLowerCase() === normalizedEmail,
    )

    if (existingAccount) return false

    const newAccount: Account = {
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'user',
    }

    accounts.value.push(newAccount)
    saveAccounts()

    currentUser.value = {
      name: newAccount.name,
      email: newAccount.email,
      role: newAccount.role,
    }

    saveCurrentUser()
    return true
  }

  function login(email: string, password: string): boolean {
    const normalizedEmail = email.trim().toLowerCase()

    const account = accounts.value.find(
      item =>
        item.email.toLowerCase() === normalizedEmail &&
        item.password === password,
    )

    if (!account) return false

    currentUser.value = {
      name: account.name,
      email: account.email,
      avatar: account.avatar,
      role: account.role,
    }

    saveCurrentUser()
    return true
  }

  function updateProfile(name: string, avatar: string | null) {
    const user = currentUser.value

    if (!user) {
      throw new Error('Please log in before updating your profile.')
    }

    const trimmedName = name.trim()

    if (!trimmedName) {
      throw new Error('Name cannot be empty.')
    }

    const account = accounts.value.find(
      item => item.email.toLowerCase() === user.email.toLowerCase(),
    )

    if (!account) {
      throw new Error('Account not found.')
    }

    account.name = trimmedName
    account.avatar = avatar ?? undefined

    currentUser.value = {
      name: trimmedName,
      email: account.email,
      avatar: account.avatar,
      role: account.role,
    }

    saveAccounts()
    saveCurrentUser()
  }

  function logout() {
    currentUser.value = null
    saveCurrentUser()
  }

  return {
  currentUser,
  accounts,
  users,
  isAuthenticated,
  isAdmin,
  register,
  login,
  updateProfile,
  logout,
}
})
