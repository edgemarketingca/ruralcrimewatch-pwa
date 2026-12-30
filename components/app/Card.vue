<script setup lang="ts">
defineProps<{
  item: any
}>()

const image = useImageOptimizer()
</script>

<template>
  <!-- Size and placement come from the page's grid; tiles are at least 18rem tall.
       item.imagePosition (optional) is a CSS background-position for the picture. -->
  <NuxtLink
    :to="item._path"
    :target="item.target"
    class="relative group grid w-full h-full min-h-72 flex-col items-center justify-center overflow-hidden rounded-xl bg-neutral-900 bg-clip-border text-center hover:border border-primary"
    :class="{ 'md:items-center': item.description }"
  >
    <div
      class="absolute inset-0 m-0 h-full w-full overflow-hidden rounded-none bg-transparent bg-cover bg-clip-border bg-center shadow-none group-hover:scale-110 group-hover:blur-sm transition-all duration-300"
      :style="{ backgroundImage: `url(${image.src(item.image, 828)})`, backgroundPosition: item.imagePosition }"
    >
      <div class="absolute inset-0 w-full h-full to-bg-black-10 bg-gradient-to-t from-black/80 via-black/50" />
    </div>
    <div class="relative p-4">
      <h2
        class="mb-2 block font-sans leading-[1.5] tracking-normal text-white antialiased font-bold drop-shadow-lg"
        :class="item.description ? 'text-2xl' : 'text-2xl'"
      >
        {{ item.title }}
      </h2>
      <p v-if="item.description" class="line-clamp-2 text-xs text-gray-200 drop-shadow-lg">
        {{ item.description }}
      </p>
    </div>
  </NuxtLink>
</template>
