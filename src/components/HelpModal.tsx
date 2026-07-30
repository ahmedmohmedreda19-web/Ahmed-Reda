import React from 'react';
import { X, Keyboard } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel w-full max-w-md p-6 shadow-2xl shadow-black/80 border border-[#24335a] animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-[#1f2c4a] pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-sky-400" />
            <h3 className="fd text-lg font-extrabold text-white">⌨️ اختصارات لوحة المفاتيح</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-[13px] font-bold">
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#0c1526]">
            <span className="text-slate-300">التركيز على البحث السريع</span>
            <kbd className="px-2.5 py-1 rounded bg-[#15223c] border border-[#2c3d63] text-sky-300 text-xs font-mono">
              /
            </kbd>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#0c1526]">
            <span className="text-slate-300">إغلاق النوافذ المنبثقة</span>
            <kbd className="px-2.5 py-1 rounded bg-[#15223c] border border-[#2c3d63] text-sky-300 text-xs font-mono">
              Esc
            </kbd>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#0c1526]">
            <span className="text-slate-300">عرض قائمة الاختصارات</span>
            <kbd className="px-2.5 py-1 rounded bg-[#15223c] border border-[#2c3d63] text-sky-300 text-xs font-mono">
              ?
            </kbd>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#0c1526]">
            <span className="text-slate-300">تأكيد خيارات تسجيل الدخول</span>
            <kbd className="px-2.5 py-1 rounded bg-[#15223c] border border-[#2c3d63] text-sky-300 text-xs font-mono">
              Enter
            </kbd>
          </div>
        </div>
      </div>
    </div>
  );
};
