<script setup>
import { ref } from 'vue'
import { useDisplay } from 'vuetify'

const NAV_LINKS = [
  { title: 'Acasă', to: '/' },
  { title: 'Licitații', to: '/auctions' },
  { title: 'Adaugă licitație', to: '/auctions/new' },
  { title: 'Autentificare', to: '/login' },
]

const { mdAndUp } = useDisplay()
const menuOpen = ref(false)
</script>

<template>
  <v-app>
    <v-app-bar title="Licitații live">
      <template #append>
        <nav v-if="mdAndUp" aria-label="Navigare principală">
          <v-btn v-for="link in NAV_LINKS" :key="link.to" :to="link.to">{{ link.title }}</v-btn>
        </nav>
        <v-app-bar-nav-icon v-else aria-label="Meniu" @click="menuOpen = !menuOpen" />
      </template>
    </v-app-bar>
    <v-navigation-drawer
      v-if="!mdAndUp"
      v-model="menuOpen"
      temporary
      location="end"
      aria-label="Navigare principală"
    >
      <v-list>
        <!-- The drawer closes by itself only when the route changes; the click also covers the current page. -->
        <v-list-item
          v-for="link in NAV_LINKS"
          :key="link.to"
          :to="link.to"
          :title="link.title"
          @click="menuOpen = false"
        />
      </v-list>
    </v-navigation-drawer>
    <v-main><RouterView /></v-main>
  </v-app>
</template>
