import React, { useState } from 'react';
import { X, Settings, Save, RotateCcw, FileSpreadsheet } from 'lucide-react';
import { SettingsState } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  settings: SettingsState;
  onSave: (newSettings: SettingsState) => void;
  onReset: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onSave,
  onReset,
  onClose,
}) => {
  const [stCqUrl, setStCqUrl] = useState(settings.cheques.url || '');
  const [stCqSh1, setStCqSh1] = useState(settings.cheques.sheet || '');
  const [stCqSh2, setStCqSh2] = useState(settings.cheques.sheet2 || '');
  const [stCqWrite, setStCqWrite] = useState(settings.cheques.writeUrl || '');

  const [stDdUrl, setStDdUrl] = useState(settings.dedd.url || '');
  const [stDdSh1, setStDdSh1] = useState(settings.dedd.sheet || '');
  const [stDdSh2, setStDdSh2] = useState(settings.dedd.sheet2 || '');
  const [stDdWrite, setStDdWrite] = useState(settings.dedd.writeUrl || '');

  const [stByUrl, setStByUrl] = useState(settings.bayan.url || '');
  const [stBySh1, setStBySh1] = useState(settings.bayan.sheet || '');
  const [stBySh2, setStBySh2] = useState(settings.bayan.sheet2 || '');
  const [stByWrite, setStByWrite] = useState(settings.bayan.writeUrl || '');

  const [stLgUrl, setStLgUrl] = useState(settings.guarantees?.url || '');
  const [stLgSh1, setStLgSh1] = useState(settings.guarantees?.sheet || '');
  const [stLgSh2, setStLgSh2] = useState(settings.guarantees?.sheet2 || '');
  const [stLgWrite, setStLgWrite] = useState(settings.guarantees?.writeUrl || '');

  if (!isOpen) return null;

  const handleSave = () => {
    onSave({
      cheques: { url: stCqUrl.trim(), sheet: stCqSh1.trim(), sheet2: stCqSh2.trim(), writeUrl: stCqWrite.trim() },
      dedd: { url: stDdUrl.trim(), sheet: stDdSh1.trim(), sheet2: stDdSh2.trim(), writeUrl: stDdWrite.trim() },
      bayan: { url: stByUrl.trim(), sheet: stBySh1.trim(), sheet2: stBySh2.trim(), writeUrl: stByWrite.trim() },
      guarantees: { url: stLgUrl.trim(), sheet: stLgSh1.trim(), sheet2: stLgSh2.trim(), writeUrl: stLgWrite.trim() },
    });
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel w-full max-w-2xl p-6 shadow-2xl shadow-black/80 border border-[#24335a] animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#1f2c4a] pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-sky-400" />
            <h3 className="fd text-xl font-extrabold text-white">⚙️ مصدر البيانات — Google Sheets</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[12.5px] text-slate-400 font-bold leading-6 mb-5">
          الصق رابط كل شيت (يعمل مع رابط المشاركة <span dir="ltr" className="text-sky-300 font-mono">docs.google.com/spreadsheets/d/…</span> بشرط النشر أو إتاحة الوصول لمن يملك الرابط).
          اترك الحقل فارغًا لاستخدام البيانات التجريبية لذلك القسم.
        </p>

        <div className="space-y-5">
          {/* Section 1: Cheques */}
          <div className="p-4 rounded-xl bg-[#0c1526] border border-[#1f2c4a]">
            <p className="fd font-bold text-sky-300 text-[14px] mb-2.5 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4" />
              <span>📋 شيت الشيكات البنكية</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px_140px_1fr] gap-2">
              <input
                type="text"
                placeholder="رابط الشيت..."
                dir="ltr"
                value={stCqUrl}
                onChange={e => setStCqUrl(e.target.value)}
                className="bg-[#0e1729] border border-[#1f2c4a] rounded-lg py-2.5 px-3 text-[12.5px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="اسم التبويب 1"
                value={stCqSh1}
                onChange={e => setStCqSh1(e.target.value)}
                className="bg-[#0e1729] border border-[#1f2c4a] rounded-lg py-2.5 px-3 text-[12.5px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="تبويب 2 (دمج)"
                value={stCqSh2}
                onChange={e => setStCqSh2(e.target.value)}
                className="bg-[#0e1729] border border-[#1f2c4a] rounded-lg py-2.5 px-3 text-[12.5px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Write endpoint (Apps Script webhook)"
                dir="ltr"
                value={stCqWrite}
                onChange={e => setStCqWrite(e.target.value)}
                className="bg-[#0e1729] border border-[#1f2c4a] rounded-lg py-2.5 px-3 text-[12.5px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Section 2: Dedd */}
          <div className="p-4 rounded-xl bg-[#0c1526] border border-[#1f2c4a]">
            <p className="fd font-bold text-rose-300 text-[14px] mb-2.5 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4" />
              <span>🛡️ شيت شيكات الضد</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px_140px_1fr] gap-2">
              <input
                type="text"
                placeholder="رابط الشيت..."
                dir="ltr"
                value={stDdUrl}
                onChange={e => setStDdUrl(e.target.value)}
                className="bg-[#0e1729] border border-[#1f2c4a] rounded-lg py-2.5 px-3 text-[12.5px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="اسم التبويب 1"
                value={stDdSh1}
                onChange={e => setStDdSh1(e.target.value)}
                className="bg-[#0e1729] border border-[#1f2c4a] rounded-lg py-2.5 px-3 text-[12.5px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="تبويب 2 (دمج)"
                value={stDdSh2}
                onChange={e => setStDdSh2(e.target.value)}
                className="bg-[#0e1729] border border-[#1f2c4a] rounded-lg py-2.5 px-3 text-[12.5px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Write endpoint (Apps Script webhook)"
                dir="ltr"
                value={stDdWrite}
                onChange={e => setStDdWrite(e.target.value)}
                className="bg-[#0e1729] border border-[#1f2c4a] rounded-lg py-2.5 px-3 text-[12.5px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Section 3: Bayan */}
          <div className="p-4 rounded-xl bg-[#0c1526] border border-[#1f2c4a]">
            <p className="fd font-bold text-violet-300 text-[14px] mb-2.5 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4" />
              <span>🧾 شيت القسائم والبيلنج بلان</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px_140px_1fr] gap-2">
              <input
                type="text"
                placeholder="رابط الشيت..."
                dir="ltr"
                value={stByUrl}
                onChange={e => setStByUrl(e.target.value)}
                className="bg-[#0e1729] border border-[#1f2c4a] rounded-lg py-2.5 px-3 text-[12.5px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="اسم التبويب 1"
                value={stBySh1}
                onChange={e => setStBySh1(e.target.value)}
                className="bg-[#0e1729] border border-[#1f2c4a] rounded-lg py-2.5 px-3 text-[12.5px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="تبويب 2 (دمج)"
                value={stBySh2}
                onChange={e => setStBySh2(e.target.value)}
                className="bg-[#0e1729] border border-[#1f2c4a] rounded-lg py-2.5 px-3 text-[12.5px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Write endpoint (Apps Script webhook)"
                dir="ltr"
                value={stByWrite}
                onChange={e => setStByWrite(e.target.value)}
                className="bg-[#0e1729] border border-[#1f2c4a] rounded-lg py-2.5 px-3 text-[12.5px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Section 4: Guarantees */}
          <div className="p-4 rounded-xl bg-[#0c1526] border border-[#1f2c4a]">
            <p className="fd font-bold text-amber-300 text-[14px] mb-2.5 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4" />
              <span>📜 شيت خطابات ضمان (Letters of Guarantee)</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px_140px_1fr] gap-2">
              <input
                type="text"
                placeholder="رابط الشيت (مثال: docs.google.com/spreadsheets/d/...)"
                dir="ltr"
                value={stLgUrl}
                onChange={e => setStLgUrl(e.target.value)}
                className="bg-[#0e1729] border border-[#1f2c4a] rounded-lg py-2.5 px-3 text-[12.5px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="اسم التبويب 1"
                value={stLgSh1}
                onChange={e => setStLgSh1(e.target.value)}
                className="bg-[#0e1729] border border-[#1f2c4a] rounded-lg py-2.5 px-3 text-[12.5px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="تبويب 2 (دمج)"
                value={stLgSh2}
                onChange={e => setStLgSh2(e.target.value)}
                className="bg-[#0e1729] border border-[#1f2c4a] rounded-lg py-2.5 px-3 text-[12.5px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Write endpoint (Apps Script webhook)"
                dir="ltr"
                value={stLgWrite}
                onChange={e => setStLgWrite(e.target.value)}
                className="bg-[#0e1729] border border-[#1f2c4a] rounded-lg py-2.5 px-3 text-[12.5px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-6">
          <button
            onClick={handleSave}
            className="flex-1 py-3 rounded-xl font-extrabold text-[13.5px] bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 text-white shadow-lg flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>حفظ ومزامنة الآن</span>
          </button>

          <button
            onClick={onReset}
            className="px-5 py-3 rounded-xl font-extrabold text-[13px] bg-rose-950/40 border border-rose-800/40 text-rose-300 hover:bg-rose-900/60 flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>العودة للبيانات التجريبية</span>
          </button>
        </div>
      </div>
    </div>
  );
};
