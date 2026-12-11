// Alberta time for news dates.
//
// Alberta has stayed on UTC-6 all year since November 2026 (it no longer
// falls back to UTC-7). A fixed offset is used instead of the
// 'America/Edmonton' time zone, so dates don't depend on whether the server's
// or the visitor's time zone data already has that change. Using the same
// offset on the server (UTC on Vercel) and in the browser also keeps both
// printing the same day, which avoids hydration mismatches.
export const ALBERTA_UTC_OFFSET = '-06:00'
const ALBERTA_OFFSET_MS = -6 * 60 * 60 * 1000

// Formats in UTC after shifting the instant to Alberta's clock.
const formatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
})

function toDate(value: string | number | Date | null | undefined): Date | null {
  if (!value)
    return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

// "2026-12-03T07:24:12-07:00" -> "December 3, 2026" (the day in Alberta)
export function formatNewsDate(value: string | number | Date | null | undefined): string {
  const date = toDate(value)
  return date ? formatter.format(new Date(date.getTime() + ALBERTA_OFFSET_MS)) : ''
}

// "2026-12-03T07:24:12-07:00" -> "2026-12-03" (the day in Alberta), for <time datetime>
export function albertaDateIso(value: string | number | Date | null | undefined): string {
  const date = toDate(value)
  return date ? new Date(date.getTime() + ALBERTA_OFFSET_MS).toISOString().slice(0, 10) : ''
}

// The CMS gives scheduled publish times as Alberta clock time with no zone,
// e.g. "2026-12-11 08:00:00". Read them as Alberta time (UTC-6), not as the
// server's or visitor's local time. Returns null for an empty or bad value.
export function parseCmsAlbertaTime(value: string | null | undefined): Date | null {
  if (!value)
    return null
  const iso = String(value).trim().replace(' ', 'T')
  // Leave values that already carry a zone ("Z" or "+hh:mm") as they are.
  const date = new Date(/(?:Z|[+-]\d{2}:\d{2})$/.test(iso) ? iso : `${iso}${ALBERTA_UTC_OFFSET}`)
  return Number.isNaN(date.getTime()) ? null : date
}
