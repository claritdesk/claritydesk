import { describe, expect, it } from 'vitest'
import { findDuplicates, findMissing, parseCsv } from './quality'

const sample = 'name,email,amount\nSam,sam@example.com,20\nAli,,35\nSam,sam@example.com,20\n'

describe('ClarityDesk checks', () => {
  it('finds the missing email', () =>
    expect(findMissing(parseCsv(sample))).toEqual([{ row: 2, column: 'email' }]))
  it('finds the repeated record', () =>
    expect(findDuplicates(parseCsv(sample))).toEqual([{ row: 3, firstRow: 1 }]))
  it('rejects empty, header-only and broken files', () => {
    expect(() => parseCsv('  ')).toThrow('empty')
    expect(() => parseCsv('a,b\n')).toThrow('no data')
    expect(() => parseCsv('a,b\n"x,1')).toThrow('could not be read')
    expect(() => parseCsv('a,b\n1')).toThrow('different number')
  })
  it('does not change the data', () => {
    const data = parseCsv(sample)
    const before = structuredClone(data)
    findMissing(data); findDuplicates(data)
    expect(data).toEqual(before)
  })
})
