import * as XLSX from 'xlsx';

export function exportToExcel(fileName: string, sheetName: string, rows: any[], totalLabel: string, totalAmount: number) {
  if (!rows || !rows.length) {
    throw new Error('لا توجد بيانات متاحة للتصدير');
  }

  const dup = rows.map(o => ({ ...o }));
  const keys = Object.keys(dup[0]);
  const firstKey = keys[0];
  const lastKey = keys[keys.length - 1];

  dup.push({
    [firstKey]: 'الإجمالي',
    [totalLabel || keys[1]]: `${rows.length} سجل`,
    [lastKey]: totalAmount,
  });

  const ws = XLSX.utils.json_to_sheet(dup);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  
  const dateStr = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `${fileName}_${dateStr}.xlsx`);
}

export interface PrintOptions {
  title: string;
  color: string;
  heads: string[];
  rows: (string | number)[][];
  total: number;
  amtCol?: number;
  numCols?: number[];
  orientation?: 'portrait' | 'landscape';
}

export function printFormattedSheet(opts: PrintOptions) {
  if (!opts.rows || !opts.rows.length) {
    throw new Error('لا توجد بيانات للطباعة');
  }

  const d = new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  const rowsHtml = opts.rows
    .map((r, i) => {
      const isEven = i % 2 === 0 ? 'e' : '';
      const colsHtml = r
        .map((c, j) => {
          const isAmt = opts.amtCol === j ? 'a' : opts.numCols?.includes(j) ? 'n' : 's';
          const val = typeof c === 'number' ? Math.round(c).toLocaleString('en-US') : c;
          return `<td class="${isAmt}">${val}</td>`;
        })
        .join('');
      return `<tr class="${isEven}">${colsHtml}</tr>`;
    })
    .join('');

  const orientation = opts.orientation || 'landscape';
  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <title>${opts.title}</title>
  <style>
    @page { size: A4 ${orientation}; margin: 12mm 10mm; }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Almarai', 'Segoe UI', Arial, sans-serif; direction: rtl; color: #1a1a1a; font-size: 9pt; }
    .hd { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 3px solid ${opts.color}; padding-bottom: 10px; margin-bottom: 12px; }
    .hd h1 { font-size: 16pt; font-weight: 800; color: ${opts.color}; }
    .hd .sub { font-size: 8.5pt; color: #64748b; margin-top: 3px; }
    table { width: 100%; border-collapse: collapse; font-size: 8.5pt; }
    thead tr { background: ${opts.color}; color: #fff; }
    th, td { border: 1px solid #cbd5e1; padding: 5px 8px; text-align: right; }
    tbody tr.e { background: #f8fafc; }
    .a { color: #047857; font-weight: 800; text-align: left; direction: ltr; }
    .n { text-align: center; }
    .s { font-weight: 600; }
    tfoot td { background: #eef2ff; font-weight: 800; color: ${opts.color}; }
  </style>
</head>
<body>
  <div class="hd">
    <div>
      <h1>${opts.title}</h1>
      <div class="sub">تاريخ الطباعة: ${d}</div>
    </div>
    <div class="sub" style="text-align:left">
      عدد السجلات: ${opts.rows.length}<br>
      الإجمالي: ${Math.round(opts.total).toLocaleString('en-US')} EGP
    </div>
  </div>
  <table>
    <thead>
      <tr>${opts.heads.map(h => `<th>${h}</th>`).join('')}</tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
    <tfoot>
      <tr>
        <td colspan="${opts.heads.length - 1}">الإجمالي (${opts.rows.length} سجل)</td>
        <td class="a">${Math.round(opts.total).toLocaleString('en-US')} EGP</td>
      </tr>
    </tfoot>
  </table>
</body>
</html>`;

  // Inject a small script that prints from inside the new window to avoid cross-window timing issues
  const printScript = `
    <script>
      function doPrint() {
        try {
          window.focus();
          setTimeout(() => { window.print(); }, 250);
        } catch (e) { console.error(e); }
      }
      window.addEventListener('load', () => { doPrint(); });
      window.addEventListener('afterprint', () => { try { window.close(); } catch(e){} });
    <\/script>`;

  const w = window.open('', '_blank');
  if (!w) throw new Error('يرجى السماح بالنوافذ المنبثقة للطباعة');
  // Write full HTML including the print script so printing runs inside the opened window
  w.document.open();
  w.document.write(html.replace('</body>', `${printScript}</body>`));
  w.document.close();
}
