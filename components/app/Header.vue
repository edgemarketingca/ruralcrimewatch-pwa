<script setup lang="ts">
import { socials } from '~/constants'

const { appMenus, externalMenus } = await useMenu()
const open = ref(false)
</script>

<template>
  <nav class="sm:hidden fixed z-50 bg-black/40 backdrop-blur-lg border-b border-gray-400/20 top-0 right-0 left-0 px-4 py-2">
    <div class="flex justify-between items-center">
      <NuxtLink title="Alberta Provincial Rural Crime Watch Association" class="flex justify-center" to="/">
        <img class="h-14" src="/logo.png" alt="Logo">
      </NuxtLink>
      <div class="flex items-center gap-4">
        <NuxtLink v-for="item of socials" :key="item.title" role="button" :title="item.title" :to="item._path" target="_blank" external>
          <Icon class="w-6 h-6 text-white" :name="item.icon" />
        </NuxtLink>
        <AppColorMode />
        <button class="text-white" title="Menu" @click="open = !open">
          <Icon class="w-6 h-6" :name="open ? 'i-ph-x' : 'i-ph-list'" />
        </button>
      </div>
    </div>
    <div v-show="open" class="pb-4 pt-4 mt-4 border-t border-gray-400/20">
      <AppNav v-model:open="open" :items="appMenus" class="space-y-2" />
      <template v-if="externalMenus.length">
        <h2 class="mt-5 mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-white/60">
          External Resources
        </h2>
        <AppNav v-model:open="open" :items="externalMenus" class="space-y-2" />
      </template>
    </div>
  </nav>
</template>
