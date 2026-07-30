import React, { useState } from 'react';
import { X, Lock, Save, Key, Send, ShieldCheck } from 'lucide-react';
import { SecuritySettings } from '../types';

interface SecurityModalProps {
  isOpen: boolean;
  secSettings: SecuritySettings;
  onSave: (newSec: SecuritySettings) => void;
  onClose: () => void;
}

async function sha256(text: string): Promise<string> {
  const enc = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export const SecurityModal: React.FC<SecurityModalProps> = ({
  isOpen,
  secSettings,
  onSave,
  onClose,
}) => {
  const [newPass, setNewPass] = useState('');
  const [tgToken, setTgToken] = useState(secSettings.tgToken || '');
  const [tgChat, setTgChat] = useState(secSettings.tgChat || '');
  const [approvalMode, setApprovalMode] = useState(!!secSettings.approvalMode);
  const [adminUsername, setAdminUsername] = useState(secSettings.adminUsername || 'admin');

  if (!isOpen) return null;

  const handleSave = async () => {
    const newSec: SecuritySettings = {
      ...secSettings,
      tgToken: tgToken.trim(),
      tgChat: tgChat.trim(),
      approvalMode,
      adminUsername: adminUsername.trim() || 'admin',
    };

    if (newPass.trim()) {
      newSec.passHash = await sha256(newPass.trim());
    }

    onSave(newSec);
    setNewPass('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel w-full max-w-lg p-6 shadow-2xl shadow-black/80 border border-[#24335a] animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-[#1f2c4a] pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-sky-400" />
            <h3 className="fd text-lg font-extrabold text-white">🔐 إعدادات الحماية والأمان</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-[13px]">
          {/* Change Password */}
          <div>
            <label className="font-extrabold text-slate-300 mb-1 flex items-center gap-1.5">
              <Key className="w-4 h-4 text-amber-400" />
              <span>تغيير كلمة المرور الرئيسية:</span>
            </label>
            <p className="text-[11px] text-slate-400 mb-2">
              كلمة المرور الافتراضية: <span className="text-amber-300 font-mono">password</span> — يُنصح بتغييرها فوراً
            </p>
            <input
              type="text"
              placeholder="اكتب كلمة المرور الجديدة… (اتركه فارغاً لعدم التغيير)"
              value={newPass}
              onChange={e => setNewPass(e.target.value)}
              className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-xl py-2.5 px-3 text-[13px] font-bold text-slate-200 focus:border-sky-500 focus:outline-none"
            />
          </div>

          {/* Telegram Settings */}
          <div>
            <label className="font-extrabold text-slate-300 mb-1 flex items-center gap-1.5">
              <Send className="w-4 h-4 text-sky-400" />
              <span>إشعارات محاولات الدخول عبر Telegram:</span>
            </label>
            <p className="text-[11px] text-slate-400 mb-2 leading-5">
              لتلقي تنبيه فوري عند دخول أي مستخدم أو محاولة دخول فاشلة:
            </p>
            <input
              type="text"
              placeholder="Bot Token"
              dir="ltr"
              value={tgToken}
              onChange={e => setTgToken(e.target.value)}
              className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-xl py-2.5 px-3 text-[12px] font-bold text-slate-200 font-mono mb-2 focus:border-sky-500 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Chat ID"
              dir="ltr"
              value={tgChat}
              onChange={e => setTgChat(e.target.value)}
              className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-xl py-2.5 px-3 text-[12px] font-bold text-slate-200 font-mono focus:border-sky-500 focus:outline-none"
            />
          </div>

          {/* Approval Toggle */}
          <div className="pt-2">
            <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-[#0c1526] border border-[#1f2c4a] hover:border-sky-500/40">
              <input
                type="checkbox"
                checked={approvalMode}
                onChange={e => setApprovalMode(e.target.checked)}
                className="w-5 h-5 accent-sky-500 rounded cursor-pointer"
              />
              <div>
                <span className="font-extrabold text-slate-200 block text-[13px]">
                  تفعيل نظام موافقة المسؤول (Approval Mode)
                </span>
                <span className="text-[11px] text-slate-400 block font-bold">
                  تتطلب تسجيلات الدخول موافقة صريحة منك عبر Telegram قبل إتاحة التطبيق
                </span>
              </div>
            </label>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="w-full py-3 rounded-xl font-extrabold text-[13.5px] bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 text-white shadow-lg flex items-center justify-center gap-2 mt-6"
        >
          <Save className="w-4 h-4" />
          <span>حفظ إعدادات الحماية</span>
        </button>
      </div>
    </div>
  );
};
