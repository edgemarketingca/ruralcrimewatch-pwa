// Alberta time for news dates, and reading the CMS's scheduled times.
//
// Displayed dates: Alberta has stayed on UTC-6 all year since November 2026
// (it no longer falls back to UTC-7). A fixed offset is used instead of the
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

// The CMS server's own time zone. The CMS stores and sends times in its system
// zone, which is Pacific (Vancouver datacenter): UTC-7 year-round since BC's
// change in November 2026. Its dashboard "site" zone doesn't change these.
const CMS_FALLBACK_OFFSET = '-07:00'
const ZONED = /(?:Z|[+-]\d{2}:?\d{2})$/

// The offset at the end of a CMS timestamp, e.g. "-07:00" from
// "2026-12-10T17:09:36-07:00".
function offsetOf(value: string | null | undefined): string | null {
  const match = String(value ?? '').trim().match(/([+-]\d{2}):?(\d{2})$/)
  return match ? `${match[1]}:${match[2]}` : null
}

// The CMS gives scheduled publish times as clock time in its own (server)
// zone with no offset, e.g. "2026-12-11 08:00:00". Read them in that zone so
// the app publishes at the same moment as the website. The zone is taken from
// another date the CMS sent for the same page (e.g. its last-updated time),
// which carries the offset, so the app follows the CMS if its zone changes.
// Returns null for an empty or bad value.
export function parseCmsServerTime(
  value: string | null | undefined,
  zonedReference?: string | null,
): Date | null {
  if (!value)
    return null
  const iso = String(value).trim().replace(' ', 'T')
  const offset = offsetOf(zonedReference) ?? CMS_FALLBACK_OFFSET
  const date = new Date(ZONED.test(iso) ? iso : `${iso}${offset}`)
  return Number.isNaN(date.getTime()) ? null : date
}
