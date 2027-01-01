<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import '../assets/styles/register.css'

const router = useRouter()
const authStore = useAuthStore()

const fullName = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const agreeToTerms = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

async function handleRegister() {
  errorMessage.value = ''
  successMessage.value = ''

  if (!fullName.value.trim()) {
    errorMessage.value = 'Please enter your full name.'
    return
  }

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match.'
    return
  }

  if (password.value.length < 8) {
    errorMessage.value = 'Password must contain at least 8 characters.'
    return
  }

  if (!agreeToTerms.value) {
    errorMessage.value = 'Please agree to the Terms and Conditions.'
    return
  }

  try {
    // Step 1: Create the account
    await authStore.register(
      fullName.value.trim(),
      email.value.trim(),
      password.value,
    )

    // Step 2: Automatically log in the new account
    const loggedIn = await authStore.login(
      email.value.trim(),
      password.value,
    )

    if (!loggedIn) {
      successMessage.value = 'Account created! Please log in.'
      await router.push('/login')
      return
    }

    // Step 3: Show success and open homepage
    successMessage.value = 'Account created successfully!'

    await router.push('/')
  } catch (error) {
    console.error('Registration failed:', error)

    errorMessage.value =
      error instanceof Error
        ? error.message
        : 'Unable to create account. Please try again.'
  }
}
</script>

<template>
  <main class="register-page">
    <div class="register-decoration" aria-hidden="true"></div>

    <section class="register-card" aria-labelledby="register-title">
      <div class="register-food-image">
        <img
          src="https://i.pinimg.com/1200x/8d/54/2a/8d542adb54c32191cedd748b8844beaf.jpg"
          alt="A delicious meal"
        />
        <div class="auth-image-caption">
          <span class="auth-image-kicker">JOIN TASTEIT</span>
          <p>Discover recipes. Share your favorites.</p>
        </div>
      </div>

      <div class="register-content">
        <span class="auth-eyebrow">A PLACE FOR FOOD LOVERS</span>
        <h1 id="register-title">Create your account</h1>
        <p class="register-subtitle">
          Join the Tasteit food community!
        </p>

        <form @submit.prevent="handleRegister">
          <label class="auth-field-label" for="register-name">
            Full name
          </label>
          <div class="register-input">
            <span aria-hidden="true">♙</span>
            <input
              id="register-name"
              v-model.trim="fullName"
              type="text"
              placeholder="Your full name"
              autocomplete="name"
              required
            />
          </div>

          <label class="auth-field-label" for="register-email">
            Email address
          </label>
          <div class="register-input">
            <span aria-hidden="true">✉</span>
            <input
              id="register-email"
              v-model.trim="email"
              type="email"
              placeholder="you@example.com"
              autocomplete="email"
              required
            />
          </div>

          <label class="auth-field-label" for="register-password">
            Password
          </label>
          <div class="register-input">
            <span aria-hidden="true">⌑</span>
            <input
              id="register-password"
              v-model="password"
              type="password"
              placeholder="At least 8 characters"
              minlength="8"
              autocomplete="new-password"
              required
            />
          </div>

          <label
            class="auth-field-label"
            for="register-confirm-password"
          >
            Confirm password
          </label>
          <div class="register-input">
            <span aria-hidden="true">⌑</span>
            <input
              id="register-confirm-password"
              v-model="confirmPassword"
              type="password"
              placeholder="Enter your password again"
              autocomplete="new-password"
              required
            />
          </div>

          <label class="register-terms">
            <input v-model="agreeToTerms" type="checkbox" />
            <span>I agree to the Terms and Conditions.</span>
          </label>

          <p
            v-if="errorMessage"
            class="form-message error"
            role="alert"
          >
            {{ errorMessage }}
          </p>

          <p
            v-if="successMessage"
            class="form-message success"
            role="status"
          >
            {{ successMessage }}
          </p>

          <button type="submit" class="register-submit">
            Create account
          </button>
        </form>

        <div class="register-divider">
          <span>Or sign up with</span>
        </div>

        <div class="register-social">
          <button type="button" class="social-button">
            Google
          </button>
          <button type="button" class="social-button">
            Facebook
          </button>
        </div>

        <p class="login-prompt">
          Already have an account?
          <RouterLink to="/login">Log in</RouterLink>
        </p>
      </div>
    </section>
  </main>
</template>