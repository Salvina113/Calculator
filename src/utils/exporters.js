// Export history to CSV or PDF.
import { jsPDF } from 'jspdf'
import 'jspdf-autotable'

export function exportCSV(items, filename = 'nexus-calc-history.csv') {
  const rows = items.map((i) => [
    new Date(i.at).toISOString(),
    i.tool || '',
    (i.expression || '').toString(),
    (i.result ?? '').toString(),
    i.favorite ? 'yes' : '',
    i.pinned ? 'yes' : '',
  ])
  const csv = ['timestamp,tool,expression,result,favorite,pinned', ...rows.map((r) => r.map(csvCell).join(','))].join('\n')
  download(filename, csv, 'text/csv')
}

function csvCell(v) {
  const s = String(v ?? '')
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

export function exportPDF(items, filename = 'nexus-calc-history.pdf') {
  const doc = new jsPDF()
  doc.setFontSize(18)
  doc.text('Nexus Calc — History', 14, 18)
  doc.setFontSize(10)
  doc.setTextColor(120)
  doc.text(`Exported ${new Date().toLocaleString()}`, 14, 25)
  doc.setTextColor(0)
  const body = items.map((i) => [
    new Date(i.at).toLocaleString(),
    i.tool || '-',
    (i.expression || '').toString().slice(0, 40),
    (i.result ?? '').toString().slice(0, 30),
  ])
  doc.autoTable({
    head: [['Date', 'Tool', 'Expression', 'Result']],
    body,
    startY: 30,
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [16, 185, 129] },
    alternateRowStyles: { fillColor: [243, 246, 249] },
  })
  doc.save(filename)
}

function download(name, content, type) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(String(text))
    return true
  } catch {
    return false
  }
}
