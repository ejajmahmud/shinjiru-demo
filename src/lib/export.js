// Spreadsheet export. Every file opens with the same header block: who it is
// from, what it is, the period and when it was generated, then the table.
const cell = (v) => {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function downloadCsv({ filename, title, period, columns, rows, totals }) {
  const stamp = new Date().toLocaleString('en-MY', { dateStyle: 'medium', timeStyle: 'short' });
  const lines = [
    ['Shinjiru'], [title], ...(period ? [['Period', period]] : []), ['Generated', stamp], ['Rows', rows.length], [],
    columns.map((c) => c.label),
    ...rows.map((r) => columns.map((c) => (typeof c.value === 'function' ? c.value(r) : r[c.key]))),
    ...(totals ? [[], totals] : []),
  ];
  const csv = '\uFEFF' + lines.map((l) => l.map(cell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `${filename}.csv` });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
