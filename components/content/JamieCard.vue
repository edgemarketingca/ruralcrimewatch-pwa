<script setup lang="ts">
// A link to the Ask Jamie page, for hub markdown: "::jamie-card" then "::".
const image = useImageOptimizer()
const jamieImage = cmsImageUrl('https://www.ruralcrimewatch.ab.ca/application/files/1917/5614/6202/Meet_Jamie.png')
</script>

<template>
  <NuxtLink to="/jamie" class="jamie-card">
    <img class="jamie-card__img" :src="image.src(jamieImage, 256)" alt="" width="256" height="256" loading="lazy" decoding="async">
    <span class="jamie-card__text">
      <span class="jamie-card__title">Need to talk? Ask Jamie</span>
      <span>Jamie is a friendly AI chat buddy for youth aged 11 to 17. Ask about bullying, online safety, drugs, mental health and more, without giving your name.</span>
      <span class="jamie-card__cta">Meet Jamie <Icon class="w-4 h-4" name="ph:arrow-right-bold" /></span>
    </span>
  </NuxtLink>
</template>

<style lang="scss">
// Same purple as the Ask Jamie page. The selector outranks the content link
// and image styles in assets/css/cms-content.scss.
html .content-page .cms-content .jamie-card {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  margin: 1.5rem 0 0.5rem;
  padding: 1.25rem;
  border-radius: 1rem;
  background: linear-gradient(135deg, #312e81 0%, #6d28d9 70%, #7e22ce 100%);
  color: #fff;
  font-weight: 400;
  line-height: 1.5;
  text-decoration: none;
  overflow-wrap: normal;
  transition: transform 0.15s, box-shadow 0.15s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgb(0 0 0 / 0.25);
  }
  &:focus-visible {
    outline: 3px solid #facc15;
    outline-offset: 3px;
  }

  .jamie-card__img {
    flex-shrink: 0;
    width: 7rem;
    height: 7rem;
    border-radius: 0.75rem;
    object-fit: cover;
  }
  .jamie-card__text {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  .jamie-card__title {
    font-family: 'Barlow Condensed', 'BarlowCondensed', ui-sans-serif, system-ui, sans-serif;
    font-size: 1.75rem;
    font-weight: 600;
    line-height: 1.05;
  }
  .jamie-card__cta {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    margin-top: 0.25rem;
    padding: 0.45rem 1rem;
    border-radius: 9999px;
    background: #facc15;
    color: #000;
    font-weight: 700;
  }
  &:hover .jamie-card__cta {
    background: #fff;
  }

  @container (max-width: 480px) {
    flex-direction: column;
    align-items: flex-start;

    .jamie-card__img {
      width: 5rem;
      height: 5rem;
    }
  }
}
</style>
