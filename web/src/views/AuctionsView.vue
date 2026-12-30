<script setup>
import { computed, onMounted, ref, watch } from 'vue'

import AuctionCard from '@/components/AuctionCard.vue'
import { getAuctions, getCategories } from '@/services/api'

// The router takes the category from the address; '' means all. Not useRoute():
// a watcher on the route would also run when the user leaves the page.
const props = defineProps({
  categoryId: { type: String, default: '' },
})

const categories = ref([])
const auctions = ref([])
const nextCursor = ref(null)
const loading = ref(false)
const errorMessage = ref('')

const filters = computed(() => [{ id: '', name: 'Toate' }, ...categories.value])

let lastRequest = 0

async function loadAuctions(cursor) {
  const request = ++lastRequest
  loading.value = true
  errorMessage.value = ''
  try {
    const page = await getAuctions({ categoryId: props.categoryId, cursor })
    if (request !== lastRequest) return // the category changed while this answer was on its way
    auctions.value.push(...page.auctions)
    nextCursor.value = page.nextCursor
  } catch (error) {
    if (request !== lastRequest) return
    errorMessage.value = error.message
  }
  loading.value = false
}

watch(
  () => props.categoryId,
  () => {
    auctions.value = []
    nextCursor.value = null
    loadAuctions()
  },
  { immediate: true },
)

onMounted(async () => {
  try {
    categories.value = await getCategories()
  } catch (error) {
    // The same message as for the auctions: a stopped API gives one alert, not two.
    errorMessage.value = error.message
  }
})
</script>

<template>
  <v-container>
    <h1>Licitații</h1>
    <nav aria-label="Categorii" class="d-flex flex-wrap ga-2 my-4">
      <v-chip
        v-for="filter in filters"
        :key="filter.id"
        :to="{ path: '/auctions', query: filter.id ? { category: filter.id } : {} }"
        :variant="filter.id === categoryId ? 'flat' : 'tonal'"
        size="large"
        color="primary"
        exact
      >
        {{ filter.name }}
      </v-chip>
    </nav>
    <v-row>
      <v-col v-for="auction in auctions" :key="auction.id" cols="12" sm="6" md="4">
        <AuctionCard :auction="auction" />
      </v-col>
    </v-row>
    <v-alert v-if="errorMessage" type="error" class="mt-4">{{ errorMessage }}</v-alert>
    <v-alert v-else-if="loading && auctions.length === 0" type="info">
      Se încarcă licitațiile…
    </v-alert>
    <v-alert v-else-if="auctions.length === 0" type="info">Nu există licitații active.</v-alert>
    <!-- It stays after an error, to try again. -->
    <v-btn v-if="nextCursor" :loading="loading" class="mt-4" @click="loadAuctions(nextCursor)">
      Încarcă mai multe
    </v-btn>
  </v-container>
</template>
