// Starts Google Analytics once the page has finished loading and the browser
// is idle (at most 3 seconds later), instead of alongside the page content.
// nuxt.config.ts sets gtag.initMode to 'manual' so it waits for this.
export default defineNuxtPlugin((nuxtApp) => {
  const { initialize } = useGtag()
  const start = () => nuxtApp.runWithContext(() => initialize())
  const whenIdle = () => {
    if ('requestIdleCallback' in window)
      window.requestIdleCallback(start, { timeout: 3000 })
    else
      setTimeout(start, 1500)
  }

  if (document.readyState === 'complete')
    whenIdle()
  else
    window.addEventListener('load', whenIdle, { once: true })
})
