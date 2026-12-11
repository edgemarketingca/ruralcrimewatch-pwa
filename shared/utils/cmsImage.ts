// Images uploaded to the website (www.ruralcrimewatch.ab.ca) live under
// /application/files/. The website's host sometimes answers visitors with a
// "One moment, please..." bot check instead of the image, which shows as a
// broken image in the app. So the app serves those files from its own
// /cms-files/ route (server/routes/cms-files), cached on Vercel.

const CMS_ORIGIN = 'https://www.ruralcrimewatch.ab.ca'
const FILES_PREFIX = '/application/files/'

/** Turns a website image URL (absolute or root-relative) into the app's cached copy. */
export function cmsImageUrl<T extends string | null | undefined>(src: T): T | string {
  if (!src)
    return src
  const path = src.startsWith(CMS_ORIGIN) ? src.slice(CMS_ORIGIN.length) : src
  return path.startsWith(FILES_PREFIX) ? `/cms-files/${path.slice(FILES_PREFIX.length)}` : src
}

/** The website URL for a file path under /application/files/. */
export function cmsFileOrigin(path: string) {
  return `${CMS_ORIGIN}${FILES_PREFIX}${path}`
}
