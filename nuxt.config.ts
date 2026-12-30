import process from 'node:process'

export default defineNuxtConfig({

  app: {
    head: {
      title: 'Alberta Provincial Rural Crime Watch',
      meta: [
        { name: 'robots', content: 'index, follow' },
      ],

      link: [
        { rel: 'icon', href: '/favicon.ico' },
        { rel: 'apple-touch-icon', href: '/icons/192.png' },
        { rel: 'manifest', href: '/manifest.json' },
        { rel: 'stylesheet', href: '/appstyles.css' },
      ],

    },
    keepalive: true,
  },

  modules: ['@nuxtjs/tailwindcss', '@nuxtjs/color-mode', '@nuxt/content', '@vueuse/nuxt', '@nuxt/icon', 'nuxt-gtag'],

  // Website fonts (self-hosted; browsers only download them where used) and
  // the content styles shared by news articles and hub pages.
  css: [
    '@fontsource-variable/inter',
    '@fontsource/barlow-condensed/600.css',
    '~/assets/css/cms-content.scss',
  ],

  // <arcgis-embedded-map> (pages/find-your-chapter.vue) is Esri's web
  // component, not a Vue component.
  vue: {
    compilerOptions: {
      isCustomElement: tag => tag.startsWith('arcgis-'),
    },
  },

  // In-page #links (hub "On this page" menus) glide to their section.
  // plugins/reduced-motion.client.ts turns this off for reduced-motion users.
  router: {
    options: { scrollBehaviorType: 'smooth' },
  },

  // Links fetch their page's code when hovered, focused or touched, not as
  // soon as they're on screen. Otherwise the always-visible sidebar link to
  // the Boundary Map downloads its ~370 KB map library and boundary data on
  // every page, which costs rural visitors data for a map they may not open.
  experimental: {
    defaults: {
      nuxtLink: {
        prefetchOn: { visibility: false, interaction: true },
      },
    },
  },

  // Old draft pages, removed; bookmarks and search results still land somewhere useful.
  routeRules: {
    '/safety': { redirect: { to: '/safety-hub', statusCode: 301 } },
    '/social-services': { redirect: { to: 'https://ab.211.ca/', statusCode: 301 } },
    '/crime-reporting': { redirect: { to: 'https://ocre-sielc.rcmp-grc.gc.ca/alberta', statusCode: 301 } },
    // The hubs moved from /crime/... to the top level (there was never a /crime page).
    '/crime': { redirect: { to: '/', statusCode: 301 } },
    '/crime/fraud-hub': { redirect: { to: '/fraud-hub', statusCode: 301 } },
    '/crime/safety-hub': { redirect: { to: '/safety-hub', statusCode: 301 } },
    '/crime/youth-hub': { redirect: { to: '/youth-hub', statusCode: 301 } },
  },

  // Use Node's built-in SQLite (Node 22.5+, Vercel runs 24) instead of the
  // better-sqlite3 native add-on.
  content: {
    experimental: { sqliteConnector: 'native' },
  },

  tailwindcss: {
    configPath: 'tailwind.config.ts',
    exposeConfig: false,
    viewer: false,
  },

  colorMode: {
    classSuffix: '',
    fallback: 'dark',
    preference: 'dark',
    storageKey: 'color-mode',
    hid: 'color__mode__script',
    globalName: '__COLOR_MODE__',
  },

  // Server-only settings. Leave these empty here: set them with the
  // NUXT_CMS_* environment variables (see .env.example). They are never sent
  // to the browser.
  runtimeConfig: {
    cmsClientId: '',
    cmsClientSecret: '',
    cmsUsername: '',
    cmsPassword: '',
    // Sent to the browser. Set with NUXT_PUBLIC_MAPBOX_TOKEN.
    public: {
      mapboxToken: '',
      // Vercel builds resize images through /_vercel/image (see nitro below);
      // elsewhere (local dev) images load at full size.
      imageOptimizer: Boolean(process.env.VERCEL),
    },
  },

  // Vercel image resizing: pictures are requested at the width they're shown
  // and served as WebP. The website's uploads are 1080px PNGs of about 1 MB.
  // Widths must be listed here; composables/useImageOptimizer.ts uses them.
  nitro: {
    vercel: {
      config: {
        version: 3,
        images: {
          sizes: [256, 384, 640, 828, 1080, 1600],
          domains: [],
          formats: ['image/webp'],
          minimumCacheTTL: 2592000,
        },
      },
    },
  },

  icon: {
    size: '1.3rem',
  },

  // Analytics (~190 KB) starts after the page has loaded, so it doesn't
  // compete with page content on slow connections: plugins/gtag-after-load.client.ts
  gtag: {
    id: 'G-VPRLB74ECH',
    initMode: 'manual',
  },

  loadingIndicator: {
    name: '~/composables/loading.html',
    img: '/icons/192.png',
  },

  devtools: {
    enabled: true,
  },
})
