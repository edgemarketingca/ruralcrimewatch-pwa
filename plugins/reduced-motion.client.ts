// People who ask their device for reduced motion jump straight to #sections
// instead of the smooth scroll set in nuxt.config.ts. Nuxt reads this option
// each time it scrolls, so it can follow the setting if it changes.
export default defineNuxtPlugin(() => {
  const router = useRouter()
  const query = window.matchMedia('(prefers-reduced-motion: reduce)')
  const apply = () => {
    router.options.scrollBehaviorType = query.matches ? 'auto' : 'smooth'
  }
  apply()
  query.addEventListener('change', apply)
})
