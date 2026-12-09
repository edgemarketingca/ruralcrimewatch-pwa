// Turns phone numbers in CMS article HTML into tap-to-call links.
// Matches "310-RCMP", "310-RCMP (7267)", "310-7267" and 10-digit North American
// numbers written with separators, such as 403-555-0123, (403) 555-0123 or
// 1-800-555-0123. Text that is already inside a link is left alone.

const PHONE = /(^|\W)(310-RCMP(?:\s*\(7267\))?|310-7267|(?:\+?1[\s.-])?\(?[2-9]\d{2}\)?[\s.-]\d{3}[\s.-]\d{4})(?!\w)/g

function telHref(number: string) {
  if (/^310-(?:RCMP|7267)/.test(number))
    return 'tel:3107267'

  const digits = number.replace(/\D/g, '')
  return `tel:+${digits.length === 10 ? `1${digits}` : digits}`
}

export function linkPhoneNumbers(html: string | undefined | null) {
  if (!html)
    return ''

  let linkDepth = 0

  // Split into tags and text, and only rewrite text that is not inside <a>.
  return html.split(/(<[^>]+>)/).map((part) => {
    if (part.startsWith('<')) {
      if (/^<a[\s>]/i.test(part))
        linkDepth++
      else if (/^<\/a\s*>/i.test(part))
        linkDepth = Math.max(0, linkDepth - 1)
      return part
    }

    if (linkDepth > 0)
      return part

    return part.replace(PHONE, (_match, before: string, number: string) =>
      `${before}<a href="${telHref(number)}" class="tel-link">${number}</a>`)
  }).join('')
}
