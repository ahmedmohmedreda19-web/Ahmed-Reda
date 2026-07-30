import React, { useState, useMemo } from 'react';
import { Search, Download, Printer, RotateCcw, Receipt, Users, Layers, FileText } from 'lucide-react';
import { BayanItem, BayanType, CustomerSummary } from '../types';
import { exportToExcel, printFormattedSheet } from '../services/exportService';
import { mapBayanCode, resolveBayanSalesGroup } from '../data/bayanCodeMap';

interface BayanViewProps {
  bayan: BayanItem[];
  onSelectItem: (item: BayanItem) => void;
  syncLabel: string;
  canExportExcel?: boolean;
  canPrint?: boolean;
}

const fmtN = (n: number) => Math.round(+n || 0).toLocaleString('en-US');

export const BayanView: React.FC<BayanViewProps> = ({
  bayan,
  onSelectItem,
  syncLabel,
  canExportExcel = true,
  canPrint = true,
}) => {
  const [typeFilter, setTypeFilter] = useState<BayanType | 'all' | 'cust'>('all');
  const [selectedGroup, setSelectedGroup] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Map codes to names dynamically
  const mappedBayan = useMemo(() => {
    return bayan.map(item => ({
      ...item,
      group: resolveBayanSalesGroup(item.group, item.custCode),
      custName: mapBayanCode(item.custName),
    }));
  }, [bayan]);

  const groups = useMemo(() => Array.from(new Set(mappedBayan.map(b => b.group).filter(Boolean))).sort(), [mappedBayan]);

  const baseFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mappedBayan.filter(b => {
      if (selectedGroup !== 'all' && b.group !== selectedGroup) return false;
      if (q) {
        const fullStr = `${b.typeRaw} ${b.group} ${b.delivery} ${b.order} ${b.custCode} ${b.custName}`.toLowerCase();
        if (!fullStr.includes(q)) return false;
      }
      return true;
    });
  }, [mappedBayan, selectedGroup, searchQuery]);

  const finalFiltered = useMemo(() => {
    const list = typeFilter === 'all' || typeFilter === 'cust'
      ? baseFiltered
      : baseFiltered.filter(b => b.type === typeFilter);
    return [...list].sort((a, b) => b.amount - a.amount);
  }, [baseFiltered, typeFilter]);

  // Aggregated Customer Summary
  const customerSummaries = useMemo<CustomerSummary[]>(() => {
    const map = new Map<string, CustomerSummary>();
    baseFiltered.forEach(b => {
      const key = b.custName || b.custCode || 'غير محدد';
      if (!map.has(key)) {
        map.set(key, { name: b.custName || 'غير محدد', code: b.custCode, vCount: 0, vAmount: 0, bCount: 0, bAmount: 0, total: 0 });
      }
      const item = map.get(key)!;
      item.total += b.amount;
      if (b.type === 'v') {
        item.vCount++;
        item.vAmount += b.amount;
      } else {
        item.bCount++;
        item.bAmount += b.amount;
      }
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [baseFiltered]);

  const totalAllAmt = bayan.reduce((acc, b) => acc + b.amount, 0);
  const shownAmt = typeFilter === 'cust'
    ? customerSummaries.reduce((acc, c) => acc + c.total, 0)
    : finalFiltered.reduce((acc, b) => acc + b.amount, 0);

  const vList = baseFiltered.filter(b => b.type === 'v');
  const bList = baseFiltered.filter(b => b.type === 'b');

  const handleExport = () => {
    if (typeFilter === 'cust') {
      const rows = customerSummaries.map((c, i) => ({
        'م': i + 1,
        'اسم العميل': c.name,
        'كود العميل': c.code,
        'عدد القسائم': c.vCount,
        'إجمالي القسائم EGP': c.vAmount,
        'عدد البيلنج': c.bCount,
        'إجمالي البيلنج EGP': c.bAmount,
        'الإجمالي الكلي EGP': c.total,
      }));
      exportToExcel('تجميع_العملاء_قسائم_وبيلنج', 'تجميع العملاء', rows, 'اسم العميل', shownAmt);
      return;
    }

    const rows = finalFiltered.map((b, i) => ({
      'م': i + 1,
      'Sales Group': b.group,
      'Delivery No.': b.delivery,
      'Creation Date': b.date,
      'Sales Order': b.order,
      'Customer No.': b.custCode,
      'Customer Name': b.custName,
      'Sales Value EGP': b.amount,
    }));
    exportToExcel('بيان_القسائم_والبيلنج', 'القسائم والبيلنج', rows, 'Customer Name', shownAmt);
  };

  const handlePrint = () => {
    if (typeFilter === 'cust') {
      printFormattedSheet({
        title: '👥 تجميع العملاء — قسائم وبيلنج بلان',
        color: '#d97706',
        heads: ['م', 'اسم العميل', 'كود العميل', 'عدد القسائم', 'إجمالي القسائم', 'عدد البيلنج', 'إجمالي البيلنج', 'الإجمالي الكلي'],
        rows: customerSummaries.map((c, i) => [
          i + 1,
          c.name,
          c.code,
          c.vCount,
          fmtN(c.vAmount),
          c.bCount,
          fmtN(c.bAmount),
          fmtN(c.total),
        ]),
        total: shownAmt,
        amtCol: 7,
        numCols: [0, 2, 3, 5],
      });
      return;
    }

    printFormattedSheet({
      title: '🧾 بيان القسائم والبيلنج بلان',
      color: '#6d28d9',
      heads: ['م', 'Sales Group', 'Delivery No.', 'Date', 'Sales Order', 'Customer No.', 'Customer Name', 'Value EGP'],
      rows: finalFiltered.map((b, i) => [
        i + 1,
        b.group,
        b.delivery,
        b.date,
        b.order,
        b.custCode,
        b.custName,
        fmtN(b.amount),
      ]),
      total: shownAmt,
      amtCol: 7,
      numCols: [0, 2, 4, 5],
    });
  };

  const handleReset = () => {
    setTypeFilter('all');
    setSelectedGroup('all');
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
      {/* Top Bar */}
      <div className="panel p-4 lg:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-12 rounded-full bg-gradient-to-b from-violet-400 to-teal-400"></div>
            <div>
              <p className="text-[11px] font-extrabold text-slate-400">إجمالي المعروض (بعد الفلترة)</p>
              <p className="fd text-2.5xl lg:text-3xl font-extrabold text-violet-300 leading-none mt-1">
                {fmtN(shownAmt)} <span className="text-sm text-slate-500 font-sans">EGP</span>
              </p>
            </div>
          </div>

          <div className="hidden sm:block w-px h-10 bg-[#1f2c4a]"></div>

          <div className="hidden sm:block">
            <p className="text-[11px] font-extrabold text-slate-400">الإجمالي الكلي للقسائم والبيلنج</p>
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

      {/* KPI Type Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* All Card */}
        <div
          onClick={() => setTypeFilter('all')}
          className={`kpi panel p-4 ${typeFilter === 'all' ? 'on on-all' : ''}`}
        >
          <span className="kcheck bg-sky-400">✓</span>
          <div className="flex items-center gap-2 text-sky-300">
            <Receipt className="w-4 h-4" />
            <span className="text-[11.5px] font-extrabold text-slate-300">إجمالي البيان</span>
          </div>
          <div className="fd text-2.5xl font-extrabold mt-1 text-sky-200">{baseFiltered.length}</div>
          <div className="text-[11px] text-slate-400 font-bold mt-1">
            المبلغ: <b className="text-slate-200">{fmtN(baseFiltered.reduce((a, b) => a + b.amount, 0))}</b> EGP
          </div>
          <span className="kbar bg-sky-400"></span>
        </div>

        {/* Vouchers Card */}
        <div
          onClick={() => setTypeFilter('v')}
          className={`kpi panel p-4 ${typeFilter === 'v' ? 'on on-vio' : ''}`}
        >
          <span className="kcheck bg-violet-400">✓</span>
          <div className="flex items-center gap-2 text-violet-300">
            <FileText className="w-4 h-4" />
            <span className="text-[11.5px] font-extrabold text-slate-300">القسائم (Vouchers)</span>
          </div>
          <div className="fd text-2.5xl font-extrabold mt-1 text-violet-300">{vList.length}</div>
          <div className="text-[11px] text-slate-400 font-bold mt-1">
            المبلغ: <b className="text-slate-200">{fmtN(vList.reduce((a, b) => a + b.amount, 0))}</b> EGP
          </div>
          <span className="kbar bg-violet-400"></span>
        </div>

        {/* Billing Plan Card */}
        <div
          onClick={() => setTypeFilter('b')}
          className={`kpi panel p-4 ${typeFilter === 'b' ? 'on on-teal' : ''}`}
        >
          <span className="kcheck bg-teal-400">✓</span>
          <div className="flex items-center gap-2 text-teal-300">
            <Layers className="w-4 h-4" />
            <span className="text-[11.5px] font-extrabold text-slate-300">بيلنج بلان (Billing)</span>
          </div>
          <div className="fd text-2.5xl font-extrabold mt-1 text-teal-300">{bList.length}</div>
          <div className="text-[11px] text-slate-400 font-bold mt-1">
            المبلغ: <b className="text-slate-200">{fmtN(bList.reduce((a, b) => a + b.amount, 0))}</b> EGP
          </div>
          <span className="kbar bg-teal-400"></span>
        </div>

        {/* Customer Summary Card */}
        <div
          onClick={() => setTypeFilter('cust')}
          className={`kpi panel p-4 ${typeFilter === 'cust' ? 'on on-amb' : ''}`}
        >
          <span className="kcheck bg-amber-400">✓</span>
          <div className="flex items-center gap-2 text-amber-300">
            <Users className="w-4 h-4" />
            <span className="text-[11.5px] font-extrabold text-slate-300">تجميع العملاء</span>
          </div>
          <div className="fd text-2.5xl font-extrabold mt-1 text-amber-300">{customerSummaries.length}</div>
          <div className="text-[11px] text-slate-400 font-bold mt-1">
            إجمالي: <b className="text-slate-200">{fmtN(shownAmt)}</b> EGP
          </div>
          <span className="kbar bg-amber-400"></span>
        </div>
      </div>

      {/* Group Chips Panel */}
      <div className="panel p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11.5px] font-extrabold text-slate-400 w-28">🏷️ المجموعات:</span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedGroup('all')}
              className={`chip text-[11.5px] font-extrabold px-3 py-1.5 rounded-full border ${
                selectedGroup === 'all'
                  ? 'on border-sky-500/50 bg-[#12324f] text-sky-200'
                  : 'border-[#24345a] bg-[#101b31] text-slate-400 hover:text-slate-200'
              }`}
            >
              الكل
            </button>
            {groups.map(grp => (
              <button
                key={grp}
                onClick={() => setSelectedGroup(grp)}
                className={`chip text-[11.5px] font-extrabold px-3 py-1.5 rounded-full border ${
                  selectedGroup === grp
                    ? 'on border-sky-500/50 bg-[#12324f] text-sky-200'
                    : 'border-[#24345a] bg-[#101b31] text-slate-400 hover:text-slate-200'
                }`}
              >
                {grp}
              </button>
            ))}
          </div>
        </div>

        {/* Search Input & Reset */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#182440]">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute right-3 top-3 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="بحث برقم التسليم، أمر البيع، اسم العميل…"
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
          <h2 className="fd font-bold text-[15px] text-slate-200">
            {typeFilter === 'cust' ? '👥 جدول تجميع العملاء بالقسائم والبيلنج بلان' : 'تفاصيل القسائم والبيلنج بلان'}
          </h2>
          <span className="text-[11.5px] font-extrabold text-slate-400">
            {typeFilter === 'cust' ? `عدد العملاء: ${customerSummaries.length}` : `عدد النتائج: ${finalFiltered.length}`}
          </span>
        </div>

        <div className="twrap">
          {typeFilter === 'cust' ? (
            <table className="dt">
              <thead>
                <tr className="bg-[#0f1a30]">
                  <th>م</th>
                  <th>اسم العميل</th>
                  <th>كود العميل</th>
                  <th className="text-center text-violet-300">عدد القسائم</th>
                  <th className="text-right text-violet-300">إجمالي القسائم (EGP)</th>
                  <th className="text-center text-teal-300">عدد البيلنج</th>
                  <th className="text-right text-teal-300">إجمالي البيلنج (EGP)</th>
                  <th className="text-right text-emerald-300">الإجمالي الكلي (EGP)</th>
                </tr>
              </thead>
              <tbody>
                {customerSummaries.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-14 text-slate-500 font-bold">
                      لا يوجد عملاء مطايقين للفلاتر
                    </td>
                  </tr>
                ) : (
                  customerSummaries.map((c, idx) => (
                    <tr key={idx} className="hover:bg-[#16233f]">
                      <td className="num text-slate-500">{idx + 1}</td>
                      <td className="font-bold text-sky-200">{highlightText(c.name)}</td>
                      <td className="num text-slate-400">{highlightText(c.code)}</td>
                      <td className="num text-center">
                        <span className="bg-violet-500/15 text-violet-300 border border-violet-500/30 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold">
                          {c.vCount}
                        </span>
                      </td>
                      <td className="amt text-violet-300">{fmtN(c.vAmount)}</td>
                      <td className="num text-center">
                        <span className="bg-teal-500/15 text-teal-300 border border-teal-500/30 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold">
                          {c.bCount}
                        </span>
                      </td>
                      <td className="amt text-teal-300">{fmtN(c.bAmount)}</td>
                      <td className="amt text-emerald-300 font-extrabold text-[14px]">{fmtN(c.total)}</td>
                    </tr>
                  ))
                )}
              </tbody>
              {customerSummaries.length > 0 && (
                <tfoot>
                  <tr className="bg-[#0f1a30] border-t-2 border-sky-500/30">
                    <td></td>
                    <td colSpan={2} className="font-extrabold text-slate-200">
                      الإجمالي الكلي ({customerSummaries.length} عميل)
                    </td>
                    <td className="num text-center font-extrabold text-violet-200">
                      {customerSummaries.reduce((acc, c) => acc + c.vCount, 0)}
                    </td>
                    <td className="amt text-violet-200 font-extrabold">
                      {fmtN(customerSummaries.reduce((acc, c) => acc + c.vAmount, 0))}
                    </td>
                    <td className="num text-center font-extrabold text-teal-200">
                      {customerSummaries.reduce((acc, c) => acc + c.bCount, 0)}
                    </td>
                    <td className="amt text-teal-200 font-extrabold">
                      {fmtN(customerSummaries.reduce((acc, c) => acc + c.bAmount, 0))}
                    </td>
                    <td className="amt text-emerald-200 font-extrabold text-[15px]">
                      {fmtN(customerSummaries.reduce((acc, c) => acc + c.total, 0))}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          ) : (
            <table className="dt">
              <thead>
                <tr>
                  <th>م</th>
                  <th>Sales Group</th>
                  <th>Delivery No.</th>
                  <th>التاريخ</th>
                  <th>Sales Order</th>
                  <th>كود العميل</th>
                  <th>اسم العميل</th>
                  <th>القيمة (EGP)</th>
                </tr>
              </thead>
              <tbody>
                {finalFiltered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-14 text-slate-500 font-bold">
                      لا توجد بيانات مطابقة للبحث أو الفلاتر المختارة 🔍
                    </td>
                  </tr>
                ) : (
                  finalFiltered.map((item, idx) => (
                    <tr key={item.id} onClick={() => onSelectItem(item)}>
                      <td className="num text-slate-500">{idx + 1}</td>
                      <td>{item.group}</td>
                      <td className="num font-bold text-violet-200">
                        {highlightText(item.delivery)}
                        {item.type === 'b' && (
                          <span className="text-[10px] font-extrabold rounded px-1.5 py-0.5 bg-teal-500/15 text-teal-300 border border-teal-500/30 mr-1.5">
                            BILL
                          </span>
                        )}
                      </td>
                      <td className="num">{item.date}</td>
                      <td className="num text-slate-300">{highlightText(item.order)}</td>
                      <td className="num text-slate-400">{highlightText(item.custCode)}</td>
                      <td className="font-bold">{highlightText(item.custName)}</td>
                      <td className="amt">{fmtN(item.amount)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-[#1f2c4a] text-[11px] font-bold text-slate-500">
          <span>{syncLabel}</span>
          <span>💡 اضغط على بطاقة "تجميع العملاء" لرؤية تفاصيل كل عميل ومجموع معاملاته</span>
        </div>
      </div>
    </div>
  );
};
