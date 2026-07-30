// Note: preserve raw sheet values; no mapping functions imported here
import { ChequeItem, DeddItem, BayanItem, GuaranteeItem } from '../types';
import { parseAmount, chequeStatusFromRaw, deddStatusFromRaw, guaranteeStatusFromRaw, bayanTypeFromDelivery, normalizeString } from '../data/demoData';

// Preserve the original sheet cell string as-is so the UI reflects the
// source sheet exactly. Dates and text will be returned verbatim.
const formatSheetDate = (v: any): string => {
  if (v == null) return '';
  return String(v).trim();
};

const SCHEMAS = {
  cheques: [
    { key: 'regNo', keys: ['رقم القيد', 'القيد'], fb: 0 },
    { key: 'chequeNo', keys: ['رقم الشيك'], fb: 1 },
    { key: 'bank', keys: ['البنك', 'المصرف'], fb: 2 },
    { key: 'date', keys: ['التاريخ'], fb: 3 },
    { key: 'amount', keys: ['المبلغ', 'القيمه', 'القيمة'], fb: 4 },
    { key: 'supplier', keys: ['اسم المورد', 'المورد'], fb: 5 },
    { key: 'supCode', keys: ['كود المورد'], fb: 6 },
    { key: 'project', keys: ['المشروع'], fb: 7 },
    { key: 'status', keys: ['الحاله', 'الحالة', 'البيان'], fb: 8 },
  ],
  dedd: [
    { key: 'year', keys: ['سنه الشيك', 'سنة الشيك', 'السنه', 'السنة'], fb: 0 },
    { key: 'sector', keys: ['القطاع'], fb: 1 },
    { key: 'amount', keys: ['المبلغ', 'القيمه', 'القيمة'], fb: 2 },
    { key: 'custCode', keys: ['كود العميل', 'الكود'], fb: 3 },
    { key: 'custName', keys: ['اسم العميل'], fb: 4 },
    { key: 'collector', keys: ['اسم المحصل', 'المحصل'], fb: 5 },
    { key: 'replyDate', keys: ['تاريخ رد الشيك', 'تاريخ الرد', 'تاريخ رد'], fb: 6 },
    { key: 'status', keys: ['حاله الشيك', 'الحاله', 'الحالة', 'حاله', 'البيان'], fb: 7 },
  ],
  bayan: [
    { key: 'group', keys: ['Sales Group', 'المجموعه', 'المجموعة'], fb: 0 },
    { key: 'delivery', keys: ['Delivery No', 'رقم التسليم', 'التسليم'], fb: 1 },
    { key: 'date', keys: ['Creation Date', 'التاريخ'], fb: 2 },
    { key: 'order', keys: ['Sales Order', 'امر البيع', 'أمر البيع'], fb: 3 },
    { key: 'custCode', keys: ['Customer No', 'كود العميل', 'الكود'], fb: 4 },
    { key: 'custName', keys: ['Customer Name', 'اسم العميل'], fb: 5 },
    { key: 'amount', keys: ['Sales Value', 'القيمه', 'القيمة', 'المبلغ'], fb: 6 },
  ],
  guarantees: [
    { key: 'guaranteeNo', keys: ['رقم الخطاب', 'رقم خطاب الضمان', 'الرقم', 'رقم الضمان', 'Letter No', 'Guarantee No'], fb: 0 },
    { key: 'bank', keys: ['البنك', 'المصرف', 'Bank'], fb: 1 },
    { key: 'type', keys: ['النوع', 'نوع الخطاب', 'نوع الضمان', 'Type'], fb: 2 },
    { key: 'custName', keys: ['اسم العميل', 'المستفيد', 'الجهة', 'العميل', 'Customer Name', 'Beneficiary'], fb: 3 },
    { key: 'custCode', keys: ['كود العميل', 'الكود', 'Customer Code', 'Cust Code'], fb: 4 },
    { key: 'sector', keys: ['القطاع والمشروع', 'القطاع / المشروع', 'القطاع', 'Sector'] },
    { key: 'project', keys: ['المشروع', 'العملية', 'المشروع / الجهة', 'Project'], fb: 5 },
    { key: 'issueDate', keys: ['تاريخ الإصدار', 'تاريخ الاصدار', 'الإصدار', 'Issue Date'], fb: 6 },
    { key: 'expiryDate', keys: ['تاريخ الانتهاء', 'الانتهاء', 'تاريخ الاستحقاق', 'Expiry Date'], fb: 7 },
    { key: 'amount', keys: ['القيمة', 'القيمه', 'المبلغ', 'قيمة الخطاب', 'Amount', 'Value'], fb: 8 },
    { key: 'status', keys: ['الحالة', 'الحاله', 'البيان', 'حالة الخطاب', 'Status'], fb: 9 },
  ],
};

function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++; }
        else inQuotes = false;
      } else cur += c;
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (c !== '\r') cur += c;
    }
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.some(c => String(c).trim() !== ''));
}

function mapRows(rows: any[][], schema: any[]): any[] {
  if (!rows || rows.length < 2) return [];
  const headers = rows[0].map(h => normalizeString(h));
  const idx = schema.map(f => {
    let i = headers.findIndex(h => f.keys.some((k: string) => h.includes(normalizeString(k))));
    if (i === -1 && f.fb !== undefined) i = f.fb;
    return i;
  });

  return rows.slice(1).map((r, rIdx) => {
    const o: any = {};
    schema.forEach((f, k) => {
      const colI = idx[k];
      if (colI >= 0 && colI < r.length) {
        const v = r[colI];
        o[f.key] = v == null ? '' : typeof v === 'number' ? v : String(v).trim();
      } else {
        o[f.key] = '';
      }
    });
    o._rowIndex = rIdx;
    return o;
  });
}

function fetchViaJsonp(docId: string, sheetName?: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const cb = '_gs_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8);
    const timer = setTimeout(() => {
      delete (window as any)[cb];
      if (script.parentNode) script.remove();
      reject(new Error('انتهت مهلة الاتصال بالذات (15 ثانية)'));
    }, 15000);

    (window as any)[cb] = (resp: any) => {
      clearTimeout(timer);
      delete (window as any)[cb];
      if (script.parentNode) script.remove();
      if (resp && resp.status === 'ok') resolve(resp);
      else reject(new Error(resp?.errors?.[0]?.detailed_message || 'خطأ من استجابة Google'));
    };

    let src = `https://docs.google.com/spreadsheets/d/${docId}/gviz/tq?tqx=responseHandler:${cb}`;
    if (sheetName) src += `&sheet=${encodeURIComponent(sheetName)}`;
    const script = document.createElement('script');
    script.src = src;
    script.onerror = () => {
      clearTimeout(timer);
      delete (window as any)[cb];
      reject(new Error('فشل جلب سكريبت Google'));
    };
    document.head.appendChild(script);
  });
}

function parseGoogleJson(resp: any): any[][] {
  const table = resp.table;
  if (!table || !table.cols || !table.rows) throw new Error('بنية بيانات غير متوقعة في Google Sheet');

  let headers = table.cols.map((c: any) => c.label || '');
  const headersEmpty = headers.every((h: string) => !h || /^[A-Z]$/.test(h));
  let dataRows = table.rows;

  if (headersEmpty && dataRows.length > 0) {
    headers = (dataRows[0].c || []).map((cell: any) => {
      if (!cell || cell.v == null) return '';
      return String(cell.v).trim();
    });
    dataRows = dataRows.slice(1);
  }

  const rows = dataRows.map((r: any) =>
    (r.c || []).map((cell: any) => {
      if (!cell || cell.v == null) return '';
      if (typeof cell.v === 'string' && cell.v.startsWith('Date(')) {
        if (cell.f) return cell.f;
        const dm = cell.v.match(/Date\((\d+),(\d+),(\d+)/);
        if (dm) return (parseInt(dm[2]) + 1) + '/' + dm[3] + '/' + dm[1];
        return cell.v;
      }
      return cell.v;
    })
  );
  return [headers, ...rows];
}

export async function fetchSheetData(key: 'cheques' | 'dedd' | 'bayan' | 'guarantees', url: string, sheetName?: string): Promise<any[]> {
  const u = url.trim();
  const m = u.match(/\/d\/([a-zA-Z0-9-_]+)/);
  if (!m) throw new Error('رابط غير صالح — تأكد من صياغة رابط Google Sheets');
  const docId = m[1];

  let rows: any[][] = [];
  try {
    const resp = await fetchViaJsonp(docId, sheetName);
    rows = parseGoogleJson(resp);
  } catch (e1: any) {
    // Fallback to CSV format endpoint
    const csvUrl = `https://docs.google.com/spreadsheets/d/${docId}/gviz/tq?tqx=out:csv` + (sheetName ? `&sheet=${encodeURIComponent(sheetName)}` : '');
    const res = await fetch(csvUrl);
    if (!res.ok) throw new Error(`تعذّر الاتصال عبر CSV (${res.status})`);
    const text = await res.text();
    if (/^\s*</.test(text)) throw new Error('الشيت يحتاج إلى إتاحة الوصول العام (Public Share)');
    rows = parseCSV(text);
  }

  if (!rows || rows.length < 2) throw new Error('الشيت فارغ أو ينقصه رأس الجدول');
  const mapped = mapRows(rows, (SCHEMAS as any)[key]);

  if (key === 'cheques') {
    return mapped.map((o: any, idx: number): ChequeItem => ({
      id: `cq-sheet-${idx}-${Date.now()}`,
      regNo: o.regNo || `Q-${1000 + idx}`,
      chequeNo: o.chequeNo || `CHQ-${idx}`,
      bank: o.bank || 'البنك الرئيسي',
      date: formatSheetDate(o.date),
      amount: parseAmount(o.amount),
      supplier: o.supplier || 'مورد غير مسمى',
      supCode: o.supCode || `SUP-${idx}`,
      project: o.project || 'مشروع عام',
      statusRaw: o.status || 'معلق',
      status: chequeStatusFromRaw(o.status || ''),
    }));
  }

  if (key === 'dedd') {
    return mapped.map((o: any, idx: number): DeddItem => ({
      id: `dd-sheet-${idx}-${Date.now()}`,
      // Preserve the year exactly as written in the sheet (no defaults)
      year: o.year ? String(o.year) : '',
      sector: o.sector || '',
      amount: parseAmount(o.amount),
      custCode: o.custCode || '',
      custName: o.custName || '',
      collector: o.collector || '',
      replyDate: formatSheetDate(o.replyDate),
      statusRaw: o.status || '',
      status: deddStatusFromRaw(o.status || ''),
    }));
  }

  if (key === 'guarantees') {
    return mapped.map((o: any, idx: number): GuaranteeItem => {
      return {
        id: `lg-sheet-${idx}-${Date.now()}`,
        guaranteeNo: o.guaranteeNo || '',
        bank: o.bank || '',
        type: o.type || '',
        // Preserve beneficiary/client name exactly as in sheet
        custName: o.custName || '',
        custCode: o.custCode || '',
        sector: o.sector || '',
        project: o.project || '',
        issueDate: formatSheetDate(o.issueDate),
        expiryDate: formatSheetDate(o.expiryDate),
        amount: parseAmount(o.amount),
        statusRaw: o.status || '',
        status: guaranteeStatusFromRaw(o.status || ''),
      };
    });
  }

  // Preserve bayan values as written in the sheet (no grouping/mapping)
  return mapped.map((o: any, idx: number): BayanItem => {
    const dlv = typeof o.delivery === 'number' ? String(o.delivery) : o.delivery || '';
    const bType = bayanTypeFromDelivery(dlv);
    return {
      id: `by-sheet-${idx}-${Date.now()}`,
      typeRaw: bType === 'b' ? 'بيلنج بلان' : 'قسائم',
      type: bType,
      group: o.group || '',
      delivery: dlv || '',
      date: formatSheetDate(o.date),
      order: typeof o.order === 'number' ? String(o.order) : o.order || '',
      custCode: o.custCode || '',
      custName: o.custName || '',
      amount: parseAmount(o.amount),
    };
  });
}

// Two-way sync helper: push a row or update to a write endpoint (Apps Script/webhook)
export async function pushRowToWriteEndpoint(writeUrl: string, payload: any) {
  if (!writeUrl) throw new Error('No writeUrl configured for push');
  const res = await fetch(writeUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include',
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Write endpoint responded with ${res.status}: ${txt}`);
  }
  try {
    return await res.json();
  } catch (e) {
    return await res.text();
  }
}
