import React, { useState, useMemo } from 'react';
import { Search, Download, Printer, RotateCcw, CheckCircle, XCircle, Clock, FileSpreadsheet } from 'lucide-react';
import { ChequeItem, ChequeStatusType } from '../types';
import { exportToExcel, printFormattedSheet } from '../services/exportService';

interface ChequesViewProps {
  cheques: ChequeItem[];
  onSelectItem: (cheque: ChequeItem) => void;
  syncLabel: string;
  canExportExcel?: boolean;
  canPrint?: boolean;
}

const fmtN = (n: number) => Math.round(+n || 0).toLocaleString('en-US');

export const ChequesView: React.FC<ChequesViewProps> = ({
  cheques,
  onSelectItem,
  syncLabel,
  canExportExcel = true,
  canPrint = true,
}) => {
  const [statusFilter, setStatusFilter] = useState<ChequeStatusType | 'all'>('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [bankFilter, setBankFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Dropdown options
  const projects = useMemo(() => Array.from(new Set(cheques.map(c => c.project).filter(Boolean))).sort(), [cheques]);
  const banks = useMemo(() => Array.from(new Set(cheques.map(c => c.bank).filter(Boolean))).sort(), [cheques]);

  // Base list filtered by project, bank, search
  const baseFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cheques.filter(c => {
      if (projectFilter !== 'all' && c.project !== projectFilter) return false;
      if (bankFilter !== 'all' && c.bank !== bankFilter) return false;
      if (q) {
        const fullStr = `${c.regNo} ${c.chequeNo} ${c.bank} ${c.supplier} ${c.supCode} ${c.project} ${c.statusRaw}`.toLowerCase();
        if (!fullStr.includes(q)) return false;
      }
      return true;
    });
  }, [cheques, projectFilter, bankFilter, searchQuery]);

  // Final list after status filter
  const finalFiltered = useMemo(() => {
    const list = statusFilter === 'all' ? baseFiltered : baseFiltered.filter(c => c.status === statusFilter);
    return [...list].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [baseFiltered, statusFilter]);

  // Card stats
  const totalAllAmt = cheques.reduce((acc, c) => acc + c.amount, 0);
  const shownAmt = finalFiltered.reduce((acc, c) => acc + c.amount, 0);

  const okList = baseFiltered.filter(c => c.status === 'ok');
  const noList = baseFiltered.filter(c => c.status === 'no');
  const rvList = baseFiltered.filter(c => c.status === 'rv');

  const handleExport = () => {
    const rows = finalFiltered.map((c, i) => ({
      'م': i + 1,
      'رقم القيد': c.regNo,
      'رقم الشيك': c.chequeNo,
      'البنك': c.bank,
      'التاريخ': c.date,
      'المبلغ EGP': c.amount,
      'اسم المورد': c.supplier,
      'كود المورد': c.supCode,
      'المشروع': c.project,
      'الحالة': c.statusRaw,
    }));
    exportToExcel('سجل_الشيكات', 'الشيكات', rows, 'المشروع', shownAmt);
  };

  const handlePrint = () => {
    printFormattedSheet({
      title: '📋 سجل الشيكات البنكية',
      color: '#0369a1',
      heads: ['م', 'رقم القيد', 'رقم الشيك', 'البنك', 'التاريخ', 'المبلغ', 'اسم المورد', 'كود المورد', 'المشروع', 'الحالة'],
      rows: finalFiltered.map((c, i) => [
        i + 1,
        c.regNo,
        c.chequeNo,
        c.bank,
        c.date,
        fmtN(c.amount),
        c.supplier,
        c.supCode,
        c.project,
        c.statusRaw,
      ]),
      total: shownAmt,
      amtCol: 5,
      numCols: [0, 1, 2, 4, 7],
    });
  };

  const handleReset = () => {
    setStatusFilter('all');
    setProjectFilter('all');
    setBankFilter('all');
    setSearchQuery('');
  };

  const highlightText = (text: string) => {
    if (!searchQuery.trim()) return text;
    const q = searchQuery.trim();
    const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return (
      <>
        {parts.map((part, i) =>
          part.toLowerCase() === q.toLowerCase() ? (
            <mark key={i} className="bg-amber-400/30 text-amber-200 px-0.5 rounded">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </>
    );
  };

  return (
    <div className="space-y-4">
      {/* Top Total Amount Bar */}
      <div className="panel p-4 lg:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-12 rounded-full bg-gradient-to-b from-sky-400 to-emerald-400"></div>
            <div>
              <p className="text-[11px] font-extrabold text-slate-400">إجمالي المعروض (بعد الفلترة)</p>
              <p className="fd text-2.5xl lg:text-3xl font-extrabold text-sky-300 leading-none mt-1">
                {fmtN(shownAmt)} <span className="text-sm text-slate-500 font-sans">EGP</span>
              </p>
            </div>
          </div>

          <div className="hidden sm:block w-px h-10 bg-[#1f2c4a]"></div>

          <div className="hidden sm:block">
            <p className="text-[11px] font-extrabold text-slate-400">إجمالي كافة الشيكات</p>
            <p className="fd text-2xl font-extrabold text-emerald-300 leading-none mt-1">
              {fmtN(totalAllAmt)} <span className="text-xs text-slate-500 font-sans">EGP</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canExportExcel && (
            <button
              onClick={handleExport}
              className="px-4 py-2.5 rounded-xl font-extrabold text-[12.5px] bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white shadow-md shadow-emerald-950/40 flex items-center gap-2 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>تصدير Excel</span>
            </button>
          )}
          {canPrint && (
            <button
              onClick={handlePrint}
              className="px-4 py-2.5 rounded-xl font-extrabold text-[12.5px] border border-[#2a3a60] bg-[#15223c] text-slate-200 hover:border-sky-500/50 hover:text-white flex items-center gap-2 transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Status Filter Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* All Card */}
        <div
          onClick={() => setStatusFilter('all')}
          className={`kpi panel p-4 ${statusFilter === 'all' ? 'on on-all' : ''}`}
        >
          <span className="kcheck bg-sky-400">✓</span>
          <div className="flex items-center gap-2 text-sky-300">
            <FileSpreadsheet className="w-4 h-4" />
            <span className="text-[11.5px] font-extrabold text-slate-300">الكل — إجمالي الشيكات</span>
          </div>
          <div className="fd text-2.5xl font-extrabold mt-1 text-sky-200">{baseFiltered.length}</div>
          <div className="text-[11px] text-slate-400 font-bold mt-1">
            المبلغ: <b className="text-slate-200">{fmtN(baseFiltered.reduce((a, b) => a + b.amount, 0))}</b> EGP
          </div>
          <span className="kbar bg-sky-400"></span>
        </div>

        {/* Deliverd / OK Card */}
        <div
          onClick={() => setStatusFilter('ok')}
          className={`kpi panel p-4 ${statusFilter === 'ok' ? 'on on-ok' : ''}`}
        >
          <span className="kcheck bg-emerald-400">✓</span>
          <div className="flex items-center gap-2 text-emerald-400">
            <CheckCircle className="w-4 h-4" />
            <span className="text-[11.5px] font-extrabold text-slate-300">تم التسليم</span>
          </div>
          <div className="fd text-2.5xl font-extrabold mt-1 text-emerald-300">{okList.length}</div>
          <div className="text-[11px] text-slate-400 font-bold mt-1">
            المبلغ: <b className="text-slate-200">{fmtN(okList.reduce((a, b) => a + b.amount, 0))}</b> EGP
          </div>
          <span className="kbar bg-emerald-400"></span>
        </div>

        {/* Not Delivered / NO Card */}
        <div
          onClick={() => setStatusFilter('no')}
          className={`kpi panel p-4 ${statusFilter === 'no' ? 'on on-no' : ''}`}
        >
          <span className="kcheck bg-rose-400">✓</span>
          <div className="flex items-center gap-2 text-rose-400">
            <XCircle className="w-4 h-4" />
            <span className="text-[11.5px] font-extrabold text-slate-300">لم يتم التسليم</span>
          </div>
          <div className="fd text-2.5xl font-extrabold mt-1 text-rose-300">{noList.length}</div>
          <div className="text-[11px] text-slate-400 font-bold mt-1">
            المبلغ: <b className="text-slate-200">{fmtN(noList.reduce((a, b) => a + b.amount, 0))}</b> EGP
          </div>
          <span className="kbar bg-rose-400"></span>
        </div>

        {/* Under Review / RV Card */}
        <div
          onClick={() => setStatusFilter('rv')}
          className={`kpi panel p-4 ${statusFilter === 'rv' ? 'on on-rv' : ''}`}
        >
          <span className="kcheck bg-amber-400">✓</span>
          <div className="flex items-center gap-2 text-amber-400">
            <Clock className="w-4 h-4" />
            <span className="text-[11.5px] font-extrabold text-slate-300">قيد المراجعة</span>
          </div>
          <div className="fd text-2.5xl font-extrabold mt-1 text-amber-300">{rvList.length}</div>
          <div className="text-[11px] text-slate-400 font-bold mt-1">
            المبلغ: <b className="text-slate-200">{fmtN(rvList.reduce((a, b) => a + b.amount, 0))}</b> EGP
          </div>
          <span className="kbar bg-amber-400"></span>
        </div>
      </div>

      {/* Filter controls */}
      <div className="panel p-3 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute right-3 top-3 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="بحث برقم الشيك، المورد، البنك، المشروع… ( / )"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-xl py-2.5 pr-10 pl-3 text-[13px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <select
          value={projectFilter}
          onChange={e => setProjectFilter(e.target.value)}
          className="bg-[#0c1526] border border-[#1f2c4a] rounded-xl py-2.5 px-3 text-[12.5px] font-bold text-slate-300 cursor-pointer focus:border-sky-500 focus:outline-none"
        >
          <option value="all">📁 كل المشاريع ({projects.length})</option>
          {projects.map(p => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          value={bankFilter}
          onChange={e => setBankFilter(e.target.value)}
          className="bg-[#0c1526] border border-[#1f2c4a] rounded-xl py-2.5 px-3 text-[12.5px] font-bold text-slate-300 cursor-pointer focus:border-sky-500 focus:outline-none"
        >
          <option value="all">🏦 كل البنوك ({banks.length})</option>
          {banks.map(b => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        <button
          onClick={handleReset}
          className="px-3 py-2.5 rounded-xl text-[12px] font-extrabold bg-rose-950/40 border border-rose-800/40 text-rose-300 hover:bg-rose-900/60 flex items-center gap-1.5 transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>مسح الفلاتر</span>
        </button>
      </div>

      {/* Table Panel */}
      <div className="panel overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#1f2c4a]">
          <h2 className="fd font-bold text-[15px] text-slate-200">سجل الشيكات البنكية</h2>
          <span className="text-[11.5px] font-extrabold text-slate-400">عدد النتائج: {finalFiltered.length}</span>
        </div>

        <div className="twrap">
          <table className="dt">
            <thead>
              <tr>
                <th>م</th>
                <th>رقم القيد</th>
                <th>رقم الشيك</th>
                <th>البنك</th>
                <th>التاريخ</th>
                <th>المبلغ (EGP)</th>
                <th>اسم المورد</th>
                <th>كود المورد</th>
                <th>المشروع</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {finalFiltered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-14 text-slate-500 font-bold">
                    لا توجد شيكات مطابقة للبحث أو الفلاتر المختارة 🔍
                  </td>
                </tr>
              ) : (
                finalFiltered.map((item, idx) => {
                  let badgeCls = 'st-x';
                  let badgeText = '—';
                  if (item.status === 'ok') { badgeCls = 'st-ok'; badgeText = 'تم التسليم'; }
                  else if (item.status === 'no') { badgeCls = 'st-no'; badgeText = 'لم يتم التسليم'; }
                  else if (item.status === 'rv') { badgeCls = 'st-rv'; badgeText = 'قيد المراجعة'; }

                  return (
                    <tr key={item.id} onClick={() => onSelectItem(item)}>
                      <td className="num text-slate-500">{idx + 1}</td>
                      <td className="num">{highlightText(item.regNo)}</td>
                      <td className="num font-extrabold text-sky-200">{highlightText(item.chequeNo)}</td>
                      <td>{highlightText(item.bank)}</td>
                      <td className="num">{item.date}</td>
                      <td className="amt">{fmtN(item.amount)}</td>
                      <td className="font-bold">{highlightText(item.supplier)}</td>
                      <td className="num text-slate-400">{highlightText(item.supCode)}</td>
                      <td>{highlightText(item.project)}</td>
                      <td>
                        <span className={`st ${badgeCls}`}>{badgeText}</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-[#1f2c4a] text-[11px] font-bold text-slate-500">
          <span>{syncLabel}</span>
          <span>💡 اضغط على أية صف لعرض تفاصيل الشيك بالكامل</span>
        </div>
      </div>
    </div>
  );
};
