<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import '../assets/styles/login.css'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const errorMessage = ref('')
const successMessage = ref('')

async function handleLogin() {
  errorMessage.value = ''
  successMessage.value = ''

  if (!email.value || !password.value) {
    errorMessage.value = 'Please enter your email and password.'
    return
  }

  try {
    const loggedIn = await authStore.login(
      email.value.trim(),
      password.value,
    )

    if (!loggedIn) {
      errorMessage.value = 'Incorrect email or password.'
      return
    }

    successMessage.value = 'Login successful!'

    // Redirect to the page the user originally requested
    const redirect = route.query.redirect

    if (authStore.isAdmin) {
      await router.push('/admin')
    } else if (typeof redirect === 'string') {
      await router.push(redirect)
    } else {
      await router.push('/')
    }
  } catch (error) {
    console.error('Login error:', error)
    errorMessage.value = 'Unable to log in. Please try again.'
  }
}
</script>

<template>
  <main class="login-page">
    <div class="login-decoration" aria-hidden="true"></div>

    <section class="login-card" aria-labelledby="login-title">
      <div class="login-food-image">
        <img
          src="https://i.pinimg.com/1200x/8d/54/2a/8d542adb54c32191cedd748b8844beaf.jpg"
          alt="A delicious meal"
        />
        <div class="auth-image-caption">
          <span class="auth-image-kicker">WELCOME BACK</span>
          <p>Good food is better when shared.</p>
        </div>
      </div>

      <div class="login-content">
        <span class="auth-eyebrow">TASTEIT COMMUNITY</span>

        <h1 id="login-title">Welcome back</h1>

        <p class="login-subtitle">
          Sign in to continue exploring and sharing recipes.
        </p>

        <form @submit.prevent="handleLogin">
          <label class="auth-field-label" for="login-email">
            Email address
          </label>

          <div class="login-input">
            <span class="input-icon" aria-hidden="true">✉</span>
            <input
              id="login-email"
              v-model.trim="email"
              type="email"
              placeholder="you@example.com"
              autocomplete="email"
              required
            />
          </div>

          <label class="auth-field-label" for="login-password">
            Password
          </label>

          <div class="login-input">
            <span class="input-icon" aria-hidden="true">⌑</span>
            <input
              id="login-password"
              v-model="password"
              type="password"
              placeholder="Enter your password"
              autocomplete="current-password"
              required
            />
          </div>

          <div class="login-options">
            <label class="remember-option">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>

            <a href="#" @click.prevent>
              Forgot password?
            </a>
          </div>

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

          <button type="submit" class="login-submit">
            Continue
          </button>
        </form>

        <div class="login-divider">
          <span>Or sign in with</span>
        </div>

        <div class="social-login">
          <button type="button" class="social-button">
            Google
          </button>

          <button type="button" class="social-button">
            Facebook
          </button>
        </div>

        <p class="signup-prompt">
          Don't have an account?
          <RouterLink to="/register">
            Create an account
          </RouterLink>
        </p>
      </div>
    </section>
  </main>
</template>