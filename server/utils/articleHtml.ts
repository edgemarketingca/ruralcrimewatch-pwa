import { DomUtils, parseDocument } from 'htmlparser2'
import { cmsImageUrl } from '../../shared/utils/cmsImage'

const LIST_TAGS = new Set(['ul', 'ol', 'li'])

/**
 * Prepares a website page's HTML for the app and returns its #cntwrap element,
 * or undefined if the page has none.
 */
export function prepareArticleHtml(raw: string) {
  // Leave entities (&nbsp;, &amp;) exactly as the website wrote them.
  const doc = parseDocument(raw, { decodeEntities: false })
  const content = DomUtils.getElementById('cntwrap', doc.children)
  if (!content)
    return undefined

  // Serve uploaded images through the app's cached /cms-files/ route; any
  // other root-relative image still points at the website.
  for (const { attribs } of DomUtils.getElementsByTagName('img', content)) {
    const src = attribs.src
    if (!src)
      continue
    const proxied = cmsImageUrl(src)
    if (proxied !== src)
      attribs.src = proxied
    else if (src.startsWith('/') && !src.startsWith('//'))
      attribs.src = `https://www.ruralcrimewatch.ab.ca${src}`
    // A srcset would send the browser straight to the website again.
    delete attribs.srcset
  }

  // Text pasted from Google Docs marks list items role="presentation",
  // which hides the list from screen readers. Lists should read as lists.
  for (const { attribs } of DomUtils.getElementsByTagName(tag => LIST_TAGS.has(tag), content)) {
    if (attribs.role === 'presentation')
      delete attribs.role
  }

  return DomUtils.getOuterHTML(content, { decodeEntities: false })
}
