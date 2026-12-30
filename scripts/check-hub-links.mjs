// Tells you when the website's hub pages have changed since the app's hub
// pages (content/*.md) were last brought in line with them.
//
// The app's hubs are hand-written copies of the website's. This script reads
// each website hub (through the app's own public API, which already serves
// website pages), and compares its links and text with the snapshot saved in
// scripts/hub-snapshot.json.
//
//   node scripts/check-hub-links.mjs            report changes (exit 1 if any)
//   node scripts/check-hub-links.mjs --update   save the website's current
//                                               state as the new snapshot
//
// After a report: update the matching content/*.md by hand, then run --update
// and commit both. The weekly GitHub workflow (.github/workflows/hub-check.yml)
// runs the report and opens an issue when something changed.
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const API = process.env.HUB_CHECK_API ?? 'https://app.ruralcrimewatch.ab.ca/api/pages'
const WEBSITE = 'https://www.ruralcrimewatch.ab.ca'
const SNAPSHOT = fileURLToPath(new URL('./hub-snapshot.json', import.meta.url))

// Website hub page -> the app's copy of it.
const HUBS = [
  { path: '/crime/fraud-prevention/fraud-prevention-hub', app: 'content/1.fraud-hub.md' },
  { path: '/crime/safety-tips/safety-hub', app: 'content/2.safety-hub.md' },
  { path: '/crime/youth-resources/youth-hub', app: 'content/3.youth-hub.md' },
]

async function post(url) {
  const res = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(45_000) })
  if (!res.ok)
    throw new Error(`${url} answered ${res.status}`)
  return res.json()
}

function decode(text) {
  return text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#0?39;|&rsquo;|&lsquo;/g, '\'')
    .replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/&ndash;|&mdash;/g, '-')
}

function plainText(html) {
  return decode(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim()
}

// The hub's own content: everything before the website's side menu.
function readHub(html) {
  const content = html.split('<div id="aside"')[0]
  const links = [...content.matchAll(/<a\s(?:[^>]*\s)?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)]
    .map(([, href, label]) => ({
      label: plainText(label),
      href: decode(href).replace(WEBSITE, '').replace(/\/$/, '') || '/',
    }))
  const text = plainText(content.replace(/<a\b[\s\S]*?<\/a>/g, ' '))
  return { links, textHash: createHash('sha256').update(text).digest('hex').slice(0, 16) }
}

async function readWebsite() {
  const pages = await post(API)
  const result = {}
  for (const hub of HUBS) {
    const page = pages.find(candidate => candidate.path === hub.path)
    if (!page)
      throw new Error(`The website has no page at ${hub.path}`)
    const detail = await post(`${API}/${page.id}`)
    if (!detail?.htmlContent)
      throw new Error(`No content came back for ${hub.path}`)
    result[hub.path] = { lastUpdated: page.date_last_updated, ...readHub(detail.htmlContent) }
  }
  return result
}

function compare(before, now) {
  const key = link => `${link.label} -> ${link.href}`
  const old = new Set(before.links.map(key))
  const current = new Set(now.links.map(key))
  const lines = []
  for (const link of now.links.filter(candidate => !old.has(key(candidate))))
    lines.push(`- Added on the website: **${link.label}** (${link.href})`)
  for (const link of before.links.filter(candidate => !current.has(key(candidate))))
    lines.push(`- Removed from the website: **${link.label}** (${link.href})`)
  if (before.textHash !== now.textHash)
    lines.push('- The wording on the page changed (headings or paragraphs).')
  return lines
}

// Exit codes: 0 = no change, 1 = the hubs changed, 2 = the check could not run.
let website
try {
  website = await readWebsite()
}
catch (error) {
  console.error(`Could not read the website hubs: ${error.message}`)
  process.exit(2)
}

if (process.argv.includes('--update')) {
  writeFileSync(SNAPSHOT, `${JSON.stringify(website, null, 2)}\n`)
  console.log(`Saved the website's current hubs to scripts/hub-snapshot.json (${HUBS.length} pages).`)
  process.exit(0)
}

const snapshot = JSON.parse(readFileSync(SNAPSHOT, 'utf8'))
const report = []
for (const hub of HUBS) {
  const before = snapshot[hub.path]
  const lines = before ? compare(before, website[hub.path]) : ['- This hub is not in the snapshot yet.']
  if (lines.length) {
    report.push(
      `### ${WEBSITE}${hub.path}`,
      `App copy: \`${hub.app}\`. Website page last edited ${String(website[hub.path].lastUpdated).slice(0, 10)}.`,
      '',
      ...lines,
      '',
    )
  }
}

if (!report.length) {
  console.log('The website hubs match the snapshot. Nothing to do.')
  process.exit(0)
}

console.log([
  'The website\'s hub pages have changed since the app\'s copies were last synced.',
  '',
  ...report,
  '**To bring the app in line:** update the app copy named above, then run',
  '`node scripts/check-hub-links.mjs --update` and commit both files.',
].join('\n'))
process.exit(1)
