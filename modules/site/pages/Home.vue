<script setup lang="ts">
import { onMounted } from 'vue'

// The home page is server-rendered HTML (content/home.html). Its behaviour (WebMCP tools, Ask, agent view,
// the characters' eyes) lives in public/assets/home.js and starts once this markup is in the document.
defineProps<{ version: string; screen: string }>()

onMounted(() => {
  if (document.querySelector('script[data-home-behaviour]')) return
  const script = document.createElement('script')
  script.src = '/assets/home.js'
  script.dataset.homeBehaviour = ''
  document.head.append(script)
})
</script>

<template>
  <div v-html="screen"></div>
</template>
