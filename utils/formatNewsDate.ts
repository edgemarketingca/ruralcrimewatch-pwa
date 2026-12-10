// Formats a CMS date (e.g. "2026-12-03T07:24:12-07:00") as "December 3, 2026"
// in Alberta time. Pinning the time zone keeps the server (UTC on Vercel) and
// the visitor's browser from printing different days, which caused hydration
// mismatches for anything posted in the evening.
const formatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Edmonton',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
})

export function formatNewsDate(value: string | number | Date | null | undefined): string {
  if (!value)
    return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : formatter.format(date)
}
