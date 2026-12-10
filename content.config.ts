import { defineCollection, defineContentConfig, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    content: defineCollection({
      type: 'page',
      source: '**/*.md',
      schema: z.object({
        nav: z.boolean().optional(),
        icon: z.string().optional(),
        image: z.string().optional(),
      }),
    }),
  },
})
