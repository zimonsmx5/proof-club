// Run with: npm test   (uses Node's built-in test runner, no extra packages)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { detectHype, detectNumbers, newestDate, scoreEvidence } from './evidenceScore.js'
import { CASES, NOW } from './evidenceScore.cases.js'

const row = (r, prefix) => r.breakdown.find((b) => b.criterion.startsWith(prefix))

for (const c of CASES) {
  test(`grade: ${c.name} → ${c.expect}`, () => {
    const r = scoreEvidence({ ...c.input, now: NOW })
    assert.equal(r.grade, c.expect, `score ${r.score}: ${JSON.stringify(r.breakdown.map((b) => [b.criterion, b.points]))}`)
  })
}

test('1. price moves are not checkable numbers, financial figures are', () => {
  assert.equal(detectNumbers('The stock is up 300% this year, 10x soon'), false)
  assert.equal(detectNumbers('Price went from €5 to €20'), false)
  assert.equal(detectNumbers('Revenue fell 12% to €18m'), true)
  assert.equal(detectNumbers('P/E ratio of 14 and a dividend of 3%'), true)
  assert.equal(detectNumbers('Revenue will 10x'), false)
  assert.equal(detectNumbers('Signed a supply deal worth €30m over 3 years'), true)
  assert.equal(detectNumbers('A €30m contract with a carmaker'), true)
  assert.equal(detectNumbers('Signed a big deal with a carmaker'), false)
  assert.equal(detectNumbers('Shares jumped 40% after the deal'), false)
})

test('2. a date older than 6 months overrides the "recent" tap', () => {
  const r = scoreEvidence({ url: 'https://www.reuters.com/a', argument: 'Revenue rose 20% to €5bn in March 2024.',
    recent: true, now: NOW })
  assert.equal(row(r, 'Currency').points, 0)
  assert.match(row(r, 'Currency').why, /March 2024/)
  assert.equal(newestDate('Q3 2026 and 2025').toISOString().slice(0, 10), '2026-09-30')
})

test('3. conflict-of-interest words set "author gains" to yes', () => {
  for (const t of ['link in bio', 'use my code ABC', 'join my paid group', 'signals group', 'affiliate link', 'sponsored', 'I own a lot']) {
    const r = scoreEvidence({ argument: `Revenue up 10% to €1m. ${t}`, authorGains: 'no', now: NOW })
    assert.equal(row(r, 'Purpose').points, 0, t)
  }
})

test('4. "wrong if" needs a measurable condition', () => {
  const vague = scoreEvidence({ argument: 'x', wrongIf: 'if it goes down', now: NOW })
  const good = scoreEvidence({ argument: 'x', wrongIf: 'the next earnings report shows lower revenue', now: NOW })
  assert.equal(row(vague, 'Hypothesis').points, 0)
  assert.match(row(vague, 'Hypothesis').why, /vague/i)
  assert.equal(row(good, 'Hypothesis').points, 10)
})

test('5. a second source on the same domain is not independent', () => {
  const r = scoreEvidence({ url: 'https://www.ft.com/a', secondSourceUrl: 'https://ft.com/b', secondSource: true,
    argument: 'Revenue up 10% to €1m', now: NOW })
  assert.equal(row(r, 'Accuracy: confirmed').points, 0)
  assert.match(row(r, 'Accuracy: confirmed').why, /same site/)
})

test('6. vague language is penalised', () => {
  const r = scoreEvidence({ argument: 'Trust me, it might be easy money', now: NOW })
  assert.ok(row(r, 'Vague language').points < 0)
})

test('7. crypto slang and Lithuanian hype are flagged', () => {
  assert.ok(detectHype('diamond hands, wen lambo').length > 0)
  assert.ok(detectHype('visi perka').length > 0)
  assert.ok(detectHype('paskutinė proga').length > 0)
  assert.ok(detectHype('garantuota grąža').length > 0)
  assert.ok(detectHype('x10 kol nevėlu').length > 0)
})
