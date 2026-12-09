// "Good process vs good outcome": judge the decision by how the file was built, separately from what happened.
import { computeVerdict, detectBiases, evidenceStats, riskStats } from './verdict.js'

export function processChecks(s) {
  const ev = evidenceStats(s.evidence)
  const risk = riskStats(s)
  const biases = detectBiases(s).filter((b) => b.detected).length
  const v = computeVerdict(s)
  return [
    { label: 'The pitch said what would prove it wrong', ok: (s.proposal.wrongIf || '').trim().length > 0 },
    { label: 'Evidence for scored 50 or more on average', ok: ev.avgFor >= 50, detail: `${ev.avgFor}/100` },
    { label: 'Risk was estimated, or uncertainty admitted', ok: risk.confirmed },
    { label: 'Fewer than 2 biases detected', ok: biases < 2, detail: `${biases} of 4` },
    { label: 'No groupthink warning', ok: !v.groupthink },
  ]
}

export function processQuality(s) {
  const checks = processChecks(s)
  const passed = checks.filter((c) => c.ok).length
  return { checks, passed, good: passed >= 4 }
}

// The four cells of the 2×2, keyed by process (good/bad) and outcome (held/failed).
export const QUADRANTS = {
  'good-held': { title: 'Deserved success', text: 'Good process, good outcome. Repeat the process.' },
  'good-failed': { title: 'Bad luck', text: 'Good process, bad outcome. The decision was still sound: that is luck, not a lack of skill.' },
  'bad-held': { title: 'Dumb luck', text: 'Weak process, good outcome. Do not mistake luck for skill or repeat the shortcut.' },
  'bad-failed': { title: 'Deserved failure', text: 'Weak process, bad outcome. Fix the process before the next decision.' },
}
