import React, { useMemo, useState } from 'react';
import { FileCheck, ShieldCheck, CheckCircle2, XCircle, Clock, BarChart3, Layers, Building2, Calendar, Download, Printer, Filter, RotateCcw } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { GuaranteeItem } from '../types';
import { exportToExcel, printFormattedSheet } from '../services/exportService';

interface GuaranteesViewProps {
  guarantees: GuaranteeItem[];
  onSelectItem: (item: GuaranteeItem) => void;
  syncLabel: string;
  canExportExcel?: boolean;
  canPrint?: boolean;
}

const fmtN = (n: number) => Math.round(+n || 0).toLocaleString('en-US');

const getGuaranteeSector = (g: GuaranteeItem) => {
  const sourceSector = (g.sector || '').trim();
  if (sourceSector) return sourceSector;

  const code = g.custCode || '';
  const name = g.custName || '';
  const proj = g.project || '';

  if (code.startsWith('400') || name.includes('شقيقة') || name.includes('الشقيقة')) return 'شركات شقيقة';
  if (code.startsWith('300') || name.includes('موظف')) return 'قطاع الموظفين';
  if (name.includes('هيئة') || name.includes('دار مصر') || proj.includes('مناقصة') || proj.includes('عاصمة')) return 'الهيئات والمشروعات الكبرى';
  if (name.includes('عقاري') || name.includes('إسكان') || name.includes('تطوير') || proj.includes('كمبوند') || proj.includes('مول')) return 'التطوير العقاري والمقاولات';
  if (name.includes('غذائية') || name.includes('صناعات') || name.includes('توريدات') || name.includes('توزيع')) return 'التجارة والتوريدات العامة';
  return 'قطاعات عملاء متنوعة';
};

const getGuaranteeSectorProject = (g: GuaranteeItem) => {
  const sector = (g.sector || '').trim() || getGuaranteeSector(g);
  const project = (g.project || '').trim();
  return project && project !== sector ? `${sector} - ${project}` : sector;
};

const classifyGuaranteeType = (typeStr: string): 'initial' | 'advance' | 'final' => {
  const t = (typeStr || '').toLowerCase();
  if (t.includes('ابتدائ') || t.includes('مؤقت') || t.includes('initial')) return 'initial';
  if (t.includes('دفعة') || t.includes('دفعه') || t.includes('مقدم') || t.includes('advance')) return 'advance';
  return 'final';
};

type GuaranteeChartRow = {
  name: string;
  initial: number;
  advance: number;
  final: number;
};

const getIssueYear = (date: string) => {
  const match = String(date || '').match(/(?:19|20)\d{2}/);
  return match ? match[0] : 'غير معروف';
};

const buildGuaranteeChartData = (rows: GuaranteeItem[], getName: (item: GuaranteeItem) => string): GuaranteeChartRow[] => {
  const groups = new Map<string, GuaranteeChartRow>();
  rows.forEach(item => {
    const name = getName(item).trim() || 'غير معروف';
    const current = groups.get(name) || { name, initial: 0, advance: 0, final: 0 };
    const amount = Number(item.amount) || 0;
    const type = classifyGuaranteeType(item.type);
    if (type === 'initial') current.initial += amount;
    else if (type === 'advance') current.advance += amount;
    else current.final += amount;
    groups.set(name, current);
  });
  return Array.from(groups.values()).sort((a, b) => (b.initial + b.advance + b.final) - (a.initial + a.advance + a.final));
};

export const GuaranteesView: React.FC<GuaranteesViewProps> = ({ guarantees, onSelectItem, syncLabel, canExportExcel = true, canPrint = true }) => {
  const [activeTabMode, setActiveTabMode] = useState<'all' | 'analytics'>('all');
  const [detailCategory, setDetailCategory] = useState<'all' | 'active' | 'expired' | 'pending' | null>(null);
  const [bankFilter, setBankFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sectorFilter, setSectorFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const banks = useMemo(() => {
    const s = new Set<string>();
    guarantees.forEach(g => { if (g.bank) s.add(g.bank); });
    return Array.from(s).sort();
  }, [guarantees]);

  const guaranteeTypes = useMemo(() => {
    const s = new Set<string>();
    guarantees.forEach(g => { if (g.type) s.add(g.type); });
    return Array.from(s).sort();
  }, [guarantees]);

  const sectors = useMemo<string[]>(() => {
    const values = guarantees
      .map(getGuaranteeSector)
      .filter((sector): sector is string => Boolean(sector));
    return Array.from(new Set<string>(values)).sort((a, b) => a.localeCompare(b, 'ar'));
  }, [guarantees]);

  const filteredGuarantees = useMemo(() => {
    return guarantees.filter(g => {
      if (bankFilter !== 'all' && g.bank !== bankFilter) return false;
      if (typeFilter !== 'all' && g.type !== typeFilter) return false;
      if (sectorFilter !== 'all' && getGuaranteeSector(g) !== sectorFilter) return false;
      if (statusFilter !== 'all' && (g.status || '') !== statusFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const hay = `${g.guaranteeNo || ''} ${g.bank || ''} ${g.custName || ''} ${getGuaranteeSectorProject(g)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => +b.amount - +a.amount); // sort by amount desc
  }, [guarantees, bankFilter, typeFilter, sectorFilter, statusFilter, searchQuery]);

  const totals = useMemo(() => {
    let total = 0, activeAmt = 0, expiredAmt = 0, releasedAmt = 0, pendingAmt = 0;
    let totalCount = 0, activeCount = 0, expiredCount = 0, releasedCount = 0, pendingCount = 0;
    filteredGuarantees.forEach(g => {
      const amt = +g.amount || 0;
      total += amt; totalCount++;
      const s = (g.status || '').toLowerCase();
      if (s === 'active' || s === 'valid' || s === 'ساري') { activeAmt += amt; activeCount++; }
      else if (s === 'expired' || s === 'منتهي') { expiredAmt += amt; expiredCount++; }
      else if (s === 'released' || s === 'مفرج') { releasedAmt += amt; releasedCount++; }
      else { pendingAmt += amt; pendingCount++; }
    });
    return { total, totalCount, activeAmt, activeCount, expiredAmt, expiredCount, releasedAmt, releasedCount, pendingAmt, pendingCount };
  }, [filteredGuarantees]);

  const {
    total: totalAmount,
    totalCount,
    activeAmt: activeAmount,
    activeCount,
    expiredAmt: expiredAmount,
    expiredCount,
    releasedAmt,
    releasedCount,
    pendingAmt: pendingAmount,
    pendingCount,
  } = totals as any;

  const breakdownScopeDefault = 'active';
  const [activeBreakdownTab, setActiveBreakdownTab] = useState<'years'|'sectors'|'banks'>('years');
  const [breakdownScope, setBreakdownScope] = useState<'active'|'all'>(breakdownScopeDefault as any);

  const activeBreakdownData = useMemo(() => {
    // produce 5-row groups depending on activeBreakdownTab (years/sectors/banks)
    const map = new Map<string, { name: string; initialAmt: number; advanceAmt: number; finalAmt: number; initialCount: number; advanceCount: number; finalCount: number; totalAmt: number; totalCount: number }>();
    const rows = filteredGuarantees.filter(g => breakdownScope === 'all' ? true : ((g.status||'').toLowerCase() === 'active' || (g.status||'').toLowerCase()==='valid'));
    rows.forEach(g => {
      const key = activeBreakdownTab === 'years' ? getIssueYear(g.issueDate) : activeBreakdownTab === 'sectors' ? getGuaranteeSector(g) : (g.bank || 'غير معروف');
      if (!map.has(key)) map.set(key, { name: key, initialAmt:0, advanceAmt:0, finalAmt:0, initialCount:0, advanceCount:0, finalCount:0, totalAmt:0, totalCount:0 });
      const rec = map.get(key)!;
      const cls = classifyGuaranteeType(g.type || '');
      const amt = +g.amount || 0;
      if (cls === 'initial') { rec.initialAmt += amt; rec.initialCount++; }
      else if (cls === 'advance') { rec.advanceAmt += amt; rec.advanceCount++; }
      else { rec.finalAmt += amt; rec.finalCount++; }
      rec.totalAmt += amt; rec.totalCount++;
    });
    return Array.from(map.values()).sort((a,b) => b.totalAmt - a.totalAmt).slice(0,5);
  }, [filteredGuarantees, activeBreakdownTab, breakdownScope]);

  const totalInitialAmt = useMemo(() => activeBreakdownData.reduce((s, r)=>s+r.initialAmt,0), [activeBreakdownData]);
  const totalAdvanceAmt = useMemo(() => activeBreakdownData.reduce((s, r)=>s+r.advanceAmt,0), [activeBreakdownData]);
  const totalFinalAmt = useMemo(() => activeBreakdownData.reduce((s, r)=>s+r.finalAmt,0), [activeBreakdownData]);
  const totalInitialCount = useMemo(() => activeBreakdownData.reduce((s, r)=>s+r.initialCount,0), [activeBreakdownData]);
  const totalAdvanceCount = useMemo(() => activeBreakdownData.reduce((s, r)=>s+r.advanceCount,0), [activeBreakdownData]);
  const totalFinalCount = useMemo(() => activeBreakdownData.reduce((s, r)=>s+r.finalCount,0), [activeBreakdownData]);
  const grandBreakdownTotalAmt = totalInitialAmt + totalAdvanceAmt + totalFinalAmt;
  const grandBreakdownTotalCount = totalInitialCount + totalAdvanceCount + totalFinalCount;

  const analyticsRows = useMemo(
    () => filteredGuarantees.filter(g => breakdownScope === 'all' || ['active', 'valid', 'ساري'].includes(String(g.status || '').toLowerCase())),
    [filteredGuarantees, breakdownScope]
  );
  const yearChartData = useMemo(() => buildGuaranteeChartData(analyticsRows, g => getIssueYear(g.issueDate)), [analyticsRows]);
  const sectorChartData = useMemo(() => buildGuaranteeChartData(analyticsRows, getGuaranteeSector), [analyticsRows]);
  const bankChartData = useMemo(() => buildGuaranteeChartData(analyticsRows, g => g.bank || 'غير معروف'), [analyticsRows]);

  const handleExport = () => {
    const rows = filteredGuarantees.map((g, i) => ({
      'م': i + 1,
      'رقم الخطاب': g.guaranteeNo,
      'البنك المصدر': g.bank,
      'نوع الخطاب': g.type,
      'العميل / المستفيد': g.custName,
      'كود العميل': g.custCode || '',
      'القطاع والمشروع': getGuaranteeSectorProject(g),
      'تاريخ الإصدار': g.issueDate,
      'تاريخ الانتهاء': g.expiryDate,
      'القيمة EGP': g.amount,
      'الحالة': g.statusRaw || g.status || '',
    }));
    exportToExcel('حصر_خطابات_الضمان', 'خطابات الضمان', rows, 'العدد', totalAmount || 0);
  };

  const handlePrint = () => {
    printFormattedSheet({
      title: '📜 تقرير وحصر خطابات الضمان المصرفية',
      color: '#d97706',
      heads: ['م', 'رقم الخطاب', 'البنك المصدر', 'نوع الخطاب', 'المستفيد / العميل', 'القطاع والمشروع', 'تاريخ الانتهاء', 'القيمة (EGP)', 'الحالة'],
      rows: filteredGuarantees.map((g, i) => [
        i + 1,
        g.guaranteeNo,
        g.bank,
        g.type,
        g.custName,
        getGuaranteeSectorProject(g),
        g.expiryDate,
        fmtN(g.amount),
        g.statusRaw || g.status || '',
      ]),
      total: totalAmount || 0,
      amtCol: 7,
      numCols: [0, 6],
    });
  };

  const resetFilters = () => {
    setBankFilter('all'); setTypeFilter('all'); setSectorFilter('all'); setStatusFilter('all'); setSearchQuery('');
  };

  const openCategory = (category: 'all' | 'active' | 'expired' | 'pending') => {
    setDetailCategory(category);
    setBankFilter('all');
    setTypeFilter('all');
    setSectorFilter('all');
    setSearchQuery('');
    setStatusFilter(category === 'all' ? 'all' : category);
    setActiveTabMode('all');
    window.setTimeout(() => document.getElementById('guarantees-detail-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Title */}
      <div className="panel p-6 border border-[#24335a] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500/20 to-sky-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="fd text-2xl font-extrabold text-white flex items-center gap-2">خطابات الضمان المصرفية</h1>
            <p className="text-xs font-bold text-slate-400 mt-0.5">متابعة وحصر شامل مع تحليلات دقيقة</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="bg-[#0e1729] p-1 rounded-xl border border-[#1f2c4a] flex items-center gap-1">
            <button onClick={() => setActiveTabMode('all')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${activeTabMode === 'all' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'}`}>
              <Layers className="w-3.5 h-3.5" /> <span>عرض شامل</span>
            </button>
            <button onClick={() => setActiveTabMode('analytics')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${activeTabMode === 'analytics' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'}`}>
              <BarChart3 className="w-3.5 h-3.5" /> <span>التحليلات</span>
            </button>
          </div>

          {canExportExcel && (
            <button onClick={handleExport} className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-[#152445] text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
              <Download className="w-4 h-4" /> Excel
            </button>
          )}

          {canPrint && (
            <button onClick={handlePrint} className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-[#152445] text-sky-300 border border-sky-500/30 flex items-center gap-1.5">
              <Printer className="w-4 h-4" /> طباعة
            </button>
          )}
        </div>
      </div>

      {/* Quick Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div onClick={() => openCategory('all')} className="panel cursor-pointer p-5 border border-[#24335a] bg-gradient-to-b from-[#172648]/80 to-[#101b33]/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-extrabold text-slate-400">إجمالي خطابات الضمان</span>
            <span className="p-2 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20"><ShieldCheck className="w-5 h-5" /></span>
          </div>
          <div className="text-2xl font-black text-white">{fmtN(totalAmount || 0)} <span className="text-xs text-sky-400 font-bold">EGP</span></div>
          <div className="text-[11px] font-bold text-slate-400 mt-2">إجمالي السجلات: <span className="text-sky-300 font-extrabold">{totalCount}</span> خطاب</div>
        </div>

        <div onClick={() => openCategory('active')} className="panel cursor-pointer p-5 border bg-gradient-to-b from-emerald-950/30 to-[#101b33]/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-extrabold text-emerald-300">الخطابات الـ Valid (سارية)</span>
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"><CheckCircle2 className="w-5 h-5" /></span>
          </div>
          <div className="text-2xl font-black text-emerald-300">{fmtN(activeAmount || 0)} <span className="text-xs text-emerald-400 font-bold">EGP</span></div>
          <div className="text-[11px] font-bold text-slate-400 mt-2">سارية المفعول: <span className="text-emerald-300 font-extrabold">{activeCount}</span> خطاب</div>
        </div>

        <div onClick={() => openCategory('expired')} className="panel cursor-pointer p-5 border bg-gradient-to-b from-rose-950/30 to-[#101b33]/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-extrabold text-rose-300">الـ Cancelled / Expired (منتهية)</span>
            <span className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20"><XCircle className="w-5 h-5" /></span>
          </div>
          <div className="text-2xl font-black text-rose-300">{fmtN(expiredAmount || 0)} <span className="text-xs text-rose-400 font-bold">EGP</span></div>
          <div className="text-[11px] font-bold text-slate-400 mt-2">منتهية/تطلب تجديد: <span className="text-rose-300 font-extrabold">{expiredCount}</span> خطاب</div>
        </div>

        <div onClick={() => openCategory('pending')} className="panel cursor-pointer p-5 border bg-gradient-to-b from-amber-950/30 to-[#101b33]/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-extrabold text-amber-300">جاري الانتهاء منه</span>
            <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20"><Clock className="w-5 h-5" /></span>
          </div>
          <div className="text-2xl font-black text-amber-300">{fmtN(pendingAmount || 0)} <span className="text-xs font-bold text-amber-400">EGP</span></div>
          <div className="text-[11px] font-bold text-slate-400 mt-2">جاري الانتهاء: <span className="text-amber-300 font-bold">{pendingCount}</span> خطاب</div>
        </div>
      </div>

      {/* Breakdown 5-row table */}
      <div className="panel p-6 border space-y-5">
        <div className="flex items-center justify-between border-b border-[#24335a] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center"><CheckCircle2 className="w-5 h-5" /></div>
            <div>
              <h3 className="fd text-base font-black text-emerald-300">تقرير وتوزيع الخطابات التفصيلي (5 صفوف)</h3>
              <p className="text-xs text-slate-400 font-bold mt-0.5">توزيع 5 صفوف محددة لكل تصنيف</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => setActiveBreakdownTab('years')} className={`px-4 py-2.5 rounded-xl ${activeBreakdownTab === 'years' ? 'bg-amber-500 text-slate-950' : 'bg-[#152445] text-slate-300'}`}><Calendar className="w-4 h-4" /> <span>📅 السنين</span></button>
            <button onClick={() => setActiveBreakdownTab('sectors')} className={`px-4 py-2.5 rounded-xl ${activeBreakdownTab === 'sectors' ? 'bg-amber-500 text-slate-950' : 'bg-[#152445] text-slate-300'}`}><Layers className="w-4 h-4" /> <span>🏢 القطاع</span></button>
            <button onClick={() => setActiveBreakdownTab('banks')} className={`px-4 py-2.5 rounded-xl ${activeBreakdownTab === 'banks' ? 'bg-amber-500 text-slate-950' : 'bg-[#152445] text-slate-300'}`}><Building2 className="w-4 h-4" /> <span>🏛️ البنوك</span></button>
            <button onClick={() => setBreakdownScope(prev => prev === 'active' ? 'all' : 'active')} className="px-3.5 py-2.5 rounded-xl bg-[#14213d] text-sky-300"><Filter className="w-3.5 h-3.5" /> <span>{breakdownScope === 'active' ? 'السارية فقط' : 'كافة الحالات'}</span></button>
            <button onClick={() => {
              // Print the active breakdown as a dedicated A4 portrait report
              const heads = activeBreakdownTab === 'years'
                ? ['م', 'السنة', 'ابتدائي', 'دفعة مقدمة', 'نهائي', 'الإجمالي']
                : activeBreakdownTab === 'sectors'
                ? ['م', 'القطاع', 'ابتدائي', 'دفعة مقدمة', 'نهائي', 'الإجمالي']
                : ['م', 'البنك', 'ابتدائي', 'دفعة مقدمة', 'نهائي', 'الإجمالي'];
              const rows = activeBreakdownData.map((g, i) => [
                i + 1,
                g.name,
                fmtN(g.initialAmt),
                fmtN(g.advanceAmt),
                fmtN(g.finalAmt),
                fmtN(g.totalAmt),
              ]);
              // dynamic title
              const title = activeBreakdownTab === 'years' ? 'تقرير توزيع الخطابات بالسنين' : activeBreakdownTab === 'sectors' ? 'تقرير توزيع الخطابات بالقطاعات' : 'تقرير توزيع الخطابات حسب البنوك';
              try {
                printFormattedSheet({
                  title: `📊 ${title}`,
                  color: '#0ea5a4',
                  heads,
                  rows,
                  total: grandBreakdownTotalAmt || 0,
                  amtCol: 5,
                  numCols: [0],
                  orientation: 'portrait',
                });
              } catch (err) {
                console.error('Print breakdown failed', err);
              }
            }} className="px-3.5 py-2.5 rounded-xl bg-[#0b3b4a] text-white border border-sky-500/30 ml-2">
              <Printer className="w-3.5 h-3.5" /> <span>طباعة التقرير</span>
            </button>
          </div>
        </div>

        <div id="guarantees-table" className="overflow-x-auto border border-[#24335a] rounded-2xl bg-[#0b1426]">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-[#132039] text-[#8fa2ce] text-xs font-extrabold border-b border-[#24335a]">
                <th className="py-3.5 px-4 min-w-[170px] bg-[#0e1729] font-black text-amber-300">{activeBreakdownTab === 'years' ? '📅 السنة' : activeBreakdownTab === 'sectors' ? '🏢 القطاع' : '🏛️ البنك'}</th>
                <th className="py-3.5 px-4 text-center min-w-[150px] font-black text-emerald-300 border-r border-[#1f2c4a]">🟢 ابتدائي</th>
                <th className="py-3.5 px-4 text-center min-w-[150px] font-black text-sky-300 border-r border-[#1f2c4a]">🔵 دفعة مقدمة</th>
                <th className="py-3.5 px-4 text-center min-w-[150px] font-black text-purple-300 border-r border-[#1f2c4a]">🟣 نهائي</th>
                <th className="py-3.5 px-4 text-center min-w-[170px] font-black text-amber-300 border-r border-[#24335a] bg-[#172747]">⭐ الإجمالي</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1b2a47] text-xs font-bold">
              {activeBreakdownData.map(group => (
                <tr key={group.name} className="hover:bg-[#152445]/60">
                  <td className="py-3.5 px-4 font-black text-amber-300 text-sm bg-[#0e1729]">{group.name}</td>
                  <td className="py-3.5 px-4 text-center border-r border-[#1f2c4a]"><div className="font-black text-emerald-300 text-sm">{fmtN(group.initialAmt)} EGP</div><div className="text-[10px] text-slate-400">({group.initialCount} خطاب)</div></td>
                  <td className="py-3.5 px-4 text-center border-r border-[#1f2c4a]"><div className="font-black text-sky-300 text-sm">{fmtN(group.advanceAmt)} EGP</div><div className="text-[10px] text-slate-400">({group.advanceCount} خطاب)</div></td>
                  <td className="py-3.5 px-4 text-center border-r border-[#1f2c4a]"><div className="font-black text-purple-300 text-sm">{fmtN(group.finalAmt)} EGP</div><div className="text-[10px] text-slate-400">({group.finalCount} خطاب)</div></td>
                  <td className="py-3.5 px-4 text-center border-r border-[#24335a] bg-[#12203d]"><div className="font-black text-amber-300 text-sm">{fmtN(group.totalAmt)} EGP</div><div className="text-[10px] text-amber-400/90">({group.totalCount} خطاب)</div></td>
                </tr>
              ))}

              <tr className="bg-[#142342] text-amber-300 font-black text-xs border-t-2 border-[#24335a]">
                <td className="py-4 px-4 font-black text-sm text-emerald-300">🏆 الإجمالي الكلي</td>
                <td className="py-4 px-4 text-center border-r border-[#1f2c4a]"><div className="text-sm font-black text-emerald-300">{fmtN(totalInitialAmt)} EGP</div><div className="text-[10px] text-emerald-400/90">({totalInitialCount} خطاب)</div></td>
                <td className="py-4 px-4 text-center border-r border-[#1f2c4a]"><div className="text-sm font-black text-sky-300">{fmtN(totalAdvanceAmt)} EGP</div><div className="text-[10px] text-sky-400/90">({totalAdvanceCount} خطاب)</div></td>
                <td className="py-4 px-4 text-center border-r border-[#1f2c4a]"><div className="text-sm font-black text-purple-300">{fmtN(totalFinalAmt)} EGP</div><div className="text-[10px] text-purple-400/90">({totalFinalCount} خطاب)</div></td>
                <td className="py-4 px-4 text-center border-r border-[#24335a] bg-[#182b52] text-amber-300 font-black text-sm"><div className="text-base font-black text-amber-300">{fmtN(grandBreakdownTotalAmt)} EGP</div><div className="text-[10px] text-amber-400">({grandBreakdownTotalCount} خطاب)</div></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {activeTabMode === 'analytics' && (
        <div className="space-y-4">
          <div className="panel p-5 border border-[#24335a]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="fd text-lg font-black text-amber-300 flex items-center gap-2"><BarChart3 className="w-5 h-5" /> تحليل خطابات الضمان</h2>
                <p className="text-xs text-slate-400 font-bold mt-1">القيم بالمبالغ حسب النوع، وفق الفلاتر ونطاق التحليل الحالي</p>
              </div>
              <span className="text-xs font-extrabold text-sky-300">{breakdownScope === 'active' ? 'السارية فقط' : 'كافة الحالات'}</span>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
              {[
                { title: 'حسب السنين', data: yearChartData, color: '#f59e0b' },
                { title: 'حسب القطاع', data: sectorChartData, color: '#2dd4bf' },
                { title: 'حسب البنوك', data: bankChartData, color: '#60a5fa' },
              ].map(chart => (
                <div key={chart.title} className="rounded-2xl border border-[#24335a] bg-[#0b1426] p-3 min-w-0">
                  <h3 className="text-sm font-black text-slate-200 mb-2">{chart.title}</h3>
                  <div className="h-[310px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chart.data} margin={{ top: 12, right: 8, left: 0, bottom: 36 }}>
                        <CartesianGrid stroke="#24335a" strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} angle={-25} textAnchor="end" interval={0} />
                        <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} tickFormatter={value => fmtN(Number(value))} width={58} />
                        <Tooltip contentStyle={{ background: '#0e1729', border: '1px solid #33466e', borderRadius: 10, color: '#e2e8f0' }} formatter={value => `${fmtN(Number(value))} EGP`} />
                        <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                        <Bar dataKey="initial" name="ابتدائي" fill={chart.color} radius={[4, 4, 0, 0]} />
                        <Bar dataKey="advance" name="دفعة مقدمة" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="final" name="نهائي" fill="#a78bfa" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Filters: retained to control summary and analytics data */}
      <div className="space-y-4">
        <div className="panel p-4 border flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:w-80">
            <input type="text" value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} placeholder="بحث برقم الخطاب، البنك، العميل، القطاع والمشروع..." className="w-full pl-3 pr-9 py-2 rounded-xl text-xs font-bold bg-[#111a2e] border border-[#24335a] text-slate-200" />
          </div>

          <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
            <select value={bankFilter} onChange={e=>setBankFilter(e.target.value)} className="px-3 py-2 rounded-xl text-xs font-extrabold bg-[#111a2e] border border-[#24335a] text-slate-200">
              <option value="all">جميع البنوك</option>
              {banks.map(b => <option key={b} value={b}>{b}</option>)}
            </select>

            <select value={typeFilter} onChange={e=>setTypeFilter(e.target.value)} className="px-3 py-2 rounded-xl text-xs font-extrabold bg-[#111a2e] border border-[#24335a] text-slate-200">
              <option value="all">جميع الأنواع</option>
              {guaranteeTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>

            <select value={sectorFilter} onChange={e=>setSectorFilter(e.target.value)} className="px-3 py-2 rounded-xl text-xs font-extrabold bg-[#111a2e] border border-[#24335a] text-slate-200">
              <option value="all">جميع القطاعات</option>
              {sectors.map(sector => <option key={sector} value={sector}>{sector}</option>)}
            </select>

            <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl text-xs font-extrabold bg-[#111a2e] border border-[#24335a] text-slate-200">
              <option value="all">جميع الحالات</option>
              <option value="active">ساري (Valid)</option>
              <option value="expired">منتهي (Expired)</option>
              <option value="released">مسترد / مفرج</option>
              <option value="pending">جاري الانتهاء منه / معلق</option>
            </select>

            {(bankFilter !== 'all' || typeFilter !== 'all' || sectorFilter !== 'all' || statusFilter !== 'all' || searchQuery) && (
              <button onClick={resetFilters} className="p-2 rounded-xl text-slate-400 bg-[#111a2e] border border-[#24335a]">
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {detailCategory && (
          <div id="guarantees-detail-table" className="panel border overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#24335a]">
              <div>
                <h2 className="fd text-lg font-black text-amber-300">التفاصيل: {detailCategory === 'all' ? 'كل خطابات الضمان' : detailCategory === 'active' ? 'الخطابات القائمة' : detailCategory === 'expired' ? 'الخطابات المنتهية' : 'الخطابات الجاري الانتهاء منها'}</h2>
                <p className="text-xs font-bold text-slate-400 mt-1">عدد النتائج: {filteredGuarantees.length}</p>
              </div>
              <button onClick={() => setDetailCategory(null)} className="px-3 py-2 rounded-xl text-xs font-extrabold text-slate-300 bg-[#152445] border border-[#33466e]">إخفاء التفاصيل</button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse min-w-[980px]">
                <thead>
                  <tr className="bg-[#132039] text-[#8fa2ce] text-xs font-extrabold border-b border-[#24335a]">
                    <th className="p-3.5">م</th>
                    <th className="p-3.5">رقم الخطاب</th>
                    <th className="p-3.5">البنك</th>
                    <th className="p-3.5">النوع</th>
                    <th className="p-3.5">العميل / المستفيد</th>
                    <th className="p-3.5">القطاع والمشروع</th>
                    <th className="p-3.5">تاريخ الإصدار</th>
                    <th className="p-3.5">تاريخ الانتهاء</th>
                    <th className="p-3.5">القيمة (EGP)</th>
                    <th className="p-3.5">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1b2a47] text-[13px] font-bold text-slate-200">
                  {filteredGuarantees.length === 0 ? (
                    <tr><td colSpan={10} className="p-8 text-center text-slate-400">لا توجد خطابات مطابقة للفلاتر الحالية.</td></tr>
                  ) : filteredGuarantees.map((item, index) => (
                    <tr key={item.id || index} onClick={() => onSelectItem(item)} className="hover:bg-[#152342] transition-colors cursor-pointer">
                      <td className="p-3.5 text-slate-500">{index + 1}</td>
                      <td className="p-3.5 font-mono font-extrabold text-amber-400">{item.guaranteeNo}</td>
                      <td className="p-3.5">{item.bank}</td>
                      <td className="p-3.5 text-sky-300">{item.type}</td>
                      <td className="p-3.5 font-extrabold">{item.custName}</td>
                      <td className="p-3.5 text-amber-200">{getGuaranteeSectorProject(item)}</td>
                      <td className="p-3.5 text-slate-400 text-xs">{item.issueDate}</td>
                      <td className="p-3.5 text-amber-200 text-xs">{item.expiryDate}</td>
                      <td className="p-3.5 font-extrabold text-emerald-300">{fmtN(item.amount)}</td>
                      <td className="p-3.5"><span className="px-2.5 py-1 rounded-full text-[11px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">{item.statusRaw || item.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-2.5 border-t border-[#1f2c4a] text-[11px] font-bold text-slate-500">{syncLabel}</div>
          </div>
        )}

      </div>
    </div>
  );
};

export default GuaranteesView;
