// Resized, WebP copies of images through Vercel's image optimizer
// (/_vercel/image, set up in nuxt.config.ts). `url` is a path on this app,
// such as /cms-files/... (see shared/utils/cmsImage.ts) or /crime-banner.webp.
// Outside Vercel (local dev) the original URL is used.

// Must match nitro.vercel.config.images.sizes in nuxt.config.ts
type Width = 256 | 384 | 640 | 828 | 1080 | 1600

export function useImageOptimizer() {
  const enabled = Boolean(useRuntimeConfig().public.imageOptimizer)

  function src(url: string | undefined, width: Width, quality = 70) {
    if (!url || !enabled || !url.startsWith('/'))
      return url
    return `/_vercel/image?url=${encodeURIComponent(url)}&w=${width}&q=${quality}`
  }

  function srcset(url: string | undefined, widths: Width[], quality = 70) {
    if (!url || !enabled || !url.startsWith('/'))
      return undefined
    return widths.map(width => `${src(url, width, quality)} ${width}w`).join(', ')
  }

  return { src, srcset }
}
