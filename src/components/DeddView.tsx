import React, { useState, useMemo } from 'react';
import { Search, Download, Printer, RotateCcw, ShieldAlert, CheckCircle, RotateCw } from 'lucide-react';
import { DeddItem, DeddStatusType } from '../types';
import { exportToExcel, printFormattedSheet } from '../services/exportService';

interface DeddViewProps {
  dedd: DeddItem[];
  onSelectItem: (item: DeddItem) => void;
  syncLabel: string;
  canExportExcel?: boolean;
  canPrint?: boolean;
}

const fmtN = (n: number) => Math.round(+n || 0).toLocaleString('en-US');

export const DeddView: React.FC<DeddViewProps> = ({
  dedd,
  onSelectItem,
  syncLabel,
  canExportExcel = true,
  canPrint = true,
}) => {
  const [statusFilter, setStatusFilter] = useState<DeddStatusType | 'all'>('all');
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedSector, setSelectedSector] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [returnedYearFilter, setReturnedYearFilter] = useState('all');

  const getReplyYear = (replyDate: string) => {
    const parts = String(replyDate).match(/(20\d{2}|19\d{2})/);
    return parts ? parts[0] : '';
  };

  // Extract unique years and sectors
  const years = useMemo(() => Array.from(new Set(dedd.map(d => d.year).filter(Boolean))).sort().reverse(), [dedd]);
  const sectors = useMemo(() => Array.from(new Set(dedd.map(d => d.sector).filter(s => s && s !== '—'))).sort(), [dedd]);

  const baseFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dedd.filter(d => {
      if (selectedSector !== 'all' && d.sector !== selectedSector) return false;
      if (q) {
        const fullStr = `${d.year} ${d.sector} ${d.custCode} ${d.custName} ${d.collector} ${d.statusRaw}`.toLowerCase();
        if (!fullStr.includes(q)) return false;
      }
      return true;
    });
  }, [dedd, selectedSector, searchQuery]);

  const yearFiltered = useMemo(() => {
    if (statusFilter === 'ma') {
      if (returnedYearFilter === 'all') return baseFiltered.filter(d => d.status === 'ma');
      return baseFiltered.filter(d => d.status === 'ma' && getReplyYear(d.replyDate) === returnedYearFilter);
    }
    if (selectedYear === 'all') return baseFiltered;
    return baseFiltered.filter(d => d.year === selectedYear);
  }, [baseFiltered, selectedYear, statusFilter, returnedYearFilter]);

  const finalFiltered = useMemo(() => {
    const list = statusFilter === 'all' ? yearFiltered : yearFiltered.filter(d => d.status === statusFilter);
    return [...list].sort((a, b) => b.amount - a.amount);
  }, [yearFiltered, statusFilter]);

  const totalAllAmt = dedd.reduce((acc, d) => acc + d.amount, 0);
  const shownAmt = finalFiltered.reduce((acc, d) => acc + d.amount, 0);

  const qaList = baseFiltered.filter(d => d.status === 'qa');
  const maList = baseFiltered.filter(d => d.status === 'ma');
  const returnedYears = useMemo(
    () => Array.from(new Set(dedd.filter(d => d.status === 'ma').map(d => getReplyYear(d.replyDate)).filter(Boolean))).sort().reverse(),
    [dedd]
  );

  const handleExport = () => {
    const rows = finalFiltered.map((d, i) => ({
      'م': i + 1,
      'سنة الشيك': d.year,
      'القطاع': d.sector,
      'المبلغ EGP': d.amount,
      'كود العميل': d.custCode,
      'اسم العميل': d.custName,
      'المحصل': d.collector,
      'تاريخ الرد': d.replyDate,
      'الحالة': d.statusRaw,
    }));
    exportToExcel('شيكات_الضد', 'شيكات الضد', rows, 'اسم العميل', shownAmt);
  };

  const handlePrint = () => {
    printFormattedSheet({
      title: '🛡️ شيكات الضد (العملاء)',
      color: '#9f1239',
      heads: ['م', 'سنة الشيك', 'القطاع', 'المبلغ', 'كود العميل', 'اسم العميل', 'المحصل', 'تاريخ الرد', 'الحالة'],
      rows: finalFiltered.map((d, i) => [
        i + 1,
        d.year,
        d.sector,
        fmtN(d.amount),
        d.custCode,
        d.custName,
        d.collector,
        d.replyDate,
        d.statusRaw,
      ]),
      total: shownAmt,
      amtCol: 3,
      numCols: [0, 1, 4, 7],
    });
  };

  const handleReset = () => {
    setStatusFilter('all');
    setSelectedYear('all');
    setSelectedSector('all');
    setReturnedYearFilter('all');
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
            <div className="w-1.5 h-12 rounded-full bg-gradient-to-b from-sky-400 to-rose-400"></div>
            <div>
              <p className="text-[11px] font-extrabold text-slate-400">إجمالي المعروض (شيكات الضد المعروضة)</p>
              <p className="fd text-2.5xl lg:text-3xl font-extrabold text-sky-300 leading-none mt-1">
                {fmtN(shownAmt)} <span className="text-sm text-slate-500 font-sans">EGP</span>
              </p>
            </div>
          </div>

          <div className="hidden sm:block w-px h-10 bg-[#1f2c4a]"></div>

          <div className="hidden sm:block">
            <p className="text-[11px] font-extrabold text-slate-400">إجمالي شيكات الضد الكلي</p>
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

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* All Card */}
        <div
          onClick={() => setStatusFilter('all')}
          className={`kpi panel p-4 ${statusFilter === 'all' ? 'on on-all' : ''}`}
        >
          <span className="kcheck bg-sky-400">✓</span>
          <div className="flex items-center gap-2 text-sky-300">
            <ShieldAlert className="w-4 h-4" />
            <span className="text-[11.5px] font-extrabold text-slate-300">الكل — إجمالي شيكات الضد</span>
          </div>
          <div className="fd text-2.5xl font-extrabold mt-1 text-sky-200">{baseFiltered.length}</div>
          <div className="text-[11px] text-slate-400 font-bold mt-1">
            المبلغ: <b className="text-slate-200">{fmtN(baseFiltered.reduce((a, b) => a + b.amount, 0))}</b> EGP
          </div>
          <span className="kbar bg-sky-400"></span>
        </div>

        {/* Qa / Active Card */}
        <div
          onClick={() => setStatusFilter('qa')}
          className={`kpi panel p-4 ${statusFilter === 'qa' ? 'on on-qa' : ''}`}
        >
          <span className="kcheck bg-sky-400">✓</span>
          <div className="flex items-center gap-2 text-sky-400">
            <CheckCircle className="w-4 h-4" />
            <span className="text-[11.5px] font-extrabold text-slate-300">شيكات ضد قائمة (جارية)</span>
          </div>
          <div className="fd text-2.5xl font-extrabold mt-1 text-sky-300">{qaList.length}</div>
          <div className="text-[11px] text-slate-400 font-bold mt-1">
            المبلغ: <b className="text-slate-200">{fmtN(qaList.reduce((a, b) => a + b.amount, 0))}</b> EGP
          </div>
          <span className="kbar bg-sky-400"></span>
        </div>

        {/* Ma / Returned Card */}
        <div
          onClick={() => {
            setStatusFilter('ma');
            setReturnedYearFilter('all');
          }}
          className={`kpi panel p-4 ${statusFilter === 'ma' ? 'on on-ma' : ''}`}
        >
          <span className="kcheck bg-rose-400">✓</span>
          <div className="flex items-center gap-2 text-rose-400">
            <RotateCw className="w-4 h-4" />
            <span className="text-[11.5px] font-extrabold text-slate-300">شيكات ضد مرتدة</span>
          </div>
          <div className="fd text-2.5xl font-extrabold mt-1 text-rose-300">{maList.length}</div>
          <div className="text-[11px] text-slate-400 font-bold mt-1">
            المبلغ: <b className="text-slate-200">{fmtN(maList.reduce((a, b) => a + b.amount, 0))}</b> EGP
          </div>
          <span className="kbar bg-rose-400"></span>
        </div>
      </div>

      {/* Filter Chips Panel */}
      <div className="panel p-4 space-y-3">
        {/* Year Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11.5px] font-extrabold text-slate-400 w-28">
            {statusFilter === 'ma' ? '📅 سنة رد الشيك:' : '📅 سنة الشيك:'}
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                if (statusFilter === 'ma') setReturnedYearFilter('all');
                else setSelectedYear('all');
              }}
              className={`chip text-[11.5px] font-extrabold px-3 py-1.5 rounded-full border ${
                (statusFilter === 'ma' ? returnedYearFilter : selectedYear) === 'all'
                  ? 'on border-sky-500/50 bg-[#12324f] text-sky-200'
                  : 'border-[#24345a] bg-[#101b31] text-slate-400 hover:text-slate-200'
              }`}
            >
              الكل
            </button>
            {(statusFilter === 'ma' ? returnedYears : years).map(y => (
              <button
                key={y}
                onClick={() => {
                  if (statusFilter === 'ma') setReturnedYearFilter(y);
                  else setSelectedYear(y);
                }}
                className={`chip text-[11.5px] font-extrabold px-3 py-1.5 rounded-full border ${
                  (statusFilter === 'ma' ? returnedYearFilter : selectedYear) === y
                    ? 'on border-sky-500/50 bg-[#12324f] text-sky-200'
                    : 'border-[#24345a] bg-[#101b31] text-slate-400 hover:text-slate-200'
                }`}
              >
                {y}
              </button>
            ))}
          </div>
        </div>

        {/* Sector Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11.5px] font-extrabold text-slate-400 w-28">🏢 حسب القطاع:</span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedSector('all')}
              className={`chip text-[11.5px] font-extrabold px-3 py-1.5 rounded-full border ${
                selectedSector === 'all'
                  ? 'on border-sky-500/50 bg-[#12324f] text-sky-200'
                  : 'border-[#24345a] bg-[#101b31] text-slate-400 hover:text-slate-200'
              }`}
            >
              الكل
            </button>
            {sectors.map(sec => (
              <button
                key={sec}
                onClick={() => setSelectedSector(sec)}
                className={`chip text-[11.5px] font-extrabold px-3 py-1.5 rounded-full border ${
                  selectedSector === sec
                    ? 'on border-sky-500/50 bg-[#12324f] text-sky-200'
                    : 'border-[#24345a] bg-[#101b31] text-slate-400 hover:text-slate-200'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>
        </div>

        {/* Search bar & Reset */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#182440]">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute right-3 top-3 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="بحث باسم العميل، الكود، المحصل…"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-xl py-2.5 pr-10 pl-3 text-[13px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <button
            onClick={handleReset}
            className="px-3 py-2.5 rounded-xl text-[12px] font-extrabold bg-rose-950/40 border border-rose-800/40 text-rose-300 hover:bg-rose-900/60 flex items-center gap-1.5 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>مسح الفلاتر</span>
          </button>
        </div>
      </div>

      {/* Table Panel */}
      <div className="panel overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#1f2c4a]">
          <h2 className="fd font-bold text-[15px] text-slate-200">تفاصيل شيكات الضد</h2>
          <span className="text-[11.5px] font-extrabold text-slate-400">عدد النتائج: {finalFiltered.length}</span>
        </div>

        <div className="twrap">
          <table className="dt">
            <thead>
              <tr>
                <th>م</th>
                <th>سنة الشيك</th>
                <th>القطاع</th>
                <th>المبلغ (EGP)</th>
                <th>كود العميل</th>
                <th>اسم العميل</th>
                <th>المحصل</th>
                <th>تاريخ الرد</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {finalFiltered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-14 text-slate-500 font-bold">
                    لا توجد شيكات ضد مطابقة للبحث أو الفلاتر المختارة 🔍
                  </td>
                </tr>
              ) : (
                finalFiltered.map((item, idx) => {
                  let badgeCls = 'st-x';
                  let badgeText = '—';
                  if (item.status === 'qa') { badgeCls = 'st-qa'; badgeText = 'قائمة'; }
                  else if (item.status === 'ma') { badgeCls = 'st-ma'; badgeText = 'مرتدة'; }

                  return (
                    <tr key={item.id} onClick={() => onSelectItem(item)}>
                      <td className="num text-slate-500">{idx + 1}</td>
                      <td className="num fd font-bold text-sky-200">{item.year}</td>
                      <td>
                        <span className="text-[11px] font-extrabold bg-slate-700/30 border border-slate-600/40 text-slate-300 rounded-full px-2.5 py-0.5">
                          {item.sector}
                        </span>
                      </td>
                      <td className="amt">{fmtN(item.amount)}</td>
                      <td className="num text-slate-400">{highlightText(item.custCode)}</td>
                      <td className="font-bold">{highlightText(item.custName)}</td>
                      <td>{highlightText(item.collector)}</td>
                      <td className="num">{item.replyDate}</td>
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
          <span>💡 استخدم الشرائح بالأعلى لتصفية شيكات الضد بالسنة أو القطاع</span>
        </div>
      </div>
    </div>
  );
};

