import { describe, expect, it } from 'vitest'
import { daysLeft, formatDate, progressPct, sortItems } from '../src/lib/dates'

const TODAY = '2026-12-23'

describe('daysLeft', () => {
  it.each([
    ['2026-12-23', 0],
    ['2026-12-24', 1],
    ['2026-11-23', -30],
    ['2027-12-23', 365],
  ])('from 2026-12-23 to %s is %i', (target, expected) => {
    expect(daysLeft(TODAY, target)).toBe(expected)
  })
})

describe('progressPct', () => {
  it.each([
    ['2027-01-22', 0],
    ['2026-12-23', 100],
    ['2027-01-07', 50],
    ['2027-03-01', 0],
    ['2026-12-01', 100],
  ])('of a 30 day window ending %s is %i', (target, expected) => {
    expect(progressPct(TODAY, target, 30)).toBe(expected)
  })

  it('is never negative zero', () => {
    expect(Object.is(progressPct('2026-01-01', '2027-01-02', 365), 0)).toBe(true)
  })
})

describe('sortItems', () => {
  const items = [
    { id: 'b', date: '2027-02-01' },
    { id: 'a', date: '2026-12-01' },
    { id: 'c', date: '2026-12-24' },
    { id: 'd', date: '2026-12-24' },
  ]

  it('puts the nearest first, passed last, and keeps input order for equal dates', () => {
    expect(sortItems(items, TODAY).map((item) => item.id)).toEqual(['c', 'd', 'b', 'a'])
  })

  it('treats today as upcoming and orders passed items ascending', () => {
    const dates = ['2026-12-22', '2026-12-24', '2026-11-01', '2026-12-23'].map((date) => ({ date }))
    expect(sortItems(dates, TODAY).map((item) => item.date)).toEqual([
      '2026-12-23',
      '2026-12-24',
      '2026-11-01',
      '2026-12-22',
    ])
  })

  it('does not mutate its input', () => {
    sortItems(items, TODAY)
    expect(items.map((item) => item.id)).toEqual(['b', 'a', 'c', 'd'])
  })
})

describe('formatDate', () => {
  it.each([
    ['2026-12-23', '23 Dec 2026'],
    ['2027-01-05', '5 Jan 2027'],
  ])('%s reads %s', (date, expected) => {
    expect(formatDate(date)).toBe(expected)
  })
})
