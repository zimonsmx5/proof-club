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

// --- 2. Hype and vague language -----------------------------------------------
const HYPE_PATTERNS = [
  { re: /\b\d{2,}x\b|\bx\d{2,}\b|to the moon|\bmoon(ing)?\b|\blambo\b|🚀/i, flag: "Promises huge returns" },
  { re: /guarantee|garantuot|can'?t lose|risk[- ]?free|sure thing|never fails|always goes up/i, flag: "Claims certainty (overconfidence)" },
  { re: /everyone|all my friends|whole (group|chat)|everybody is buying|visi perka|\bape[sd]? in\b/i, flag: "'Everyone is buying' (herding)" },
  { re: /last chance|before (it'?s too late|friday|tomorrow)|don'?t miss|fomo|now or never|paskutin[eė] proga|kol nev[eė]lu/i, flag: "Time pressure (fear of missing out)" },
  { re: /insider|secret|leak|my source/i, flag: "Unverifiable 'secret' information" },
  { re: /all in|yolo|diamond hands/i, flag: "'All in': no diversification" },
  { re: /\bpump(ing|ed)?\b/i, flag: "Pump language (possible pump-and-dump)" },
];

export function detectHype(text = "") {
  return HYPE_PATTERNS.filter((p) => p.re.test(text)).map((p) => p.flag);
}

const VAGUE_PATTERNS = [
  { re: /\b(could|might)\b/i, flag: "'could / might' instead of facts" },
  { re: /huge potential/i, flag: "'huge potential'" },
  { re: /the next (big|tesla|apple|nvidia|bitcoin)/i, flag: "'the next big thing'" },
  { re: /trust me/i, flag: "'trust me'" },
  { re: /easy money/i, flag: "'easy money'" },
];

export function detectVague(text = "") {
  return VAGUE_PATTERNS.filter((p) => p.re.test(text)).map((p) => p.flag);
}

// --- 3. Checkable financial figures --------------------------------------------
// Only real financial figures count. Price moves ("up 300%", "10x") are not evidence.
const FIN_WORDS = /\b(revenue|revenues|sales|turnover|profit|profits|net income|loss|losses|margin|margins|debt|earnings|eps|p\/e|pe ratio|dividend|dividends|fees?|expense ratio|ter|cash ?flow|free cash flow|ebitda|pajamos|pajam[uų]|pelnas|peln[oą]|skola|dividendai)\b/gi;
const NUMBER = /[€$]?\s?\d[\d.,]*\s?(%|€|\$|eur|usd|m\b|bn\b|million|billion|mln|mlrd)?(x\b)?/gi;

// Business figures (deal, contract, order values) count too, but only with a currency amount ("€30m supply deal").
const DEAL_WORDS = /\b(deal|deals|contract|contracts|order|orders|backlog|agreement)\b/gi;
const MONEY = /([€$]\s?\d[\d.,]*\s?(m|bn|k|million|billion|mln|mlrd)?\b|\d[\d.,]*\s?(m|bn|million|billion|mln|mlrd)?\s?(€|\$|eur|usd)\b)/i;

export function detectNumbers(text = "") {
  for (const m of text.matchAll(DEAL_WORDS)) {
    const window = text.slice(Math.max(0, m.index - 30), m.index + m[0].length + 40);
    if (MONEY.test(window)) return true;
  }
  for (const m of text.matchAll(FIN_WORDS)) {
    const window = text.slice(Math.max(0, m.index - 30), m.index + m[0].length + 40);
    for (const n of window.matchAll(NUMBER)) {
      if (!/\d/.test(n[0]) || n[2]) continue; // "10x" is a price claim, not a figure
      if (/^(19|20)\d{2}$/.test(n[0].trim())) continue; // a year alone is not a figure
      return true;
    }
  }
  return false;
}

// --- 4. Dates in the text --------------------------------------------------------
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

// Returns the newest date mentioned in the text (end of the period named), or null.
export function newestDate(text = "") {
  const found = [];
  const end = (y, m) => new Date(Date.UTC(y, m + 1, 0)); // last day of month m
  let rest = text; // specific dates are blanked out so their year is not counted again as "the whole year"
  const take = (re, toDate) => {
    rest = rest.replace(re, (...m) => { found.push(toDate(m)); return " "; });
  };
  take(/\b((?:19|20)\d{2})-(\d{2})(?:-(\d{2}))?\b/g, (m) => end(+m[1], +m[2] - 1));
  take(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+((?:19|20)\d{2})\b/gi,
    (m) => end(+m[2], MONTHS.indexOf(m[1].toLowerCase())));
  take(/\bQ([1-4])\s*((?:19|20)\d{2})\b/gi, (m) => end(+m[2], +m[1] * 3 - 1));
  for (const m of rest.matchAll(/\b((?:19|20)\d{2})\b/g)) found.push(end(+m[1], 11));
  return found.length ? new Date(Math.max(...found)) : null;
}

const monthYear = (d) => d.toLocaleString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

// --- 5. Conflict of interest from the text ----------------------------------------
const CONFLICT = /link in bio|use my code|my course|paid group|signals? group|affiliate|sponsored|\bi own\b|all in/i;

// --- 6. Testable "wrong if" -----------------------------------------------------------
const MEASURABLE = /\d|%|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b|\bQ[1-4]\b|earnings report|quarterly (report|results)|annual report|results|guidance|dividend (cut|cancel)|lawsuit|delist|bankrupt|default|regulator|ban\b/i;

const domainOf = (u = "") => {
  const m = u.toLowerCase().match(/^(?:https?:\/\/)?(?:www\.)?([^/?#\s]+)/);
  return m ? m[1] : "";
};

// --- 7. Main scoring ---------------------------------------------------------------
/**
 * @param {object} p
 * @param {string} p.url             optional link
 * @param {string} p.sourceType      key of SOURCE_TYPES (used if no URL)
 * @param {string} p.argument        "It will go up because ..." (or the evidence text)
 * @param {string} p.wrongIf         "I'm wrong if ..."
 * @param {string} p.risk            named risk
 * @param {boolean} p.recent         user says: from the last 3 months   (Currency)
 * @param {boolean} p.hasNumbers     optional override; otherwise detected from the text (Accuracy)
 * @param {boolean} p.secondSource   user says: another independent source confirms it (Accuracy)
 * @param {string} p.secondSourceUrl optional link to the second source (else a second link in the text is used)
 * @param {string} p.authorGains     "no" | "yes" | "unknown"  — does the author profit if you buy? (Purpose)
 * @param {Date}   p.now             optional "today" (for tests)
 * @returns {{score:number, grade:string, color:string, breakdown:Array, hypeFlags:string[]}}
 */
export function scoreEvidence(p) {
  const breakdown = [];
  const add = (criterion, points, max, why) => breakdown.push({ criterion, points, max, why });
  const text = `${p.argument || ""} ${p.text || ""}`;
  const now = p.now || new Date();

  // Authority (0–30)
  const src = p.url ? detectSource(p.url) : SOURCE_TYPES[p.sourceType] || { tier: 0, label: "No source given" };
  const authority = Math.round((Math.min(src.tier, 3) / 3) * 30);
  add("Authority: who made it?", authority, 30, src.label);

  // Currency (0–10): a date in the text older than 6 months overrides the tap.
  const newest = newestDate(text);
  const sixMonthsAgo = new Date(now); sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const stale = newest && newest < sixMonthsAgo;
  const recent = !!p.recent && !stale;
  add("Currency: is it recent?", recent ? 10 : 0, 10,
    stale ? `Newest date in the text is ${monthYear(newest)}, more than 6 months ago`
      : recent ? "From the last 3 months" : "Old or undated: prices and facts may have changed");

  // Accuracy (0–25)
  const hasNumbers = typeof p.hasNumbers === "boolean" ? p.hasNumbers : detectNumbers(text);
  add("Accuracy: checkable numbers?", hasNumbers ? 15 : 0, 15,
    hasNumbers ? "Contains financial figures you can verify (revenue, profit, debt…)"
      : "No financial figures: price moves and opinions are not evidence");
  const links = text.match(/https?:\/\/[^\s)]+/g) || [];
  const secondUrl = p.secondSourceUrl || links.find((l) => domainOf(l) !== "" && l !== p.url) || "";
  const sameDomain = p.secondSource && p.url && secondUrl && domainOf(secondUrl) === domainOf(p.url);
  add("Accuracy: confirmed elsewhere?", p.secondSource && !sameDomain ? 10 : 0, 10,
    sameDomain ? `Second source is on the same site (${domainOf(p.url)}), so it is not independent`
      : p.secondSource ? "A second, independent source agrees" : "Only one source");

  // Purpose (0–15): conflict-of-interest words in the text override the tap.
  const conflict = text.match(CONFLICT);
  const gains = conflict ? "yes" : p.authorGains;
  const purposePts = gains === "no" ? 15 : gains === "unknown" ? 5 : 0;
  add("Purpose: does the author gain if you buy?", purposePts, 15,
    conflict ? `Yes: the text says "${conflict[0]}", so the author profits if you buy`
      : gains === "no" ? "No obvious conflict of interest"
      : gains === "unknown" ? "Unknown: check if they own it or sell something"
      : "Yes: they profit from your trust (conflict of interest)");

  // Hypothesis quality (0–20)
  const wrongIf = (p.wrongIf || "").trim();
  const testable = wrongIf.length > 8 && MEASURABLE.test(wrongIf);
  add("Hypothesis: says when it would be wrong?", testable ? 10 : 0, 10,
    testable ? "Testable: names a measurable condition that would prove it wrong"
      : wrongIf.length > 8 ? "Too vague to test: add a number, date or event (e.g. 'next earnings report shows falling revenue')"
      : "Not testable: no 'I'm wrong if'");
  const hasRisk = (p.risk || "").trim().length > 8;
  add("Risk: names what could go wrong?", hasRisk ? 10 : 0, 10,
    hasRisk ? "Risk is named" : "No risk named");

  // Ticked boxes with nothing in the text to back them up count for half.
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const unsupported = !hasNumbers && !newest && (!p.url || words < 8);
  if (unsupported) {
    const ticked = breakdown.filter((b) => /^(Authority|Currency|Accuracy|Purpose)/.test(b.criterion))
      .reduce((t, b) => t + b.points, 0);
    const cut = Math.round(ticked / 2);
    if (cut) add("Unsupported claims", -cut, 0, "Nothing in the text can be checked (no figures, no dates), so the ticked answers count for half");
  }

  // Hype penalty (up to −20)
  const hypeFlags = detectHype(`${p.argument || ""} ${p.text || ""} ${p.wrongIf || ""}`);
  const penalty = Math.min(hypeFlags.length * 7, 20);
  if (penalty) add("Hype language", -penalty, 0, hypeFlags.join(" · "));

  // Vague-language penalty (up to −12)
  const vague = detectVague(`${text} ${p.wrongIf || ""}`);
  const vaguePenalty = Math.min(vague.length * 4, 12);
  if (vaguePenalty) add("Vague language", -vaguePenalty, 0, vague.join(" · "));

  const score = Math.max(0, Math.min(100, breakdown.reduce((s, b) => s + b.points, 0)));
  return { score, ...gradeFor(score), breakdown, hypeFlags };
}

// Grade + colour thresholds, shared so rescaled scores use the same bands.
export function gradeFor(score) {
  const grade = score >= 75 ? "Strong evidence" : score >= 50 ? "Some evidence" : score >= 25 ? "Weak evidence" : "Pure hype";
  const color = score >= 75 ? "green" : score >= 50 ? "yellow" : score >= 25 ? "orange" : "red";
  return { grade, color };
}

// --- 8. Hype X-ray ------------------------------------------------------------------
// Splits text into segments: hype phrases (red, with a short label) and checkable facts (green, with a label).
const HYPE_LABELS = ["huge returns", "certainty", "herding", "time pressure", "secret info", "all in", "pump"];
const OFFICIAL = /\b(annual report|quarterly (report|results)|company report|official filing|investor relations|sec\.gov|eurostat|central bank)\b/gi;

export function xray(text = "") {
  const marks = [];
  const add = (re, kind, label) => {
    const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
    for (const m of text.matchAll(g)) {
      if (!m[0].trim()) continue;
      let end = m.index + m[0].length;
      while (end < text.length && /[a-zA-Zą-žĄ-Ž]/.test(text[end]) && /[a-zA-Zą-žĄ-Ž]$/.test(m[0])) end++; // whole word: "guaranteed"
      marks.push({ start: m.index, end, kind, label });
    }
  };
  HYPE_PATTERNS.forEach((p, i) => add(p.re, "hype", HYPE_LABELS[i]));
  VAGUE_PATTERNS.forEach((p) => add(p.re, "hype", "vague"));
  add(CONFLICT, "hype", "author gains");
  // Facts: a financial word and the figure next to it, deal values with an amount, dates, official sources.
  add(/\b(revenue|revenues|sales|turnover|profit|net income|net loss|loss|margin|debt|earnings|eps|p\/e|dividend|fees?|cash ?flow|ebitda)\b[^.;\n]{0,25}?[€$]?\d[\d.,]*\s?(%|m\b|bn\b|million|billion|€)?/gi, "fact", "figure");
  add(/[€$]\s?\d[\d.,]*\s?(m|bn|million|billion)?\b[^.;\n]{0,20}?\b(deal|contract|order|orders)\b|\b(deal|contract|orders?)\b[^.;\n]{0,25}?[€$]\s?\d[\d.,]*\s?(m|bn|million|billion)?\b/gi, "fact", "figure");
  add(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(19|20)\d{2}\b|\bQ[1-4]\s*(19|20)\d{2}\b|\b(19|20)\d{2}-\d{2}(-\d{2})?\b/gi, "fact", "date");
  add(OFFICIAL, "fact", "official source");
  for (const m of text.matchAll(/https?:\/\/[^\s)]+/g)) {
    const t = detectSource(m[0]).tier;
    if (t >= 2) marks.push({ start: m.index, end: m.index + m[0].length, kind: "fact", label: "checkable source" });
  }
  // Keep the earliest, then longest, non-overlapping marks.
  marks.sort((a, b) => a.start - b.start || b.end - a.end);
  const segs = [];
  let pos = 0;
  for (const m of marks) {
    if (m.start < pos) continue;
    if (m.start > pos) segs.push({ text: text.slice(pos, m.start) });
    segs.push({ text: text.slice(m.start, m.end), kind: m.kind, label: m.label });
    pos = m.end;
  }
  if (pos < text.length) segs.push({ text: text.slice(pos) });
  return segs;
}
