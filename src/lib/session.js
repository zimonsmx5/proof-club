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
      // Empty on purpose: the group must set its own numbers in the risk simulator.
      pessimistic: { returnPct: 0, prob: 0 },
      realistic: { returnPct: 0, prob: 0 },
      optimistic: { returnPct: 0, prob: 0 },
      cantEstimate: false,
      confirmed: false, // set when the group leaves step 3 with valid numbers
    },
    biasAnswers: {},
    gutVotes: [], // gut check before step 1: [{ member, choice: 'invest' | 'dont', confidence }]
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

export function saveHistory(list) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(list))
}
