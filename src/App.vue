
<script setup lang="ts">
import { useRoute, RouterView } from 'vue-router'
import AppNavbar from './components/layout/AppNavbar.vue'
import AppFooter from './components/layout/AppFooter.vue'

const route = useRoute()
</script>

<template>
  <div class="app">
    <AppNavbar v-if="!route.path.startsWith('/admin')" />

    <main>
      <RouterView />
    </main>

    <AppFooter v-if="!route.path.startsWith('/admin')" />
  </div>
</template>
