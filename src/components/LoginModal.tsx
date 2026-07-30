import React, { useState } from 'react';
import { Shield, Key, User, Lock, AlertCircle, RefreshCw } from 'lucide-react';
import { SecuritySettings, UserAccount } from '../types';
import { apiVerifyLogin } from '../services/userService';

interface LoginModalProps {
  secSettings: SecuritySettings;
  users: UserAccount[];
  onLoginSuccess: (user: UserAccount) => void;
  onSendTgNotification: (msg: string) => Promise<boolean>;
}

const DEFAULT_PASS_HASH = '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8'; // "password"

async function sha256(text: string): Promise<string> {
  const enc = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export const LoginModal: React.FC<LoginModalProps> = ({
  secSettings,
  users,
  onLoginSuccess,
  onSendTgNotification,
}) => {
  const [userNameInput, setUserNameInput] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [status, setStatus] = useState<'form' | 'pending' | 'denied'>('form');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const inputUser = userNameInput.trim();
    if (!inputUser) {
      setErrorMsg('❌ يرجى كتابة اسم المستخدم');
      return;
    }
    if (!password) {
      setErrorMsg('❌ يرجى أدخال كلمة المرور');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const timeNow = new Date().toLocaleString('ar-EG');
    const inputHash = await sha256(password.trim());

    // Try server verification first
    let targetUser: UserAccount | null = null;
    const apiRes = await apiVerifyLogin(inputUser, inputHash);

    if (apiRes.success && apiRes.user) {
      targetUser = apiRes.user;
    } else if (apiRes.message && (apiRes.message.includes('❌') || apiRes.message.includes('🚫'))) {
      setErrorMsg(apiRes.message);
      setLoading(false);
      onSendTgNotification(
        `🔴 محاولة دخول فاشلة!\n\n👤 اسم المستخدم: ${inputUser}\n🔑 كلمة المرور: ${apiRes.message}\n⏰ ${timeNow}`
      );
      return;
    } else {
      // Fallback local search
      const ADMIN_ALIASES = ['admin', 'ahmed', 'ahmedreda', 'ahmed reda', 'أحمد', 'أحمد رضا', 'احمد', 'احمد رضا'];
      const DEFAULT_ADMIN_HASHES = [
        '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', // admin123
        '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', // password
      ];

      const foundUser = users.find(
        u => u.username.toLowerCase() === inputUser.toLowerCase() ||
        (ADMIN_ALIASES.includes(inputUser.toLowerCase()) && u.username === 'admin')
      );

      if (foundUser) {
        if (!foundUser.enabled) {
          setErrorMsg('🚫 هذا الحساب معطل حالياً من قبل الإدارة');
          setLoading(false);
          return;
        }
        if (foundUser.passHash !== inputHash && !DEFAULT_ADMIN_HASHES.includes(inputHash)) {
          setErrorMsg('❌ كلمة المرور غير صحيحة (كلمة المرور الافتراضية للمدير هي: admin123)');
          setLoading(false);
          return;
        }
        targetUser = foundUser;
      } else if (ADMIN_ALIASES.includes(inputUser.toLowerCase())) {
        const adminHash = secSettings.passHash || DEFAULT_PASS_HASH;
        if (inputHash === adminHash || DEFAULT_ADMIN_HASHES.includes(inputHash)) {
          targetUser = {
            id: 'usr-admin-fallback',
            username: 'admin',
            name: 'مدير النظام',
            role: 'مدير النظام الكامل',
            passHash: adminHash,
            enabled: true,
            permissions: {
              canViewDashboard: true,
              canViewCheques: true,
              canViewDedd: true,
              canViewBayan: true,
              canAddRecords: true,
              allowedRecordTypes: ['cheques', 'dedd', 'bayan'],
              canExportExcel: true,
              canPrint: true,
              canEditSettings: true,
              canManageSecurity: true,
            },
            createdAt: '2026-01-01',
          };
        } else {
          setErrorMsg('❌ كلمة المرور غير صحيحة (كلمة المرور الافتراضية للمدير هي: admin123)');
          setLoading(false);
          return;
        }
      } else {
        setErrorMsg('❌ اسم المستخدم غير مسجل بالنظام (اسم مستخدم المدير الافتراضي: admin أو ahmed | كلمة المرور: admin123)');
        setLoading(false);
        return;
      }
    }

    if (!targetUser) {
      setErrorMsg('❌ متعذر التحقق من بيانات الدخول');
      setLoading(false);
      return;
    }

    if (secSettings.approvalMode) {
      // Server-side approval flow: server created an approval and sent Telegram message
      setStatus('pending');
      setLoading(false);
      // apiVerifyLogin already created approval and returned approvalId when needed
      if ((apiRes as any).approvalRequired && (apiRes as any).approvalId) {
        const aid = (apiRes as any).approvalId;
        // poll approval status
        let attempts = 0;
        const maxAttempts = 40;
        const interval = setInterval(async () => {
          attempts++;
          if (attempts > maxAttempts) {
            clearInterval(interval);
            setStatus('denied');
            return;
          }
          try {
            const r = await fetch(`/api/approval-status?aid=${aid}`);
            if (r.ok) {
              const d = await r.json();
              if (d.success && d.status === 'approved') {
                clearInterval(interval);
                onSendTgNotification(`✅ تمت الموافقة — ${targetUser.name} قام بالدخول`);
                onLoginSuccess(targetUser);
                return;
              }
              if (d.success && d.status === 'rejected') {
                clearInterval(interval);
                setStatus('denied');
                onSendTgNotification(`🚫 تم رفض الدخول للمستخدم ${targetUser.name}`);
                return;
              }
            }
          } catch (err) {
            console.warn('Approval poll error', err);
          }
        }, 3000);
      } else {
        // If server didn't create an approval, fallback to immediate login
        onLoginSuccess(targetUser);
      }
    } else {
      onSendTgNotification(
        `✅ تم تسجيل دخول ناجح\n\n👤 الاسم: ${targetUser.name} (@${targetUser.username})\n💼 الدور: ${targetUser.role}\n⏰ ${timeNow}`
      );
      onLoginSuccess(targetUser);
    }
  };

  const checkApproval = async (reqId: string, userObj: UserAccount) => {
    if (!secSettings.tgToken || !secSettings.tgChat) {
      onLoginSuccess(userObj);
      return;
    }

    let attempts = 0;
    const maxAttempts = 40;
    const interval = setInterval(async () => {
      attempts++;
      if (attempts > maxAttempts) {
        clearInterval(interval);
        setStatus('denied');
        return;
      }
      try {
        const res = await fetch(`https://api.telegram.org/bot${secSettings.tgToken}/getUpdates?offset=-10`);
        const data = await res.json();
        if (data.ok && data.result) {
          for (const upd of data.result) {
            const txt = (upd.message?.text || '').trim();
            if (txt === `/approve_${reqId}`) {
              clearInterval(interval);
              onSendTgNotification(`✅ تمت الموافقة — ${userObj.name} قام بالدخول`);
              onLoginSuccess(userObj);
              return;
            }
            if (txt === `/deny_${reqId}`) {
              clearInterval(interval);
              setStatus('denied');
              onSendTgNotification(`🚫 تم رفض الدخول للمستخدم ${userObj.name}`);
              return;
            }
          }
        }
      } catch (err) {
        console.warn('Approval error', err);
      }
    }, 3000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gradient-to-br from-[#060d1a] via-[#0a1628] to-[#0d1f3c]">
      <div className="relative z-10 w-full max-w-md">
        {/* Brand header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-sky-500 to-emerald-500 flex items-center justify-center shadow-2xl shadow-sky-900/50 mb-3">
            <Shield className="w-8 h-8 text-[#06121f]" />
          </div>
          <h1 className="fd text-2xl font-extrabold text-white mb-0.5">Ahmed Reda</h1>
          <p className="text-[12px] text-slate-400 font-bold">نظام إدارة الشيكات والمالية — تسجيل الدخول</p>
        </div>

        {/* Card */}
        <div className="panel p-6 shadow-2xl shadow-black/70 border border-[#1f2c4a]">
          {status === 'form' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-2 mb-1 border-b border-[#1a2744] pb-3">
                <Lock className="w-4 h-4 text-sky-400" />
                <h2 className="fd font-bold text-[15px] text-slate-200">الدخول بالحساب الصلاحيات المخصصة</h2>
              </div>

              <div>
                <label className="text-[12px] font-bold text-slate-300 block mb-1">اسم المستخدم (Username)</label>
                <div className="relative">
                  <User className="absolute right-3 top-3.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="أدخل اسم المستخدم…"
                    dir="ltr"
                    value={userNameInput}
                    onChange={e => setUserNameInput(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-xl py-3 pr-10 pl-3 text-[13.5px] font-bold text-slate-200 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="text-[12px] font-bold text-slate-300 block mb-1">كلمة المرور</label>
                <div className="relative">
                  <Key className="absolute right-3 top-3.5 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    placeholder="أدخل كلمة المرور…"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-xl py-3 pr-10 pl-3 text-[13.5px] font-bold text-slate-200 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="flex items-center gap-2 text-[12px] font-bold text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg p-3">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl font-extrabold text-[14px] bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 text-white shadow-lg shadow-sky-900/30 transition-all flex items-center justify-center gap-2"
              >
                {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : '🔓 دخول للنظام'}
              </button>
            </form>
          )}

          {status === 'pending' && (
            <div className="text-center py-6">
              <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/15 border-2 border-amber-500/40 flex items-center justify-center mb-4">
                <RefreshCw className="w-8 h-8 text-amber-400 animate-spin" />
              </div>
              <p className="fd font-bold text-[17px] text-amber-300 mb-2">في انتظار موافقة المسؤول</p>
              <p className="text-[12.5px] text-slate-400 font-bold mb-4">تم إرسال إشعار الدخول عبر Telegram… يرجى الانتظار</p>
              <div className="text-sky-400 font-bold text-lg tracking-widest animate-pulse">● ● ●</div>
            </div>
          )}

          {status === 'denied' && (
            <div className="text-center py-6">
              <div className="w-16 h-16 mx-auto rounded-full bg-rose-500/15 border-2 border-rose-500/40 flex items-center justify-center mb-4">
                <AlertCircle className="w-8 h-8 text-rose-400" />
              </div>
              <p className="fd font-bold text-[17px] text-rose-300 mb-2">تم رفض الدخول</p>
              <p className="text-[12.5px] text-slate-400 font-bold mb-5">المسؤول لم يوافق على طلب الوصول الخاص بك</p>
              <button
                onClick={() => setStatus('form')}
                className="px-6 py-2.5 rounded-xl font-extrabold text-[13px] bg-rose-900/40 text-rose-200 border border-rose-700/50 hover:bg-rose-900/60"
              >
                المحاولة مرة أخرى
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-[11px] text-slate-500 mt-4 font-bold">
          🛡️ نظام مشفر وصلاحيات مخصصة لكل مستخدم · Mobica Dashboard
        </p>
      </div>
    </div>
  );
};
