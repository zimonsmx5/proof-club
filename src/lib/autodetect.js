// Reads a pasted tip or piece of evidence and fills in what the checklist used to ask.
// Returns null for anything it cannot tell, so the screen asks only that, as one tap.
import { detectSource, newestDate } from './evidenceScore.js'

const CONFLICT = /link in bio|use my code|my course|paid group|signals? group|affiliate|sponsored|\bi own\b|all in/i

const WORD_SOURCES = [
  [/tiktok|instagram|youtube|reddit|twitter|\bx\.com|influencer|finfluencer|@\w+/i, 'tiktok'],
  [/group ?chat|whatsapp|discord|telegram|a friend|my friend|friend said/i, 'groupchat'],
  [/annual report|quarterly (report|results)|company report|filing|investor relations|sec\.gov/i, 'company'],
  [/eurostat|statistics|data shows|central bank/i, 'data'],
  [/reuters|bloomberg|financial times|\bft\b|wsj|cnbc|news|article|lrt|delfi|15min|vz\.lt/i, 'news'],
]

const domain = (u) => (u.toLowerCase().match(/^https?:\/\/(?:www\.)?([^/?#\s]+)/) || [])[1] || ''
const TIER_TO_TYPE = (tier) => (tier >= 3 ? 'company' : tier >= 2 ? 'news' : tier >= 1 ? 'tiktok' : null)

export function autodetect(text = '', now = new Date()) {
  const links = text.match(/https?:\/\/[^\s)]+/g) || []
  const url = links[0] || ''
  // Source: from the link if there is one, else from words in the text.
  let sourceType = null
  if (url) sourceType = TIER_TO_TYPE(detectSource(url).tier) || null
  if (!sourceType) sourceType = (WORD_SOURCES.find(([re]) => re.test(text)) || [])[1] || null

  // Recency: from the newest date in the text.
  const newest = newestDate(text)
  const sixMonths = new Date(now); sixMonths.setMonth(sixMonths.getMonth() - 6)
  const recent = newest ? (newest >= sixMonths ? 'yes' : 'no') : null

  // Second source: two different sites linked, or "confirmed by / also reported by".
  const domains = new Set(links.map(domain).filter(Boolean))
  const secondSource = domains.size >= 2 || /confirmed by|also reported by|independently reported/i.test(text) ? 'yes' : 'no'

  // Does the author gain? Conflict words → yes; official or news source → no; otherwise unknown.
  const authorGains = CONFLICT.test(text) ? 'yes' : ['company', 'data', 'news'].includes(sourceType) ? 'no' : 'unknown'

  return { url, sourceType, recent, secondSource, authorGains }
}

// Asset and claim from a pasted tip: $TICKER, else the first capitalised name that is not a common word.
const COMMON = new Set(['I', 'The', 'This', 'It', 'My', 'We', 'You', 'Get', 'Buy', 'Everyone', 'Price', 'Link', 'If', 'And', 'But', 'Just', 'Trust', 'Don', 'Last', 'Now', 'Why', 'What', 'Our', 'All'])
export function parseTip(text = '') {
  const ticker = text.match(/\$([A-Z]{2,6})\b/)
  let asset = ticker ? ticker[1] : ''
  if (!asset) {
    const names = text.replace(/https?:\/\/\S+/g, '').match(/\b[A-Z][a-zA-Z0-9]{2,}(?:\s[A-Z][a-zA-Z0-9]{2,})?\b/g) || []
    asset = names.find((n) => !COMMON.has(n.split(' ')[0])) || ''
  }
  const clean = text.replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim()
  const claim = (clean.match(/[^.!?]+[.!?]?/) || [''])[0].trim().slice(0, 160)
  return { asset, claim }
}
