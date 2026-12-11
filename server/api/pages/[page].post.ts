import { parse } from 'node-html-parser'
import { getToken } from '~/server/utils/token'

export default defineEventHandler(async (event) => {
  const page = getRouterParam(event, 'page')
  const token = await getToken()

  const res = await $fetch(`https://www.ruralcrimewatch.ab.ca/ccm/api/1.0/pages/${page}?includes=custom_attributes,areas,files,content`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const rawContent = res?.data?.content?.data?.raw
  if (rawContent) {
    const htmlDoc = parse(rawContent)
    // Serve uploaded images through the app's cached /cms-files/ route; any
    // other root-relative image still points at the website.
    htmlDoc.querySelectorAll('img').forEach((image) => {
      const src = image.getAttribute('src')
      if (!src)
        return
      const proxied = cmsImageUrl(src)
      if (proxied !== src)
        image.setAttribute('src', proxied)
      else if (src.startsWith('/') && !src.startsWith('//'))
        image.setAttribute('src', `https://www.ruralcrimewatch.ab.ca${src}`)
      // A srcset would send the browser straight to the website again.
      image.removeAttribute('srcset')
    })

    // Text pasted from Google Docs marks list items role="presentation",
    // which hides the list from screen readers. Lists should read as lists.
    htmlDoc.querySelectorAll('ul, ol, li').forEach((element) => {
      if (element.getAttribute('role') === 'presentation')
        element.removeAttribute('role')
    })

    res.data.htmlContent = htmlDoc.querySelector('#cntwrap').toString()
  }

  return res?.data
})
