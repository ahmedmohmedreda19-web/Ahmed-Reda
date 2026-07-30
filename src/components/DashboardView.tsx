import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { DollarSign, ShieldAlert, Receipt, Users, ArrowUpRight, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { ActiveTab, ChequeItem, DeddItem, BayanItem, GuaranteeItem } from '../types';
import { FileCheck } from 'lucide-react';

interface DashboardViewProps {
  cheques: ChequeItem[];
  dedd: DeddItem[];
  bayan: BayanItem[];
  guarantees?: GuaranteeItem[];
  onSelectItem: (item: any, type: 'cheques' | 'dedd' | 'bayan' | 'guarantees') => void;
  onTabChange?: (tab: ActiveTab) => void;
}

const fmtN = (n: number) => Math.round(+n || 0).toLocaleString('en-US');

export const DashboardView: React.FC<DashboardViewProps> = ({ cheques, dedd, bayan, guarantees = [], onSelectItem, onTabChange }) => {
  // Calculations
  const cqTotalAmt = cheques.reduce((acc, c) => acc + c.amount, 0);
  const ddTotalAmt = dedd.reduce((acc, d) => acc + d.amount, 0);
  const byTotalAmt = bayan.reduce((acc, b) => acc + b.amount, 0);

  const supSet = new Set(cheques.map(c => c.supplier).filter(Boolean));
  const custSet = new Set([...dedd.map(d => d.custName), ...bayan.map(b => b.custName)].filter(Boolean));
  const uniqueEntitiesCount = supSet.size + custSet.size;

  // Chart 1 Data: Cheques by status
  const cqOkAmt = cheques.filter(c => c.status === 'ok').reduce((a, b) => a + b.amount, 0);
  const cqNoAmt = cheques.filter(c => c.status === 'no').reduce((a, b) => a + b.amount, 0);
  const cqRvAmt = cheques.filter(c => c.status === 'rv').reduce((a, b) => a + b.amount, 0);

  const chequesStatusData = [
    { name: 'تم التسليم', value: cqOkAmt, color: '#34d399' },
    { name: 'لم يتم التسليم', value: cqNoAmt, color: '#fb7185' },
    { name: 'قيد المراجعة', value: cqRvAmt, color: '#fbbf24' },
  ].filter(d => d.value > 0);

  // Chart 2 Data: Dedd by Sector
  const sectorMap: Record<string, number> = {};
  dedd.forEach(d => {
    const s = d.sector || 'عام';
    sectorMap[s] = (sectorMap[s] || 0) + d.amount;
  });
  const deddSectorData = Object.keys(sectorMap).map(sector => ({
    sector,
    amount: sectorMap[sector],
  })).sort((a, b) => b.amount - a.amount);

  // Chart 3 Data: Bayan Type
  const vAmt = bayan.filter(b => b.type === 'v').reduce((a, b) => a + b.amount, 0);
  const bAmt = bayan.filter(b => b.type === 'b').reduce((a, b) => a + b.amount, 0);

  const bayanTypeData = [
    { name: 'القسائم (Vouchers)', value: vAmt, color: '#a78bfa' },
    { name: 'بيلنج بلان (Billing)', value: bAmt, color: '#2dd4bf' },
  ];

  const lgTotalAmt = guarantees.reduce((acc, g) => acc + g.amount, 0);

  const customerMap: Record<string, { code: string; name: string; count: number; total: number; vAmount: number; bAmount: number }> = {};
  bayan.forEach(b => {
    const key = `${b.custCode || 'unknown'}__${b.custName}`;
    if (!customerMap[key]) {
      customerMap[key] = { code: b.custCode || '-', name: b.custName || 'عميل غير معروف', count: 0, total: 0, vAmount: 0, bAmount: 0 };
    }
    customerMap[key].count += 1;
    customerMap[key].total += b.amount;
    if (b.type === 'v') customerMap[key].vAmount += b.amount;
    else customerMap[key].bAmount += b.amount;
  });

  const topCustomers = Object.values(customerMap)
    .sort((a, b) => b.total - a.total)
    .slice(0, 20);

  return (
    <div className="space-y-6">
      {/* Top KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {/* Card 1 */}
        <div
          onClick={() => onTabChange?.('cheques')}
          className="panel p-5 relative overflow-hidden hover:border-sky-500/60 transition-all shadow-xl group cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] font-extrabold text-slate-400">إجمالي الشيكات</span>
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="fd text-2xl font-extrabold text-sky-300 leading-tight">
            {fmtN(cqTotalAmt)} <span className="text-xs text-slate-500">EGP</span>
          </div>
          <div className="text-[11.5px] text-slate-400 font-bold mt-2 flex justify-between items-center">
            <span>عدد السجلات: <span className="text-slate-200 font-extrabold">{cheques.length}</span> شيك</span>
            <span className="text-[10px] text-sky-400 font-extrabold group-hover:underline">فتح ➔</span>
          </div>
        </div>

        {/* Card 2 */}
        <div
          onClick={() => onTabChange?.('dedd')}
          className="panel p-5 relative overflow-hidden hover:border-rose-500/60 transition-all shadow-xl group cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] font-extrabold text-slate-400">إجمالي شيكات الضد</span>
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-400 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <div className="fd text-2xl font-extrabold text-rose-300 leading-tight">
            {fmtN(ddTotalAmt)} <span className="text-xs text-slate-500">EGP</span>
          </div>
          <div className="text-[11.5px] text-slate-400 font-bold mt-2 flex justify-between items-center">
            <span>عدد السجلات: <span className="text-slate-200 font-extrabold">{dedd.length}</span> شيك ضد</span>
            <span className="text-[10px] text-rose-400 font-extrabold group-hover:underline">فتح ➔</span>
          </div>
        </div>

        {/* Card 3 */}
        <div
          onClick={() => onTabChange?.('bayan')}
          className="panel p-5 relative overflow-hidden hover:border-violet-500/60 transition-all shadow-xl group cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] font-extrabold text-slate-400">القسائم & البيلنج بلان</span>
            <div className="w-10 h-10 rounded-xl bg-violet-500/15 text-violet-400 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <div className="fd text-2xl font-extrabold text-violet-300 leading-tight">
            {fmtN(byTotalAmt)} <span className="text-xs text-slate-500">EGP</span>
          </div>
          <div className="text-[11.5px] text-slate-400 font-bold mt-2 flex justify-between items-center">
            <span>عدد السجلات: <span className="text-slate-200 font-extrabold">{bayan.length}</span> سجل</span>
            <span className="text-[10px] text-violet-400 font-extrabold group-hover:underline">فتح ➔</span>
          </div>
        </div>

        {/* Card 4: Guarantees */}
        <div
          onClick={() => onTabChange?.('guarantees')}
          className="panel p-5 relative overflow-hidden hover:border-amber-500/60 transition-all shadow-xl group cursor-pointer ring-1 ring-amber-500/20"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] font-extrabold text-amber-300">📜 خطابات الضمان المصرفية</span>
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
              <FileCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="fd text-2xl font-extrabold text-amber-300 leading-tight">
            {fmtN(lgTotalAmt)} <span className="text-xs text-slate-500">EGP</span>
          </div>
          <div className="text-[11.5px] text-slate-400 font-bold mt-2 flex justify-between items-center">
            <span>عدد السجلات: <span className="text-slate-200 font-extrabold">{guarantees.length}</span> خطاب</span>
            <span className="text-[10px] text-amber-400 font-extrabold group-hover:underline">عرض التفاصيل ➔</span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="panel p-5 relative overflow-hidden hover:border-emerald-500/40 transition-all shadow-xl group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] font-extrabold text-slate-400">العملاء والموردين</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="fd text-2xl font-extrabold text-emerald-300 leading-tight">
            {uniqueEntitiesCount} <span className="text-xs text-slate-500">جهة</span>
          </div>
          <div className="text-[11.5px] text-slate-400 font-bold mt-2">
            موردين فريدين: <span className="text-slate-200 font-extrabold">{supSet.size}</span> · عملاء: <span className="text-slate-200 font-extrabold">{custSet.size}</span>
          </div>
        </div>
      </div>

      {/* 3 Interactive Recharts Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Chart 1: Cheques by status */}
        <div className="panel p-5 space-y-3">
          <h3 className="fd font-bold text-[15px] text-slate-200 flex items-center justify-between">
            <span>📋 الشيكات حسب الحالة</span>
            <span className="text-[11px] font-extrabold text-sky-400">بالقيم المالية</span>
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chequesStatusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={45}
                  paddingAngle={4}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {chequesStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number) => [`${fmtN(val)} EGP`, 'المبلغ']}
                  contentStyle={{ backgroundColor: '#0f1a30', borderColor: '#1f2c4a', color: '#e6edf8', borderRadius: '10px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Dedd Cheques by Sector */}
        <div className="panel p-5 space-y-3">
          <h3 className="fd font-bold text-[15px] text-slate-200 flex items-center justify-between">
            <span>🛡️ شيكات الضد حسب القطاع</span>
            <span className="text-[11px] font-extrabold text-rose-400">توزيع القطاعات</span>
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deddSectorData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <XAxis dataKey="sector" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tickFormatter={v => `${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(val: number) => [`${fmtN(val)} EGP`, 'المبلغ']}
                  contentStyle={{ backgroundColor: '#0f1a30', borderColor: '#1f2c4a', color: '#e6edf8', borderRadius: '10px' }}
                />
                <Bar dataKey="amount" fill="#fb7185" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Bayan Type Distribution */}
        <div className="panel p-5 space-y-3">
          <h3 className="fd font-bold text-[15px] text-slate-200 flex items-center justify-between">
            <span>🎟️ القسائم مقابل البيلنج بلان</span>
            <span className="text-[11px] font-extrabold text-violet-400">التنفيذ المالي</span>
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={bayanTypeData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  innerRadius={50}
                  paddingAngle={5}
                >
                  {bayanTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number) => [`${fmtN(val)} EGP`, 'المبلغ']}
                  contentStyle={{ backgroundColor: '#0f1a30', borderColor: '#1f2c4a', color: '#e6edf8', borderRadius: '10px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top customers from Bayan data */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 panel p-5 overflow-x-auto">
          <h3 className="fd font-bold text-[16px] text-slate-200 mb-4 flex items-center justify-between">
            <span>🏆 أكبر 20 عميل</span>
            <span className="text-[11px] font-bold text-slate-400">مجموع مبالغهم في بيانات البيان</span>
          </h3>

          <div className="min-w-[720px]">
            <table className="w-full border-separate border-spacing-0 text-sm text-slate-200">
              <thead>
                <tr className="bg-slate-900/80 text-[12px] uppercase tracking-[0.12em] text-slate-400">
                  <th className="p-3 text-left">#</th>
                  <th className="p-3 text-left">اسم العميل</th>
                  <th className="p-3 text-left">الكود</th>
                  <th className="p-3 text-left">عدد السجلات</th>
                  <th className="p-3 text-left">قسائم</th>
                  <th className="p-3 text-left">بيلنج بلان</th>
                  <th className="p-3 text-left">الإجمالي</th>
                </tr>
              </thead>
              <tbody>
                {topCustomers.map((cust, index) => (
                  <tr key={`${cust.code}-${index}`} className="border-t border-slate-800 hover:bg-slate-900/80 transition-colors">
                    <td className="p-3 font-semibold text-slate-300">{index + 1}</td>
                    <td className="p-3 font-semibold text-slate-100">{cust.name}</td>
                    <td className="p-3 text-slate-400">{cust.code}</td>
                    <td className="p-3 text-slate-300">{cust.count}</td>
                    <td className="p-3 text-sky-300">{fmtN(cust.vAmount)}</td>
                    <td className="p-3 text-violet-300">{fmtN(cust.bAmount)}</td>
                    <td className="p-3 font-extrabold text-emerald-300">{fmtN(cust.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick status counters summary */}
        <div className="panel p-5 space-y-4">
          <h3 className="fd font-bold text-[16px] text-slate-200">📌 ملخص المتابعة السريعة</h3>
          
          <div className="space-y-3 text-[13px] font-bold">
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
              <span className="text-emerald-300">✅ شيكات تم تسليمها:</span>
              <span className="fd font-extrabold text-emerald-300 text-[15px]">{cheques.filter(c => c.status === 'ok').length} شيك</span>
            </div>

            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
              <span className="text-amber-300">⏳ شيكات قيد المراجعة:</span>
              <span className="fd font-extrabold text-amber-300 text-[15px]">{cheques.filter(c => c.status === 'rv').length} شيك</span>
            </div>

            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between">
              <span className="text-rose-300">❌ شيكات لم تُسلّم:</span>
              <span className="fd font-extrabold text-rose-300 text-[15px]">{cheques.filter(c => c.status === 'no').length} شيك</span>
            </div>

            <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-between">
              <span className="text-sky-300">📌 شيكات ضد قائمة:</span>
              <span className="fd font-extrabold text-sky-300 text-[15px]">{dedd.filter(d => d.status === 'qa').length} شيك ضد</span>
            </div>

            <div className="p-3 rounded-xl bg-rose-900/30 border border-rose-700/50 flex items-center justify-between">
              <span className="text-rose-300">↩️ شيكات ضد مرتدة:</span>
              <span className="fd font-extrabold text-rose-300 text-[15px]">{dedd.filter(d => d.status === 'ma').length} شيك ضد</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
