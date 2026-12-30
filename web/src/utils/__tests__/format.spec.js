import { describe, expect, it } from 'vitest'

import { formatDate, formatPrice } from '../format'

describe('formatPrice', () => {
  it('shows an amount in bani as lei, in Romanian format', () => {
    // \u00a0 is the non-breaking space that Intl puts before the currency.
    expect(formatPrice(123450)).toBe('1.234,50\u00a0RON')
  })
})

describe('formatDate', () => {
  it('shows an ISO date in Romanian, in the local time zone', () => {
    const iso = new Date(2027, 0, 15, 18, 30).toISOString()

    expect(formatDate(iso)).toBe('15 ianuarie 2027 la 18:30')
  })
})
