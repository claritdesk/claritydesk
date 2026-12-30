import Papa from 'papaparse'

export type Data = { columns: string[]; rows: string[][] }

/** Turns CSV text into columns and rows, or throws a readable error. */
export function parseCsv(text: string): Data {
  if (!text.trim()) throw new Error('This file is empty. Choose a CSV with a header row and data.')
  const result = Papa.parse<string[]>(text.replace(/^\uFEFF/, ''), { delimiter: ',', skipEmptyLines: 'greedy' })
  if (result.errors.length || text.includes('\0'))
    throw new Error('This file could not be read. Check it is a CSV and that all quotes are closed.')
  const [columns, ...rows] = result.data
  if (!rows.length) throw new Error('This file has column names but no data rows.')
  const bad = rows.findIndex((r) => r.length !== columns.length)
  if (bad >= 0) throw new Error(`Data row ${bad + 1} has a different number of values from the header.`)
  return { columns, rows }
}

/** Every empty (or spaces-only) cell. Row numbers start at 1, not counting the header. */
export function findMissing({ columns, rows }: Data) {
  return rows.flatMap((row, i) =>
    row.flatMap((value, c) => (value.trim() ? [] : [{ row: i + 1, column: columns[c] }])))
}

/** Rows that exactly repeat an earlier row. */
export function findDuplicates({ rows }: Data) {
  const seen = new Map<string, number>()
  return rows.flatMap((row, i) => {
    const key = JSON.stringify(row)
    const first = seen.get(key)
    if (first !== undefined) return [{ row: i + 1, firstRow: first }]
    seen.set(key, i + 1)
    return []
  })
}
