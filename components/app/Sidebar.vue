<script setup lang="ts">
import { socials } from '~/constants'

const route = useRoute()

const { collapsed } = useSidebar()

const resize = computed(() => {
  if (route.name === 'index')
    return false
  return true
})

const { appMenus, featureMenus, externalMenus } = await useMenu()
// The logo file is 400px wide; the sidebar shows it at most 110px wide.
const image = useImageOptimizer()
</script>

<template>
  <aside
    :class="collapsed ? 'w-24' : 'w-64'"
    class="fixed top-0 left-0 z-40 h-screen -translate-x-full sm:translate-x-0 transition-all"
    aria-label="Sidebar"
  >
    <div class="flex flex-col justify-between h-full px-3 py-4 overflow-y-auto bg-gray-50 dark:bg-black border-r border-gray-400/20">
      <!-- 28px tap area around the small icon, clear of the logo link (touch target guidelines) -->
      <button
        :title="collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'"
        :aria-label="collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'"
        class="absolute right-1 top-1 inline-flex h-7 w-7 items-center justify-center rounded-full text-gray-700 dark:text-white hover:bg-yellow-400 hover:text-black transition-colors"
        @click="collapsed = !collapsed"
      >
        <Icon :name="collapsed ? 'ph:circle' : 'carbon:circle-filled'" />
      </button>
      <div>
        <!-- <span class="text-white">
          {{ crime }}
        </span> -->
        <!-- The link covers only the logo, not the full width under the button -->
        <NuxtLink title="Alberta Provincial Rural Crime Watch Association" class="flex w-fit mx-auto" :class="{ 'mt-5': collapsed }" to="/">
          <img :width="collapsed ? 50 : resize ? 70 : 110" class="transition-all" :src="image.src('/logo.png', 256, 80)" alt="Logo">
        </NuxtLink>
        <div class="border-t border-gray-400/30 my-4" />
        <AppNav class="space-y-2" :items="appMenus" :collapsed="collapsed" />
        <h2 v-if="!collapsed" class="mt-6 mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Feature Resources
        </h2>
        <div v-else class="border-t border-gray-400/30 my-4" title="Feature Resources" />
        <AppNav class="space-y-2" :items="featureMenus" :collapsed="collapsed" />
        <template v-if="externalMenus.length">
          <h2 v-if="!collapsed" class="mt-6 mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            External Resources
          </h2>
          <div v-else class="border-t border-gray-400/30 my-4" title="External Resources" />
          <AppNav class="space-y-2" :items="externalMenus" :collapsed="collapsed" />
        </template>
      </div>
      <div>
        <div class="border-t border-gray-400/30 my-4" />
        <!-- Social links and theme toggle share one icon-button style: a padded
             rounded box that turns yellow with a black icon on hover/focus. -->
        <div class="flex flex-row flex-wrap justify-center gap-1">
          <NuxtLink
            v-for="item of socials"
            :key="item.title"
            :title="item.title"
            :aria-label="item.title"
            :to="item._path"
            target="_blank"
            external
            class="sidebar-icon-btn"
          >
            <Icon class="w-6 h-6" :name="item.icon" />
          </NuxtLink>

          <AppColorMode class="sidebar-icon-btn">
            <!-- <span v-if="!collapsed" class="capitalize ms-3">
                {{ $colorMode.preference }}
              </span> -->
          </AppColorMode>

          <!-- <button
            class="text-white"
            @click="open = !open"
          >
            <Icon class="w-6 h-6" :name="open ? 'i-ph-x' : 'i-ph-list'" />
          </button> -->
        </div>

        <!--
        <AppNav class="grid items-center justify-center gap-2 place-items-center" :class="collapsed ? 'grid-cols-1' : 'grid-cols-5'" :items="socials" :collapsed="true">
          <li>
            <AppColorMode class="w-full flex items-center p-2 !text-gray-900 dark:!text-white rounded-lg hover:bg-yellow-400 hover:text-black dark:hover:!text-black transition" :class="{ 'justify-center': collapsed }">
             --> <!-- <span v-if="!collapsed" class="capitalize ms-3">
                {{ $colorMode.preference }}
              </span> --><!--
            </AppColorMode>
          </li>
        </AppNav>
        -->
      </div>
    </div>
  </aside>
</template>

<style>
.sidebar-icon-btn {
  @apply inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-900 transition-colors
    hover:bg-yellow-400 hover:text-black
    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400
    dark:text-white dark:hover:text-black;
}
</style>
