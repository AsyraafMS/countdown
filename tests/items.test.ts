import { describe, expect, it } from 'vitest'
import { parseItems } from '../src/lib/items'

const exam = { id: '1', title: 'Maths exam', date: '2027-01-22' }

describe('parseItems', () => {
  it('reads back saved items', () => {
    const items = [exam, { id: '2', title: 'Trip', date: '2028-02-29' }]
    expect(parseItems(JSON.stringify(items))).toEqual(items)
  })

  it.each([null, '', '{oops', 'null', '42', '{"id":"1"}'])('returns [] for %j', (raw) => {
    expect(parseItems(raw)).toEqual([])
  })

  it.each([
    ['null entry', null],
    ['string entry', 'exam'],
    ['missing id', { title: 'x', date: '2027-01-22' }],
    ['non-string title', { ...exam, title: 7 }],
    ['blank title', { ...exam, title: '  ' }],
    ['missing date', { id: '1', title: 'x' }],
    ['impossible day', { ...exam, date: '2026-02-31' }],
    ['29 Feb outside a leap year', { ...exam, date: '2027-02-29' }],
    ['impossible month', { ...exam, date: '2026-13-01' }],
    ['date with a time', { ...exam, date: '2026-12-23T00:00' }],
    ['unpadded date', { ...exam, date: '2026-1-2' }],
  ])('drops an entry with %s and keeps the valid one', (_name, bad) => {
    expect(parseItems(JSON.stringify([bad, exam]))).toEqual([exam])
  })
})
