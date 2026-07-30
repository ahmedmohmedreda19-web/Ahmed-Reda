import React, { useState, useEffect } from 'react';
import { X, PlusCircle, Check } from 'lucide-react';
import { ChequeItem, DeddItem, BayanItem, GuaranteeItem } from '../types';
import { chequeStatusFromRaw, deddStatusFromRaw, guaranteeStatusFromRaw, bayanTypeFromDelivery } from '../data/demoData';
import { mapBayanCode, resolveBayanSalesGroup, BAYAN_CODE_MAP } from '../data/bayanCodeMap';

interface AddRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  allowedTypes?: ('cheques' | 'dedd' | 'bayan' | 'guarantees')[];
  onAddCheque: (item: ChequeItem) => void;
  onAddDedd: (item: DeddItem) => void;
  onAddBayan: (item: BayanItem) => void;
  onAddGuarantee: (item: GuaranteeItem) => void;
}

export const AddRecordModal: React.FC<AddRecordModalProps> = ({
  isOpen,
  onClose,
  allowedTypes,
  onAddCheque,
  onAddDedd,
  onAddBayan,
  onAddGuarantee,
}) => {
  const availableTypes = allowedTypes && allowedTypes.length > 0 ? allowedTypes : ['cheques', 'dedd', 'bayan', 'guarantees'];
  const [recordType, setRecordType] = useState<'cheques' | 'dedd' | 'bayan' | 'guarantees'>(
    (availableTypes[0] as any) || 'cheques'
  );

  useEffect(() => {
    if (availableTypes.length > 0 && !availableTypes.includes(recordType)) {
      setRecordType(availableTypes[0] as any);
    }
  }, [allowedTypes]);

  // Cheque Fields
  const [cqRegNo, setCqRegNo] = useState('');
  const [cqChequeNo, setCqChequeNo] = useState('');
  const [cqBank, setCqBank] = useState('البنك الأهلي المصري');
  const [cqDate, setCqDate] = useState(new Date().toISOString().slice(0, 10));
  const [cqAmount, setCqAmount] = useState('');
  const [cqSupplier, setCqSupplier] = useState('');
  const [cqSupCode, setCqSupCode] = useState('');
  const [cqProject, setCqProject] = useState('كمبوند زايد 2000');
  const [cqStatusRaw, setCqStatusRaw] = useState('تم التسليم');

  // Dedd Fields
  const [ddYear, setDdYear] = useState('2026');
  const [ddSector, setDdSector] = useState('المقاولات');
  const [ddAmount, setDdAmount] = useState('');
  const [ddCustCode, setDdCustCode] = useState('');
  const [ddCustName, setDdCustName] = useState('');
  const [ddCollector, setDdCollector] = useState('');
  const [ddReplyDate, setDdReplyDate] = useState(new Date().toISOString().slice(0, 10));
  const [ddStatusRaw, setDdStatusRaw] = useState('قائمة');

  // Bayan Fields
  const [byGroup, setByGroup] = useState('المجموعة أ');
  const [byDelivery, setByDelivery] = useState('');
  const [byDate, setByDate] = useState(new Date().toISOString().slice(0, 10));
  const [byOrder, setByOrder] = useState('');
  const [byCustCode, setByCustCode] = useState('');
  const [byCustName, setByCustName] = useState('');
  const [byAmount, setByAmount] = useState('');

  // Guarantee Fields
  const [lgNo, setLgNo] = useState('');
  const [lgBank, setLgBank] = useState('البنك الأهلي المصري');
  const [lgType, setLgType] = useState('نهائي');
  const [lgCustName, setLgCustName] = useState('');
  const [lgCustCode, setLgCustCode] = useState('');
  const [lgProject, setLgProject] = useState('');
  const [lgIssueDate, setLgIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [lgExpiryDate, setLgExpiryDate] = useState(new Date(Date.now() + 180 * 864e5).toISOString().slice(0, 10));
  const [lgAmount, setLgAmount] = useState('');
  const [lgStatusRaw, setLgStatusRaw] = useState('ساري');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (recordType === 'cheques') {
      if (!cqChequeNo || !cqAmount || !cqSupplier) return;
      const newItem: ChequeItem = {
        id: `cq-${Date.now()}`,
        regNo: cqRegNo || `Q-${Math.floor(1000 + Math.random() * 9000)}`,
        chequeNo: cqChequeNo,
        bank: cqBank,
        date: cqDate,
        amount: parseFloat(cqAmount) || 0,
        supplier: cqSupplier,
        supCode: cqSupCode || `SUP-${Math.floor(10 + Math.random() * 90)}`,
        project: cqProject,
        statusRaw: cqStatusRaw,
        status: chequeStatusFromRaw(cqStatusRaw),
      };
      onAddCheque(newItem);
    } else if (recordType === 'dedd') {
      if (!ddCustName || !ddAmount) return;
      const newItem: DeddItem = {
        id: `dd-${Date.now()}`,
        year: ddYear,
        sector: ddSector,
        amount: parseFloat(ddAmount) || 0,
        custCode: ddCustCode || `C-${Math.floor(100 + Math.random() * 900)}`,
        custName: ddCustName,
        collector: ddCollector || 'غير محدد',
        replyDate: ddReplyDate,
        statusRaw: ddStatusRaw,
        status: deddStatusFromRaw(ddStatusRaw),
      };
      onAddDedd(newItem);
    } else if (recordType === 'guarantees') {
      if (!lgCustName || !lgAmount) return;
      const newItem: GuaranteeItem = {
        id: `lg-${Date.now()}`,
        guaranteeNo: lgNo || `LG-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
        bank: lgBank,
        type: lgType,
        custName: mapBayanCode(lgCustName),
        custCode: lgCustCode || `C-${Math.floor(100 + Math.random() * 900)}`,
        project: lgProject || 'مشروع عام',
        issueDate: lgIssueDate,
        expiryDate: lgExpiryDate,
        amount: parseFloat(lgAmount) || 0,
        statusRaw: lgStatusRaw,
        status: guaranteeStatusFromRaw(lgStatusRaw),
      };
      onAddGuarantee(newItem);
    } else {
      if (!byCustName || !byAmount) return;
      const dlv = byDelivery || `DL-${Math.floor(5000 + Math.random() * 5000)}`;
      const bType = bayanTypeFromDelivery(dlv);
      const finalCustCode = byCustCode || `C-${Math.floor(100 + Math.random() * 900)}`;
      const finalGroup = resolveBayanSalesGroup(byGroup || 'Showroom', finalCustCode);
      const finalCustName = mapBayanCode(byCustName);
      const newItem: BayanItem = {
        id: `by-${Date.now()}`,
        typeRaw: bType === 'b' ? 'بيلنج بلان' : 'قسائم',
        type: bType,
        group: finalGroup,
        delivery: dlv,
        date: byDate,
        order: byOrder || `SO-${Math.floor(8000 + Math.random() * 1000)}`,
        custCode: finalCustCode,
        custName: finalCustName,
        amount: parseFloat(byAmount) || 0,
      };
      onAddBayan(newItem);
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel w-full max-w-lg p-6 shadow-2xl shadow-black/80 border border-[#24335a] animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#1f2c4a] pb-4 mb-4">
          <h3 className="fd text-lg font-extrabold text-white flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-emerald-400" />
            <span>إضافة سجل جديد للنظام</span>
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Type Selector Tabs */}
        <div className="flex gap-2 mb-5 bg-[#0c1526] p-1 rounded-xl border border-[#1f2c4a]">
          {availableTypes.includes('cheques') && (
            <button
              type="button"
              onClick={() => setRecordType('cheques')}
              className={`flex-1 py-2 text-[12.5px] font-extrabold rounded-lg transition-all ${
                recordType === 'cheques' ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40' : 'text-slate-400'
              }`}
            >
              📋 شيك بنكي
            </button>
          )}

          {availableTypes.includes('dedd') && (
            <button
              type="button"
              onClick={() => setRecordType('dedd')}
              className={`flex-1 py-2 text-[12.5px] font-extrabold rounded-lg transition-all ${
                recordType === 'dedd' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'text-slate-400'
              }`}
            >
              🛡️ شيك ضد
            </button>
          )}

          {availableTypes.includes('bayan') && (
            <button
              type="button"
              onClick={() => setRecordType('bayan')}
              className={`flex-1 py-2 text-[12.5px] font-extrabold rounded-lg transition-all ${
                recordType === 'bayan' ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40' : 'text-slate-400'
              }`}
            >
              🧾 قسيمة / بيلنج
            </button>
          )}

          {availableTypes.includes('guarantees') && (
            <button
              type="button"
              onClick={() => setRecordType('guarantees')}
              className={`flex-1 py-2 text-[12.5px] font-extrabold rounded-lg transition-all ${
                recordType === 'guarantees' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-slate-400'
              }`}
            >
              📜 خطاب ضمان
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {recordType === 'cheques' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">رقم القيد</label>
                  <input
                    type="text"
                    placeholder="Q-2601"
                    value={cqRegNo}
                    onChange={e => setCqRegNo(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">رقم الشيك *</label>
                  <input
                    type="text"
                    required
                    placeholder="0019284"
                    value={cqChequeNo}
                    onChange={e => setCqChequeNo(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">البنك</label>
                  <select
                    value={cqBank}
                    onChange={e => setCqBank(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  >
                    <option value="البنك الأهلي المصري">البنك الأهلي المصري</option>
                    <option value="بنك مصر">بنك مصر</option>
                    <option value="CIB">CIB</option>
                    <option value="بنك QNB الأهلي">بنك QNB الأهلي</option>
                    <option value="بنك القاهرة">بنك القاهرة</option>
                    <option value="كريدي أجريكول">كريدي أجريكول</option>
                    <option value="فيصل الإسلامي">فيصل الإسلامي</option>
                    <option value="بنك الإسكندرية">بنك الإسكندرية</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">المبلغ (EGP) *</label>
                  <input
                    type="number"
                    required
                    placeholder="485000"
                    value={cqAmount}
                    onChange={e => setCqAmount(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">اسم المورد *</label>
                  <input
                    type="text"
                    required
                    placeholder="شركة الرواد للتوريدات"
                    value={cqSupplier}
                    onChange={e => setCqSupplier(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">كود المورد</label>
                  <input
                    type="text"
                    placeholder="SUP-104"
                    value={cqSupCode}
                    onChange={e => setCqSupCode(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">المشروع</label>
                  <input
                    type="text"
                    placeholder="كمبوند زايد 2000"
                    value={cqProject}
                    onChange={e => setCqProject(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">الحالة</label>
                  <select
                    value={cqStatusRaw}
                    onChange={e => setCqStatusRaw(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  >
                    <option value="تم التسليم">تم التسليم</option>
                    <option value="لم يتم التسليم">لم يتم التسليم</option>
                    <option value="قيد المراجعة">قيد المراجعة</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {recordType === 'dedd' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">سنة الشيك</label>
                  <select
                    value={ddYear}
                    onChange={e => setDdYear(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  >
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                    <option value="2024">2024</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">القطاع</label>
                  <select
                    value={ddSector}
                    onChange={e => setDdSector(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  >
                    <option value="المقاولات">المقاولات</option>
                    <option value="الصناعي">الصناعي</option>
                    <option value="التجاري">التجاري</option>
                    <option value="الحكومي">الحكومي</option>
                    <option value="السكني">السكني</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">اسم العميل *</label>
                  <input
                    type="text"
                    required
                    placeholder="شركة الرواد للتطوير العقاري"
                    value={ddCustName}
                    onChange={e => setDdCustName(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">كود العميل</label>
                  <input
                    type="text"
                    placeholder="C-201"
                    value={ddCustCode}
                    onChange={e => setDdCustCode(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">المبلغ (EGP) *</label>
                  <input
                    type="number"
                    required
                    placeholder="320000"
                    value={ddAmount}
                    onChange={e => setDdAmount(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">المحصل</label>
                  <input
                    type="text"
                    placeholder="أحمد سمير"
                    value={ddCollector}
                    onChange={e => setDdCollector(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11.5px] font-bold text-slate-400 block mb-1">الحالة</label>
                <select
                  value={ddStatusRaw}
                  onChange={e => setDdStatusRaw(e.target.value)}
                  className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                >
                  <option value="قائمة">شيك ضد قائم (جاري)</option>
                  <option value="مرتدة">شيك ضد مرتد</option>
                </select>
              </div>
            </>
          )}

          {recordType === 'bayan' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">Sales Group (كود أو اسم المجموعة)</label>
                  <input
                    type="text"
                    list="sales-group-codes"
                    placeholder="مثال: B01, 26, CIT, GA أو Showroom..."
                    value={byGroup}
                    onChange={e => setByGroup(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                  <datalist id="sales-group-codes">
                    {Object.entries(BAYAN_CODE_MAP).map(([code, name]) => (
                      <option key={code} value={code}>{code} — {name}</option>
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">Delivery No. (أو BL- للبيلنج)</label>
                  <input
                    type="text"
                    placeholder="DL-5001 أو BL-2201"
                    value={byDelivery}
                    onChange={e => setByDelivery(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">اسم العميل *</label>
                  <input
                    type="text"
                    required
                    placeholder="المتحدة للصناعات الغذائية"
                    value={byCustName}
                    onChange={e => setByCustName(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">كود العميل</label>
                  <input
                    type="text"
                    placeholder="C-118"
                    value={byCustCode}
                    onChange={e => setByCustCode(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">Sales Order</label>
                  <input
                    type="text"
                    placeholder="SO-8841"
                    value={byOrder}
                    onChange={e => setByOrder(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">القيمة (EGP) *</label>
                  <input
                    type="number"
                    required
                    placeholder="185000"
                    value={byAmount}
                    onChange={e => setByAmount(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {recordType === 'guarantees' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">رقم خطاب الضمان</label>
                  <input
                    type="text"
                    placeholder="LG-2026-001"
                    value={lgNo}
                    onChange={e => setLgNo(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">البنك المصدر</label>
                  <select
                    value={lgBank}
                    onChange={e => setLgBank(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  >
                    <option value="البنك الأهلي المصري">البنك الأهلي المصري</option>
                    <option value="بنك مصر">بنك مصر</option>
                    <option value="CIB">CIB</option>
                    <option value="بنك QNB الأهلي">بنك QNB الأهلي</option>
                    <option value="بنك القاهرة">بنك القاهرة</option>
                    <option value="كريدي أجريكول">كريدي أجريكول</option>
                    <option value="بنك الإسكندرية">بنك الإسكندرية</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">نوع الخطاب</label>
                  <select
                    value={lgType}
                    onChange={e => setLgType(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  >
                    <option value="نهائي">نهائي</option>
                    <option value="ابتدائي">ابتدائي</option>
                    <option value="دفعة مقدمة">دفعة مقدمة</option>
                    <option value="صيانة ومواصفات">صيانة ومواصفات</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">القيمة (EGP) *</label>
                  <input
                    type="number"
                    required
                    placeholder="500000"
                    value={lgAmount}
                    onChange={e => setLgAmount(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">اسم العميل / المستفيد *</label>
                  <input
                    type="text"
                    required
                    placeholder="شركة الرواد للتطوير العقاري"
                    value={lgCustName}
                    onChange={e => setLgCustName(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">كود العميل</label>
                  <input
                    type="text"
                    placeholder="C-201"
                    value={lgCustCode}
                    onChange={e => setLgCustCode(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">المشروع / الجهة</label>
                  <input
                    type="text"
                    placeholder="مشروع كمبوند زايد 2000"
                    value={lgProject}
                    onChange={e => setLgProject(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">الحالة</label>
                  <select
                    value={lgStatusRaw}
                    onChange={e => setLgStatusRaw(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  >
                    <option value="ساري">ساري المفعول</option>
                    <option value="منتهي">منتهي</option>
                    <option value="مسترد">مسترد / مفرج عنه</option>
                    <option value="قيد التجديد">قيد التجديد / معلق</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">تاريخ الإصدار</label>
                  <input
                    type="date"
                    value={lgIssueDate}
                    onChange={e => setLgIssueDate(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11.5px] font-bold text-slate-400 block mb-1">تاريخ الانتهاء</label>
                  <input
                    type="date"
                    value={lgExpiryDate}
                    onChange={e => setLgExpiryDate(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-lg p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          <div className="pt-4 border-t border-[#1f2c4a] flex gap-2">
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl text-[13.5px] font-extrabold bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white shadow-md flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>حفظ السجل الجديد</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl text-[13px] font-extrabold bg-[#15223c] border border-[#2a3a60] text-slate-300 hover:text-white"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
