<script setup lang="ts">
import { RouterLink } from 'vue-router'
import '../../assets/styles/footer.css'
</script>

<template>
  <footer class="tasteit-footer">
    <!-- Newsletter feature -->
    <section class="footer-newsletter-banner" aria-labelledby="footer-newsletter-title">
      <div class="newsletter-visual" aria-hidden="true">
        <div class="newsletter-visual-orbit"></div>
        <div class="newsletter-visual-content">
          <span class="newsletter-visual-kicker">A LITTLE INSPIRATION</span>
          <span class="newsletter-visual-title">Good food.<br />Good days.</span>
          <span class="newsletter-play-mark">✦</span>
        </div>
      </div>

      <div class="newsletter-content">
        <span class="footer-section-kicker">✦ NEWSLETTER ✦</span>
        <h2 id="footer-newsletter-title">A little taste of inspiration.</h2>
        <p>Discover new recipes, seasonal ideas, and fresh inspiration for your kitchen.</p>

        <form class="newsletter-form" @submit.prevent>
          <label class="newsletter-input-wrap">
            <span aria-hidden="true">✉</span>
            <input
              type="email"
              placeholder="Enter your email address"
              aria-label="Your email address"
            />
          </label>
          <button type="submit">
            Subscribe <span aria-hidden="true">→</span>
          </button>
        </form>
        <small class="newsletter-note">Fresh ideas, delivered occasionally.</small>
      </div>
    </section>

    <!-- Main footer -->
    <div class="footer-main">
      <div class="footer-container">
        <section class="footer-brand">
          <RouterLink to="/" class="footer-logo">
            <span class="footer-logo-icon">T</span>
            <span>
              <strong>Tasteit</strong>
              <small>Discover · Cook · Share</small>
            </span>
          </RouterLink>

          <p>
            Discover delicious recipes, organize your favorites,
            and plan your next meal.
          </p>

          <div class="footer-socials" aria-label="Social media">
            <a href="#" aria-label="Facebook" @click.prevent>f</a>
            <a href="#" aria-label="Instagram" @click.prevent>◎</a>
            <a href="#" aria-label="Pinterest" @click.prevent>p</a>
            <a href="#" aria-label="YouTube" @click.prevent>▶</a>
          </div>
        </section>

        <nav class="footer-links" aria-label="Explore">
          <h3>Explore</h3>
          <RouterLink to="/">All Recipes</RouterLink>
          <RouterLink to="/collections">Collections</RouterLink>
          <RouterLink to="/#seasonal">Seasonal</RouterLink>
          <RouterLink to="/plan">Meal Planner</RouterLink>
        </nav>

        <nav class="footer-links" aria-label="Your account">
          <h3>Your Account</h3>
          <RouterLink to="/profile">My Profile</RouterLink>
          <RouterLink to="/my-recipes">My Recipes</RouterLink>
          <RouterLink to="/login">Log In</RouterLink>
          <RouterLink to="/register">Create Account</RouterLink>
        </nav>

        <section class="footer-contact">
          <h3>Get in Touch</h3>
          <p>Have a recipe idea or feedback? We'd love to hear from you.</p>
          <RouterLink to="/" class="footer-contact-link">
            Explore Tasteit <span aria-hidden="true">↗</span>
          </RouterLink>
        </section>

        <section class="footer-app">
          <h3>Take Tasteit Along</h3>
          <p>More delicious inspiration, wherever you are.</p>
          <div class="app-coming-soon" aria-label="Mobile app coming soon">
            <span class="app-coming-soon-icon">✦</span>
            <span>
              <strong>Coming soon</strong>
              <small>Mobile experience</small>
            </span>
          </div>
        </section>
      </div>

      <div class="footer-bottom">
        <p>© 2026 Tasteit. Made with care for food lovers.</p>
        <RouterLink to="/" class="footer-back-top">Back to top ↑</RouterLink>
      </div>
    </div>
  </footer>
</template>
