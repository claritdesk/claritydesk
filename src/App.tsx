import { useState } from 'react'
import { Data, findDuplicates, findMissing, parseCsv } from './quality'

export default function App() {
  const [file, setFile] = useState<{ name: string; size: number; data: Data }>()
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<{ col: number; dir: 1 | -1 }>()

  async function load(f?: File) {
    if (!f) return
    setError(''); setFile(undefined); setSearch(''); setSort(undefined)
    try {
      if (!f.name.toLowerCase().endsWith('.csv')) throw new Error('Choose a file ending in .csv.')
      if (f.size > 5_000_000) throw new Error('This early version accepts files up to 5 MB.')
      setFile({ name: f.name, size: f.size, data: parseCsv(await f.text()) })
    } catch (e) { setError((e as Error).message) }
  }

  const data = file?.data
  const missing = data ? findMissing(data) : []
  const dupes = data ? findDuplicates(data) : []
  let shown = (data?.rows ?? []).map((cells, i) => ({ cells, n: i + 1 }))
    .filter((r) => r.cells.some((v) => v.toLowerCase().includes(search.toLowerCase())))
  if (sort) shown = [...shown].sort((a, b) => sort.dir * a.cells[sort.col].localeCompare(b.cells[sort.col], undefined, { numeric: true }))

  return (
    <main className="mx-auto max-w-4xl p-4 sm:p-8">
      <h1 className="text-3xl font-bold text-blue-950">ClarityDesk</h1>
      <p className="mb-6">Check a CSV for problems. Your file stays in your browser.</p>
      <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); load(e.dataTransfer.files[0]) }}
        className="block cursor-pointer rounded-lg border-2 border-dashed border-blue-900 bg-white p-8 text-center">
        Drop a CSV here, or choose one
        <input type="file" accept=".csv" className="mx-auto mt-3 block max-w-full" onChange={(e) => { load(e.target.files?.[0]); e.target.value = '' }} />
      </label>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {file && data && (<>
        <p className="mt-6">{file.name} ({(file.size / 1024).toFixed(1)} KB): {data.rows.length} rows, {data.columns.length} columns, {missing.length} missing values, {dupes.length} duplicate rows</p>
        <ul className="mt-3 max-h-72 space-y-2 overflow-auto">
          {missing.slice(0, 100).map((m, i) => <li key={`m${i}`} className="border-l-4 border-amber-500 bg-white p-3">
            <b>Data row {m.row}, column “{m.column}” is empty.</b> Totals or contact lists may be incomplete. Check your original record for the value.</li>)}
          {dupes.slice(0, 100).map((d) => <li key={`d${d.row}`} className="border-l-4 border-blue-700 bg-white p-3">
            <b>Data row {d.row} repeats row {d.firstRow}.</b> It may be counted twice. Check whether these are two real events before removing one.</li>)}
          {!missing.length && !dupes.length && <li>No missing values or exact duplicates found. Other problems may still exist.</li>}
        </ul>
        {(missing.length > 100 || dupes.length > 100) && <p>Showing the first 100 of each problem.</p>}
        <input aria-label="Search rows" placeholder="Search rows" value={search} onChange={(e) => setSearch(e.target.value)} className="my-4 w-full rounded border border-slate-400 bg-white p-2" />
        <div className="overflow-x-auto bg-white">
          <table className="w-full text-left">
            <thead className="bg-blue-950 text-white"><tr><th className="p-2">Row</th>
              {data.columns.map((c, i) => <th key={i} className="p-2"><button onClick={() => setSort({ col: i, dir: sort?.col === i && sort.dir === 1 ? -1 : 1 })}>{c} {sort?.col === i ? (sort.dir === 1 ? '▲' : '▼') : '↕'}</button></th>)}
            </tr></thead>
            <tbody>{shown.slice(0, 200).map((r) => <tr key={r.n} className="border-b"><td className="p-2">{r.n}</td>
              {r.cells.map((v, i) => <td key={i} className={`p-2 ${v.trim() ? '' : 'bg-amber-100'}`}>{v.trim() ? v : 'Missing'}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <p className="mt-2 text-sm">Showing {Math.min(shown.length, 200)} of {shown.length} matching rows.</p>
      </>)}
    </main>
  )
}
