import React from 'react';
import { X } from 'lucide-react';
import { ChequeItem, DeddItem, BayanItem, GuaranteeItem } from '../types';

interface DetailModalProps {
  item: ChequeItem | DeddItem | BayanItem | GuaranteeItem | null;
  type: 'cheques' | 'dedd' | 'bayan' | 'guarantees' | null;
  onClose: () => void;
}

const fmtN = (n: number) => Math.round(+n || 0).toLocaleString('en-US');

export const DetailModal: React.FC<DetailModalProps> = ({ item, type, onClose }) => {
  if (!item || !type) return null;

  const renderContent = () => {
    if (type === 'cheques') {
      const cq = item as ChequeItem;
      return (
        <dl className="grid grid-cols-[120px_1fr] gap-y-3 gap-x-4 text-[13px] font-bold">
          <dt className="text-slate-400">رقم القيد:</dt>
          <dd className="text-slate-200">{cq.regNo}</dd>

          <dt className="text-slate-400">رقم الشيك:</dt>
          <dd className="text-sky-300 font-extrabold text-[15px]">{cq.chequeNo}</dd>

          <dt className="text-slate-400">البنك المصرفي:</dt>
          <dd className="text-slate-200">{cq.bank}</dd>

          <dt className="text-slate-400">التاريخ:</dt>
          <dd className="text-slate-300">{cq.date}</dd>

          <dt className="text-slate-400">المبلغ الماليز:</dt>
          <dd className="text-emerald-300 font-extrabold text-[17px]">{fmtN(cq.amount)} EGP</dd>

          <dt className="text-slate-400">اسم المورد:</dt>
          <dd className="text-slate-200 font-extrabold">{cq.supplier}</dd>

          <dt className="text-slate-400">كود المورد:</dt>
          <dd className="text-slate-400 font-mono">{cq.supCode}</dd>

          <dt className="text-slate-400">المشروع:</dt>
          <dd className="text-slate-200">{cq.project}</dd>

          <dt className="text-slate-400">الحالة بالنظام:</dt>
          <dd>
            <span className="px-3 py-1 rounded-full text-[11.5px] font-extrabold bg-sky-500/20 text-sky-300 border border-sky-500/30">
              {cq.statusRaw}
            </span>
          </dd>
        </dl>
      );
    }

    if (type === 'dedd') {
      const dd = item as DeddItem;
      return (
        <dl className="grid grid-cols-[120px_1fr] gap-y-3 gap-x-4 text-[13px] font-bold">
          <dt className="text-slate-400">سنة الشيك:</dt>
          <dd className="text-sky-300 font-extrabold">{dd.year}</dd>

          <dt className="text-slate-400">القطاع:</dt>
          <dd className="text-slate-200">{dd.sector}</dd>

          <dt className="text-slate-400">المبلغ الماليز:</dt>
          <dd className="text-emerald-300 font-extrabold text-[17px]">{fmtN(dd.amount)} EGP</dd>

          <dt className="text-slate-400">اسم العميل:</dt>
          <dd className="text-slate-200 font-extrabold">{dd.custName}</dd>

          <dt className="text-slate-400">كود العميل:</dt>
          <dd className="text-slate-400 font-mono">{dd.custCode}</dd>

          <dt className="text-slate-400">اسم المحصل:</dt>
          <dd className="text-slate-300">{dd.collector}</dd>

          <dt className="text-slate-400">تاريخ الرد:</dt>
          <dd className="text-slate-300">{dd.replyDate}</dd>

          <dt className="text-slate-400">حالة الشيك الضد:</dt>
          <dd>
            <span
              className={`px-3 py-1 rounded-full text-[11.5px] font-extrabold border ${
                dd.status === 'qa'
                  ? 'bg-sky-500/20 text-sky-300 border-sky-500/30'
                  : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
              }`}
            >
              {dd.statusRaw}
            </span>
          </dd>
        </dl>
      );
    }

    if (type === 'bayan') {
      const by = item as BayanItem;
      return (
        <dl className="grid grid-cols-[120px_1fr] gap-y-3 gap-x-4 text-[13px] font-bold">
          <dt className="text-slate-400">النوع:</dt>
          <dd className="text-violet-300 font-extrabold">{by.type === 'b' ? 'بيلنج بلان (Billing Plan)' : 'قسيمة تسليم (Voucher)'}</dd>

          <dt className="text-slate-400">Sales Group:</dt>
          <dd className="text-slate-200">{by.group}</dd>

          <dt className="text-slate-400">Delivery No.:</dt>
          <dd className="text-sky-300 font-extrabold">{by.delivery}</dd>

          <dt className="text-slate-400">Creation Date:</dt>
          <dd className="text-slate-300">{by.date}</dd>

          <dt className="text-slate-400">Sales Order:</dt>
          <dd className="text-slate-300 font-mono">{by.order}</dd>

          <dt className="text-slate-400">اسم العميل:</dt>
          <dd className="text-slate-200 font-extrabold">{by.custName}</dd>

          <dt className="text-slate-400">كود العميل:</dt>
          <dd className="text-slate-400 font-mono">{by.custCode}</dd>

          <dt className="text-slate-400">القيمة الماليّة:</dt>
          <dd className="text-emerald-300 font-extrabold text-[17px]">{fmtN(by.amount)} EGP</dd>
        </dl>
      );
    }

    if (type === 'guarantees') {
      const lg = item as GuaranteeItem;
      let badgeCls = 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      if (lg.status === 'active') badgeCls = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      else if (lg.status === 'expired') badgeCls = 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      else if (lg.status === 'released') badgeCls = 'bg-slate-500/20 text-slate-300 border-slate-500/30';
      else if (lg.status === 'pending') badgeCls = 'bg-amber-500/20 text-amber-300 border-amber-500/30';

      const code = lg.custCode || '';
      const name = lg.custName || '';
      const proj = lg.project || '';
      let sector = 'عام / تجاري';
      if (code.startsWith('400') || name.includes('شقيقة') || name.includes('الشقيقة')) sector = 'شركات شقيقة';
      else if (code.startsWith('300') || name.includes('موظف')) sector = 'قطاع الموظفين';
      else if (name.includes('هيئة') || name.includes('دار مصر') || proj.includes('مناقصة') || proj.includes('عاصمة')) sector = 'الهيئات والمشروعات الكبرى';

      return (
        <dl className="grid grid-cols-[130px_1fr] gap-y-3 gap-x-4 text-[13px] font-bold">
          <dt className="text-slate-400">رقم الخطاب:</dt>
          <dd className="text-amber-300 font-extrabold text-[16px] font-mono">{lg.guaranteeNo}</dd>

          <dt className="text-slate-400">البنك المصدر:</dt>
          <dd className="text-slate-100 font-extrabold">{lg.bank}</dd>

          <dt className="text-slate-400">نوع الخطاب:</dt>
          <dd className="text-sky-300 font-extrabold">{lg.type}</dd>

          <dt className="text-slate-400">العميل / المستفيد:</dt>
          <dd className="text-slate-100 font-extrabold">{lg.custName}</dd>

          <dt className="text-slate-400">كود العميل:</dt>
          <dd className="text-slate-400 font-mono">{lg.custCode || 'غير محدد'}</dd>

          <dt className="text-slate-400">القطاع:</dt>
          <dd className="text-amber-200/90 font-bold">{sector}</dd>

          <dt className="text-slate-400">المشروع / العملية:</dt>
          <dd className="text-slate-200">{lg.project || 'عام'}</dd>

          <dt className="text-slate-400">تاريخ الإصدار:</dt>
          <dd className="text-slate-300 font-mono">{lg.issueDate}</dd>

          <dt className="text-slate-400">تاريخ الانتهاء:</dt>
          <dd className="text-amber-300 font-mono">{lg.expiryDate}</dd>

          <dt className="text-slate-400">القيمة الماليّة:</dt>
          <dd className="text-emerald-300 font-black text-[18px]">{fmtN(lg.amount)} EGP</dd>

          <dt className="text-slate-400">حالة الخطاب:</dt>
          <dd>
            <span className={`px-3 py-1 rounded-full text-[11.5px] font-extrabold border ${badgeCls}`}>
              {lg.statusRaw}
            </span>
          </dd>
        </dl>
      );
    }

    return null;
  };

  const getTitle = () => {
    if (type === 'cheques') return '📋 تفاصيل الشيك البنكي';
    if (type === 'dedd') return '🛡️ تفاصيل شيك الضد';
    if (type === 'guarantees') return '📜 تفاصيل خطاب الضمان المصرفي';
    return '🧾 تفاصيل القسيمة / البيلنج بلان';
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel w-full max-w-md p-6 shadow-2xl shadow-black/80 border border-[#24335a] animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-[#1f2c4a] pb-4 mb-4">
          <h3 className="fd text-lg font-extrabold text-white">{getTitle()}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-2">{renderContent()}</div>

        <div className="mt-6 pt-4 border-t border-[#1f2c4a] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-[13px] font-extrabold bg-[#15223c] border border-[#2a3a60] text-slate-200 hover:text-white hover:border-sky-500"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
