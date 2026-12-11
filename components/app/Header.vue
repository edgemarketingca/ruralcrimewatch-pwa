<script setup lang="ts">
import { socials } from '~/constants'

const { appMenus, featureMenus, externalMenus } = await useMenu()
const open = ref(false)
// The logo file is 400px wide; the header shows it about 72px wide.
const image = useImageOptimizer()
</script>

<template>
  <nav class="sm:hidden fixed z-50 bg-black/40 backdrop-blur-lg border-b border-gray-400/20 top-0 right-0 left-0 px-4 py-2">
    <div class="flex justify-between items-center">
      <NuxtLink title="Alberta Provincial Rural Crime Watch Association" class="flex justify-center" to="/">
        <img class="h-14 w-auto" :src="image.src('/logo.png', 256, 80)" width="400" height="312" alt="Logo">
      </NuxtLink>
      <div class="flex items-center gap-1">
        <NuxtLink
          v-for="item of socials"
          :key="item.title"
          :title="item.title"
          :aria-label="item.title"
          :to="item._path"
          target="_blank"
          external
          class="header-icon-btn"
        >
          <Icon class="w-6 h-6" :name="item.icon" />
        </NuxtLink>
        <AppColorMode class="header-icon-btn" />
        <button class="header-icon-btn" title="Menu" @click="open = !open">
          <Icon class="w-6 h-6" :name="open ? 'i-ph-x' : 'i-ph-list'" />
        </button>
      </div>
    </div>
    <div v-show="open" class="pb-4 pt-4 mt-4 border-t border-gray-400/20">
      <AppNav v-model:open="open" :items="appMenus" class="space-y-2" />
      <h2 class="mt-5 mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-white/60">
        Feature Resources
      </h2>
      <AppNav v-model:open="open" :items="featureMenus" class="space-y-2" />
      <template v-if="externalMenus.length">
        <h2 class="mt-5 mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-white/60">
          External Resources
        </h2>
        <AppNav v-model:open="open" :items="externalMenus" class="space-y-2" />
      </template>
    </div>
  </nav>
</template>

<style>
/* Header sits on a dark translucent bar in both themes, so icons are white. */
.header-icon-btn {
  @apply inline-flex h-9 w-9 items-center justify-center rounded-lg text-white transition-colors
    hover:bg-yellow-400 hover:text-black
    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400;
}
</style>
