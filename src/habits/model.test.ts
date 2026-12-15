import { describe, expect, it } from 'vitest'
import { addDays } from '../lib/dates'
import { CARDS, CARD_GROUPS, card, cardOfDay } from '../lib/cards'
import { emptyData, sampleData } from '../lib/store'
import { MAX_SCORE, MOVES, SELF_CHECK, band, hits, newlyDone, vagueAction } from './model'

const REF = '2026-03-15'

describe('habits', () => {
  it('has ten moves, each statement pointing at one of them', () => {
    expect(MOVES.map((m) => m.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(SELF_CHECK.every((q) => MOVES.some((m) => m.n === q.move))).toBe(true)
    expect(MAX_SCORE).toBe(75)
  })

  it('bands the self-check score', () => {
    expect(band(15)).toMatch(/Just starting/)
    expect(band(30)).toMatch(/Just starting/)
    expect(band(31)).toMatch(/Finding/)
    expect(band(47)).toMatch(/Solid/)
    expect(band(63)).toMatch(/Nearly/)
  })

  it('marks which periods have a log entry, oldest first', () => {
    const log = [REF, addDays(REF, -8), addDays(REF, -30)]
    expect(hits(log, 4, 7, REF)).toEqual([false, false, true, true])
    expect(hits(log, 3, 1, REF)).toEqual([false, false, true])
    expect(hits([], 2, 7, REF)).toEqual([false, false])
  })

  it('flags vague next actions only', () => {
    expect(vagueAction('Look into new insurance')).toMatch(/look into/)
    expect(vagueAction('handle')).toMatch(/handle/)
    expect(vagueAction('Handlebar tape: buy at bike shop')).toBeNull()
    expect(vagueAction('Call optometrist to confirm Wednesday')).toBeNull()
  })

  it('detects moves from the data and skips ones already dated', () => {
    expect(newlyDone(emptyData())).toEqual([])
    const d = sampleData()
    // Sample week: lists filled, projects have next actions except one, a review on record, items still in In.
    expect(newlyDone(d)).toContain(9)
    expect(newlyDone(d)).not.toContain(4)
    d.inbox = []
    expect(newlyDone(d)).toContain(4)
    d.habits.moves[4] = REF
    expect(newlyDone(d)).not.toContain(4)
  })

  it('gives every move a why card', () => {
    expect(MOVES.every((m) => card(m.why))).toBe(true)
  })

  it('shows one card a day and walks the whole deck', () => {
    expect(CARDS.map((c) => c.n)).toEqual(Array.from({ length: 64 }, (_, i) => i + 1))
    const deck = Array.from({ length: 64 }, (_, i) => cardOfDay(addDays(REF, i)).n)
    expect(new Set(deck).size).toBe(64)
    expect(cardOfDay(addDays(REF, 64))).toBe(cardOfDay(REF))
    expect(cardOfDay('2025-06-01')).toBeDefined() // before the deck's start date
  })

  it('puts every card in exactly one group', () => {
    const grouped = CARD_GROUPS.flatMap((g) => g.cards).sort((a, b) => a - b)
    expect(grouped).toEqual(CARDS.map((c) => c.n))
  })
})
