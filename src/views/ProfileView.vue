<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import '../assets/styles/profile.css'

const router = useRouter()
const authStore = useAuthStore()

const showEditPanel = ref(false)
const name = ref(authStore.currentUser?.name ?? '')
const avatar = ref<string | null>(authStore.currentUser?.avatar ?? null)

const errorMessage = ref('')
const successMessage = ref('')

function requireLogin(): boolean {
  if (!authStore.currentUser) {
    router.push('/login')
    return false
  }

  return true
}

function openEditPanel() {
  if (!requireLogin()) return

  name.value = authStore.currentUser?.name ?? ''
  avatar.value = authStore.currentUser?.avatar ?? null
  errorMessage.value = ''
  successMessage.value = ''
  showEditPanel.value = true
}

function cancelEdit() {
  showEditPanel.value = false
  errorMessage.value = ''
}

function handleImageChange(event: Event) {
  if (!requireLogin()) return

  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  errorMessage.value = ''

  if (!file) return

  if (!file.type.startsWith('image/')) {
    errorMessage.value = 'Please select an image.'
    input.value = ''
    return
  }

  if (file.size > 2 * 1024 * 1024) {
    errorMessage.value = 'Image must be smaller than 2MB.'
    input.value = ''
    return
  }

  const reader = new FileReader()

  reader.onload = () => {
    if (typeof reader.result === 'string') {
      avatar.value = reader.result
    }
  }

  reader.readAsDataURL(file)
}

function removeAvatar() {
  if (!requireLogin()) return
  avatar.value = null
}

function handleSaveProfile() {
  if (!requireLogin()) return

  const trimmedName = name.value.trim()
  errorMessage.value = ''
  successMessage.value = ''

  if (!trimmedName) {
    errorMessage.value = 'Please enter your full name.'
    return
  }

  try {
    authStore.updateProfile(trimmedName, avatar.value)
    name.value = authStore.currentUser?.name ?? ''
    avatar.value = authStore.currentUser?.avatar ?? null
    showEditPanel.value = false
    successMessage.value = 'Profile updated successfully!'
  } catch (error) {
    console.error('Profile update failed:', error)
    errorMessage.value = 'Unable to save your profile. Please try again.'
  }
}

function handleLogout() {
  if (!requireLogin()) return
  authStore.logout()
  router.push('/')
}
</script>

<template>
  <main class="profile-page">
    <!-- Guest View -->
    <section v-if="!authStore.isAuthenticated" class="profile-card profile-guest-card">
      <div class="profile-cover">
        <span class="cover-label">TASTEIT</span>
        <span class="cover-decoration" aria-hidden="true">♡</span>
      </div>

      <div class="profile-guest-content">
        <div class="profile-guest-icon" aria-hidden="true">♡</div>
        <span class="profile-label">YOUR PERSONAL SPACE</span>
        <h1>Your Tasteit Profile</h1>
        <p>Sign in to manage your profile, recipes, reviews, and personal collections.</p>

        <div class="profile-guest-actions">
          <RouterLink to="/login" class="profile-primary-button">Log In</RouterLink>
          <RouterLink to="/register" class="profile-secondary-button">Create Account</RouterLink>
        </div>

        <RouterLink to="/" class="profile-text-link">← Explore Recipes</RouterLink>
      </div>
    </section>

    <!-- Logged-in User View -->
    <section v-else class="profile-card">
      <div class="profile-cover">
        <span class="cover-label">TASTEIT</span>
        <span class="cover-decoration" aria-hidden="true">♡</span>
      </div>

      <div class="profile-content">
        <div class="profile-header">
          <div class="profile-avatar-large">
            <img
              v-if="authStore.currentUser?.avatar"
              :src="authStore.currentUser.avatar"
              alt="Profile picture"
            />
            <span v-else>
              {{ authStore.currentUser?.name?.charAt(0).toUpperCase() || '?' }}
            </span>
          </div>

          <div class="profile-heading">
            <span class="profile-label">YOUR PROFILE</span>
            <h1>{{ authStore.currentUser?.name }}</h1>
            <p>{{ authStore.currentUser?.email }}</p>
          </div>

          <div class="profile-top-actions">
            <button
              type="button"
              class="edit-profile-button"
              @click="openEditPanel"
            >
              <span aria-hidden="true">✎</span>
              Edit Profile
            </button>
          </div>
        </div>

        <p v-if="successMessage" class="profile-success" role="status">
          {{ successMessage }}
        </p>

        <!-- Edit Profile Panel -->
        <section v-if="showEditPanel" class="edit-profile-panel">
          <div class="edit-panel-heading">
            <div>
              <h2>Edit Your Profile</h2>
              <p>Update your personal information.</p>
            </div>

            <button
              type="button"
              class="close-edit-button"
              aria-label="Close edit profile"
              @click="cancelEdit"
            >
              ×
            </button>
          </div>

          <div class="avatar-upload-section">
            <div class="avatar-preview">
              <img v-if="avatar" :src="avatar" alt="Avatar preview" />
              <span v-else>{{ name.charAt(0).toUpperCase() || '?' }}</span>
            </div>

            <div class="avatar-upload-details">
              <h3>Profile Photo</h3>
              <p>Choose a photo to personalize your account.</p>

              <label for="avatar-input" class="upload-avatar-button">
                Upload Photo
              </label>

              <input
                id="avatar-input"
                type="file"
                accept="image/*"
                hidden
                @change="handleImageChange"
              />

              <button
                v-if="avatar"
                type="button"
                class="remove-avatar-button"
                @click="removeAvatar"
              >
                Remove Photo
              </button>

              <small>JPG, PNG or other image formats. Maximum 2MB.</small>
            </div>
          </div>

          <div class="profile-name-section">
            <label for="profile-name">Full Name</label>
            <input
              id="profile-name"
              v-model="name"
              type="text"
              placeholder="Enter your full name"
            />
          </div>

          <div class="profile-info-item">
            <span>Email Address</span>
            <strong>{{ authStore.currentUser?.email }}</strong>
          </div>

          <p v-if="errorMessage" class="profile-error" role="alert">
            {{ errorMessage }}
          </p>

          <div class="edit-panel-actions">
            <button type="button" class="cancel-edit-button" @click="cancelEdit">
              Cancel
            </button>
            <button type="button" class="save-profile-button" @click="handleSaveProfile">
              Save Changes
            </button>
          </div>
        </section>

        <!-- User Dashboard -->
        <section v-if="!authStore.isAdmin" class="profile-dashboard">
          <div class="dashboard-heading">
            <div>
              <span class="profile-label">YOUR TASTEIT SPACE</span>
              <h2>Your Cooking Journey</h2>
              <p>Everything you need to manage your cooking activity.</p>
            </div>
          </div>

          <div class="profile-menu-grid">
            <RouterLink to="/my-recipes" class="profile-menu-card">
              <div class="menu-icon" aria-hidden="true">♨</div>
              <div class="menu-card-text">
                <h3>My Recipes</h3>
                <p>Manage the recipes you have created.</p>
              </div>
              <span class="menu-arrow" aria-hidden="true">→</span>
            </RouterLink>

            <RouterLink to="/my-reviews" class="profile-menu-card">
              <div class="menu-icon" aria-hidden="true">★</div>
              <div class="menu-card-text">
                <h3>My Reviews</h3>
                <p>View your ratings and comments.</p>
              </div>
              <span class="menu-arrow" aria-hidden="true">→</span>
            </RouterLink>

            <RouterLink to="/collections" class="profile-menu-card">
              <div class="menu-icon" aria-hidden="true">♡</div>
              <div class="menu-card-text">
                <h3>Collections</h3>
                <p>Find your saved favorite recipes.</p>
              </div>
              <span class="menu-arrow" aria-hidden="true">→</span>
            </RouterLink>

            <RouterLink to="/add-recipe" class="profile-menu-card add-recipe-card">
              <div class="menu-icon" aria-hidden="true">+</div>
              <div class="menu-card-text">
                <h3>Add Recipe</h3>
                <p>Share a delicious recipe with everyone.</p>
              </div>
              <span class="menu-arrow" aria-hidden="true">→</span>
            </RouterLink>
          </div>
        </section>

        <!-- Admin Control Center -->
        <section v-if="authStore.isAdmin" class="profile-dashboard admin-control-section">
          <div class="dashboard-heading">
            <div>
              <span class="profile-label">ADMINISTRATION</span>
              <h2>Admin Control Center</h2>
              <p>Manage your Tasteit platform.</p>
            </div>
          </div>

          <div class="profile-menu-grid admin-menu-grid">
            <RouterLink to="/admin" class="profile-menu-card admin-menu-card">
              <div class="menu-icon" aria-hidden="true">⚙</div>
              <div class="menu-card-text">
                <h3>Admin Dashboard</h3>
                <p>Access your administration dashboard.</p>
              </div>
              <span class="menu-arrow" aria-hidden="true">→</span>
            </RouterLink>
          </div>
        </section>

        <!-- Account Settings -->
        <section class="profile-account-section">
          <div>
            <h2>Account Settings</h2>
            <p>Manage your Tasteit account.</p>
          </div>

          <button type="button" class="logout-button" @click="handleLogout">
            Log Out
          </button>
        </section>
      </div>
    </section>
  </main>
</template>
