// Session shape (see CLAUDE.md "Data model").
export function newSession(groupName = '', members = []) {
  return {
    group: { name: groupName, members },
    proposal: {
      proposer: members[0] || '',
      asset: '',
      assetType: 'stock',
      amount: 100,
      hypothesis: '',
      wrongIf: '',
      reason: '',
      sourceUrl: '',
      sourceType: 'tiktok',
      recent: 'unknown',
      secondSource: 'unknown',
      authorGains: 'unknown',
    },
    evidence: [],
    scenarios: {
      pessimistic: { returnPct: -30, prob: 25 },
      realistic: { returnPct: 5, prob: 50 },
      optimistic: { returnPct: 40, prob: 25 },
      cantEstimate: false,
    },
    biasAnswers: {},
    votes: [],
    verdict: null,
    createdAt: new Date().toISOString(),
  }
}

export const HISTORY_KEY = 'proofclub.history'

export function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []
  } catch {
    return []
  }
}
