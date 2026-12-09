// evidenceScore.js — rule-based evidence rating for investment pitches.
// Based on the CRAAP test (Currency, Relevance, Authority, Accuracy, Purpose)
// plus hypothesis quality and hype-language detection.
// Rates the QUALITY OF EVIDENCE, not whether the investment will go up.

// --- 1. Source detection from a URL --------------------------------------
const DOMAIN_TIERS = [
  // tier: 3 = primary/official, 2 = professional news/data, 1 = social/unverified
  { tier: 3, label: "Official / primary source", match: [
    "sec.gov", "nasdaqbaltic.com", "ecb.europa.eu", "eurostat", "lb.lt", "stat.gov.lt",
    "investor.", "/investors", "ir.", "annual-report", "annualreport"] },
  { tier: 2, label: "Professional news / data", match: [
    "reuters.com", "bloomberg.com", "ft.com", "wsj.com", "economist.com", "cnbc.com",
    "morningstar", "lrt.lt", "vz.lt", "delfi.lt", "15min.lt", "finance.yahoo.com", "marketwatch.com"] },
  { tier: 1, label: "Social media / unverified", match: [
    "tiktok.com", "instagram.com", "youtube.com", "youtu.be", "x.com", "twitter.com",
    "reddit.com", "t.me", "telegram", "discord", "facebook.com", "whatsapp"] },
];

export function detectSource(url = "") {
  const u = url.toLowerCase().trim();
  if (!u) return { tier: 0, label: "No source given" };
  for (const t of DOMAIN_TIERS) {
    if (t.match.some((m) => u.includes(m))) return { tier: t.tier, label: t.label };
  }
  return { tier: 1.5, label: "Unknown website: check who runs it" };
}

// Manual source types (for the picker when there is no URL)
export const SOURCE_TYPES = {
  tiktok: { tier: 1, label: "TikTok / influencer" },
  groupchat: { tier: 0.5, label: "Group chat / a friend said" },
  news: { tier: 2, label: "News article" },
  company: { tier: 3, label: "Company report / official filing" },
  data: { tier: 3, label: "Data / statistics" },
};

// --- 2. Hype language detection --------------------------------------------
const HYPE_PATTERNS = [
  { re: /\b\d{2,}x\b|100x|10x|to the moon|🚀/i, flag: "Promises huge returns" },
  { re: /guarantee|can'?t lose|risk[- ]?free|sure thing|never fails|always goes up/i, flag: "Claims certainty (overconfidence)" },
  { re: /everyone|all my friends|whole (group|chat)|everybody is buying/i, flag: "'Everyone is buying' (herding)" },
  { re: /last chance|before (it'?s too late|friday|tomorrow)|don'?t miss|fomo|now or never/i, flag: "Time pressure (fear of missing out)" },
  { re: /insider|secret|leak|my source/i, flag: "Unverifiable 'secret' information" },
  { re: /all in|yolo/i, flag: "'All in': no diversification" },
];

export function detectHype(text = "") {
  return HYPE_PATTERNS.filter((p) => p.re.test(text)).map((p) => p.flag);
}

// Detects checkable figures: numbers with %, €, $, or next to financial words.
export function detectNumbers(text = "") {
  return /\d[\d.,]*\s?(%|€|\$|eur|usd|m\b|bn\b|million|billion)|[€$]\s?\d|\b(revenue|profit|earnings|debt|margin|p\/e|dividend|fee)s?\b[^.]{0,40}\d/i.test(text);
}

// --- 3. Main scoring --------------------------------------------------------
/**
 * @param {object} p
 * @param {string} p.url             optional link
 * @param {string} p.sourceType      key of SOURCE_TYPES (used if no URL)
 * @param {string} p.argument        "It will go up because ..."
 * @param {string} p.wrongIf         "I'm wrong if ..."
 * @param {string} p.risk            named risk
 * @param {boolean} p.recent         source is from the last 3 months   (Currency)
 * @param {boolean} p.hasNumbers     contains checkable numbers (revenue, profit, fees) (Accuracy)
 * @param {boolean} p.secondSource   another independent source confirms it (Accuracy)
 * @param {string} p.authorGains     "no" | "yes" | "unknown"  — does the author profit if you buy? (Purpose)
 * @returns {{score:number, grade:string, color:string, breakdown:Array, hypeFlags:string[]}}
 */
export function scoreEvidence(p) {
  const breakdown = [];
  const add = (criterion, points, max, why) => breakdown.push({ criterion, points, max, why });

  // Authority (0–30)
  const src = p.url ? detectSource(p.url) : SOURCE_TYPES[p.sourceType] || { tier: 0, label: "No source given" };
  const authority = Math.round((Math.min(src.tier, 3) / 3) * 30);
  add("Authority: who made it?", authority, 30, src.label);

  // Currency (0–10)
  add("Currency: is it recent?", p.recent ? 10 : 0, 10,
    p.recent ? "From the last 3 months" : "Old or undated: prices and facts may have changed");

  // Accuracy (0–25) — numbers detected automatically from the text unless passed in
  const hasNumbers = typeof p.hasNumbers === "boolean" ? p.hasNumbers : detectNumbers(`${p.argument || ""} ${p.text || ""}`);
  add("Accuracy: checkable numbers?", hasNumbers ? 15 : 0, 15,
    hasNumbers ? "Contains numbers you can verify" : "No numbers: only opinions");
  add("Accuracy: confirmed elsewhere?", p.secondSource ? 10 : 0, 10,
    p.secondSource ? "A second, independent source agrees" : "Only one source");

  // Purpose (0–15)
  const purposePts = p.authorGains === "no" ? 15 : p.authorGains === "unknown" ? 5 : 0;
  add("Purpose: does the author gain if you buy?", purposePts, 15,
    p.authorGains === "no" ? "No obvious conflict of interest"
      : p.authorGains === "unknown" ? "Unknown: check if they own it or sell something"
      : "Yes: they profit from your trust (conflict of interest)");

  // Hypothesis quality (0–20)
  const hasWrongIf = (p.wrongIf || "").trim().length > 8;
  const hasRisk = (p.risk || "").trim().length > 8;
  add("Hypothesis: says when it would be wrong?", hasWrongIf ? 10 : 0, 10,
    hasWrongIf ? "Testable: names what would prove it wrong" : "Not testable: no 'I'm wrong if'");
  add("Risk: names what could go wrong?", hasRisk ? 10 : 0, 10,
    hasRisk ? "Risk is named" : "No risk named");

  // Hype penalty (up to −20)
  const hypeFlags = detectHype(`${p.argument || ""} ${p.wrongIf || ""}`);
  const penalty = Math.min(hypeFlags.length * 7, 20);
  if (penalty) add("Hype language", -penalty, 0, hypeFlags.join(" · "));

  const score = Math.max(0, Math.min(100, breakdown.reduce((s, b) => s + b.points, 0)));
  return { score, ...gradeFor(score), breakdown, hypeFlags };
}

// Grade + colour thresholds, shared so rescaled scores use the same bands.
export function gradeFor(score) {
  const grade = score >= 75 ? "Strong evidence" : score >= 50 ? "Some evidence" : score >= 25 ? "Weak evidence" : "Pure hype";
  const color = score >= 75 ? "green" : score >= 50 ? "yellow" : score >= 25 ? "orange" : "red";
  return { grade, color };
}

// Example:
// scoreEvidence({ url: "https://www.tiktok.com/@maxrich.money/...", argument: "NEXA is the next 100x, get in before Friday",
//   wrongIf: "", risk: "", recent: true, hasNumbers: false, secondSource: false, authorGains: "unknown" })
// → low score, grade "Pure hype", flags: huge returns + time pressure
