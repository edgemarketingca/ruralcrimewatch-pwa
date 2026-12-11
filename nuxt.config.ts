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

  // In-page #links (hub "On this page" menus) glide to their section.
  // plugins/reduced-motion.client.ts turns this off for reduced-motion users.
  router: {
    options: { scrollBehaviorType: 'smooth' },
  },

  // Old draft pages, removed; bookmarks and search results still land somewhere useful.
  routeRules: {
    '/safety': { redirect: { to: '/crime/safety-hub', statusCode: 301 } },
    '/social-services': { redirect: { to: 'https://ab.211.ca/', statusCode: 301 } },
    '/crime-reporting': { redirect: { to: 'https://ocre-sielc.rcmp-grc.gc.ca/alberta', statusCode: 301 } },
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
    },
  },

  icon: {
    size: '1.3rem',
  },

  gtag: {
    id: 'G-VPRLB74ECH',
  },

  loadingIndicator: {
    name: '~/composables/loading.html',
    img: '/icons/192.png',
  },

  devtools: {
    enabled: true,
  },
})
