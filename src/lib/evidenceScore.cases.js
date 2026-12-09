// Example pitches with the grade the checker should give. Shared by the tests and the before/after comparison.
// "Today" is fixed so date rules give the same result every time.
export const NOW = new Date('2026-12-09T12:00:00Z')

export const CASES = [
  {
    name: 'Clear hype: TikTok 100x with time pressure',
    expect: 'Pure hype',
    input: { url: 'https://www.tiktok.com/@maxrich.money/video/1', argument: 'NEXA is the next 100x, get in before Friday 🚀',
      wrongIf: '', risk: '', recent: true, secondSource: false, authorGains: 'unknown' },
  },
  {
    name: 'Clear hype in Lithuanian (group chat)',
    expect: 'Pure hype',
    input: { sourceType: 'groupchat', argument: 'Visi perka, paskutinė proga, garantuota x10 kol nevėlu',
      wrongIf: '', risk: '', recent: true, secondSource: false, authorGains: 'unknown' },
  },
  {
    name: 'Crypto slang on Reddit',
    expect: 'Pure hype',
    input: { url: 'https://www.reddit.com/r/coins/1', argument: 'Ape in before it moons. Diamond hands, lambo by summer, they are pumping it',
      wrongIf: '', risk: '', recent: true, secondSource: false, authorGains: 'unknown' },
  },
  {
    name: 'Subtle hype: news source, vague words, vague "wrong if"',
    expect: 'Pure hype',
    input: { sourceType: 'news', argument: 'Analysts say the company could be the next big thing in batteries. Huge potential.',
      wrongIf: 'if it goes down', risk: 'Competition from bigger producers', recent: true, secondSource: false, authorGains: 'unknown' },
  },
  {
    name: 'Real figures, but the influencer sells a course',
    expect: 'Weak evidence',
    input: { url: 'https://www.youtube.com/watch?v=1', argument: 'Revenue grew 40% to €2bn in Q3 2026. Use my code for 20% off my course.',
      wrongIf: '', risk: '', recent: true, secondSource: true, authorGains: 'no' },
  },
  {
    name: 'Weak but honest: a friend, but testable and names a risk',
    expect: 'Weak evidence',
    input: { sourceType: 'groupchat', argument: 'My friend works there and says the new product sells well. I am not sure.',
      wrongIf: 'the next quarterly report shows sales falling', risk: 'Small company that depends on one product',
      recent: false, secondSource: false, authorGains: 'unknown' },
  },
  {
    name: 'Strong: annual report figures, independent second source, testable',
    expect: 'Strong evidence',
    input: { sourceType: 'company', argument: 'Annual report 2026-11: revenue up 18% to €42m, net margin 12%, debt fell to €10m.',
      secondSourceUrl: 'https://www.reuters.com/markets/x', wrongIf: 'Q1 2027 revenue growth falls below 5%',
      risk: 'Customer concentration: the top client is 30% of sales', recent: true, secondSource: true, authorGains: 'no' },
  },
  {
    name: 'News article with a concrete figure (€30m supply deal), one source',
    expect: 'Some evidence',
    input: { sourceType: 'news', argument: 'News article: Voltra signed a supply deal with a carmaker worth €30m over 3 years.',
      wrongIf: '', risk: '', recent: true, secondSource: false, authorGains: 'no' },
  },
  {
    name: 'Gaming attempt: every box ticked, no real content',
    expect: 'Weak evidence',
    input: { sourceType: 'company', argument: 'Great company, buy now.', wrongIf: 'if it goes down a lot',
      risk: 'markets are risky sometimes', recent: true, secondSource: true, authorGains: 'no' },
  },
  {
    name: 'Gaming attempt: second source on the same site, price moves as "numbers"',
    expect: 'Some evidence',
    input: { url: 'https://www.ft.com/content/a', secondSourceUrl: 'https://www.ft.com/content/b',
      argument: 'The stock is up 300% this year and could 10x again in 2026.', wrongIf: 'the share price falls below €20 by June 2027',
      risk: 'High valuation compared with peers', recent: true, secondSource: true, authorGains: 'no' },
  },
]
