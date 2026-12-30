<script setup>
import { formatDate, formatPrice } from '@/utils/format'

defineProps({
  auction: { type: Object, required: true },
})
</script>

<template>
  <v-card :to="`/auctions/${auction.id}`" class="h-100">
    <!-- The empty alt: the title follows. A broken image leaves the grey box. -->
    <v-img :src="auction.imageUrl ?? undefined" height="200" cover color="grey-lighten-3" alt="">
      <div v-if="!auction.imageUrl" class="d-flex h-100 align-center justify-center">
        Fără imagine
      </div>
    </v-img>
    <v-card-title class="text-wrap">{{ auction.title }}</v-card-title>
    <v-card-subtitle>{{ auction.categoryName }}</v-card-subtitle>
    <v-card-text>
      <p class="text-title-large">{{ formatPrice(auction.currentPrice) }}</p>
      <p>Oferte: {{ auction.bidCount }}</p>
      <p>Se încheie: {{ formatDate(auction.endsAt) }}</p>
    </v-card-text>
  </v-card>
</template>
