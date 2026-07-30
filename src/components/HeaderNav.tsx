import React, { useEffect, useState } from 'react';
import { LayoutDashboard, FileSpreadsheet, ShieldAlert, Receipt, FileCheck, RefreshCw, Settings, Lock, LogOut, Keyboard, PlusCircle, Users } from 'lucide-react';
import { ActiveTab, SourceMode, UserAccount } from '../types';

interface HeaderNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  currentUser: UserAccount | null;
  sourceMode: SourceMode;
  chequesCount: number;
  deddCount: number;
  bayanCount: number;
  guaranteesCount?: number;
  onRefresh: () => void;
  onOpenSettings: () => void;
  onOpenSecurity: () => void;
  onOpenUsers: () => void;
  onOpenHelp: () => void;
  onOpenAddRecord: () => void;
  onLogout: () => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  sourceMode,
  chequesCount,
  deddCount,
  bayanCount,
  guaranteesCount,
  onRefresh,
  onOpenSettings,
  onOpenSecurity,
  onOpenUsers,
  onOpenHelp,
  onOpenAddRecord,
  onLogout,
}) => {
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setDateStr(now.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  const getSourceBadge = () => {
    switch (sourceMode) {
      case 'live':
        return { cls: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300', dot: 'bg-emerald-400', txt: 'متزامن — Google Sheets' };
      case 'cache':
        return { cls: 'border-sky-500/40 bg-sky-500/10 text-sky-300', dot: 'bg-sky-400', txt: 'نسخة محفوظة' };
      case 'err':
        return { cls: 'border-rose-500/40 bg-rose-500/10 text-rose-300', dot: 'bg-rose-400', txt: 'تعذّر الاتصال' };
      case 'load':
        return { cls: 'border-sky-500/40 bg-sky-500/10 text-sky-300', dot: 'bg-sky-400 animate-pulse', txt: 'جاري المزامنة…' };
      default:
        return { cls: 'border-amber-500/40 bg-amber-500/10 text-amber-300', dot: 'bg-amber-400', txt: 'بيانات تجريبية' };
    }
  };

  const srcInfo = getSourceBadge();
  const perms = currentUser?.permissions;

  return (
    <header className="sticky top-0 z-40 border-b border-[#1b2742] bg-[#0b1222]/95 backdrop-blur-md">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 h-[66px] flex items-center gap-3">
        {/* Logo & title */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-sky-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-sky-900/40 shrink-0">
            <Receipt className="w-6 h-6 text-[#06121f]" />
          </div>
          <div className="min-w-0">
            <h1 className="fd text-xl font-extrabold leading-6 truncate text-white">Ahmed Reda</h1>
            <p className="text-[11px] text-slate-400 font-bold truncate">إدارة الشيكات والبيانات والتحكم</p>
          </div>
        </div>

        <div className="flex-1"></div>

        {/* Digital Clock */}
        <div className="hidden md:flex flex-col items-end leading-tight px-3 border-r border-[#1b2742]">
          <span className="fd text-base font-bold text-sky-200 tabular-nums">{timeStr || '--:--:--'}</span>
          <span className="text-[10.5px] text-slate-500 font-bold">{dateStr}</span>
        </div>

        {/* User Badge */}
        {currentUser && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 text-sky-200 text-[12px] font-extrabold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>👤 {currentUser.name}</span>
            <span className="text-[10.5px] font-bold text-sky-400 bg-sky-900/40 px-2 py-0.5 rounded-full border border-sky-500/30">
              {currentUser.role}
            </span>
          </div>
        )}

        {/* Source indicator pill */}
        <div className={`hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-extrabold ${srcInfo.cls}`}>
          <span className={`w-2 h-2 rounded-full ${srcInfo.dot}`}></span>
          <span>{srcInfo.txt}</span>
        </div>

        {/* Quick Actions */}
        {perms?.canAddRecords && (
          <button
            onClick={onOpenAddRecord}
            title="إضافة سجل جديد"
            className="px-3.5 py-2 rounded-xl text-[12.5px] font-extrabold bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white shadow-md shadow-emerald-950/40 flex items-center gap-1.5 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">إضافة سجل</span>
          </button>
        )}

        <button
          onClick={onRefresh}
          title="تحديث البيانات"
          className="p-2.5 rounded-xl border border-[#2a3a60] bg-[#15223c] text-slate-300 hover:text-white hover:border-sky-500/50 transition-all"
        >
          <RefreshCw className={`w-4 h-4 ${sourceMode === 'load' ? 'animate-spin text-sky-400' : ''}`} />
        </button>

        {perms?.canEditSettings && (
          <button
            onClick={onOpenSettings}
            title="إعدادات مصدر البيانات (Google Sheets)"
            className="p-2.5 rounded-xl border border-[#2a3a60] bg-[#15223c] text-slate-300 hover:text-white hover:border-sky-500/50 transition-all"
          >
            <Settings className="w-4 h-4 text-amber-400" />
          </button>
        )}

        {perms?.canManageSecurity && (
          <>
            <button
              onClick={onOpenUsers}
              title="إدارة المستخدمين والصلاحيات"
              className="p-2.5 rounded-xl border border-sky-500/40 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20 transition-all flex items-center gap-1.5 font-bold text-xs"
            >
              <Users className="w-4 h-4 text-sky-400" />
              <span className="hidden xl:inline">المستخدمين</span>
            </button>

            <button
              onClick={onOpenSecurity}
              title="إعدادات الحماية والبوت"
              className="p-2.5 rounded-xl border border-[#2a3a60] bg-[#15223c] text-slate-300 hover:text-white hover:border-sky-500/50 transition-all"
            >
              <Lock className="w-4 h-4 text-purple-400" />
            </button>
          </>
        )}

        <button
          onClick={onOpenHelp}
          title="اختصارات لوحة المفاتيح"
          className="p-2.5 rounded-xl border border-[#2a3a60] bg-[#15223c] text-slate-300 hover:text-white hover:border-sky-500/50 transition-all"
        >
          <Keyboard className="w-4 h-4" />
        </button>

        <button
          onClick={onLogout}
          title="تسجيل الخروج"
          className="p-2.5 rounded-xl border border-rose-900/40 bg-rose-950/30 text-rose-300 hover:bg-rose-900/50 transition-all"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Tabs Filtered by Permissions */}
      <nav className="max-w-[1440px] mx-auto px-4 lg:px-6 relative">
        <div className="flex gap-2 overflow-x-auto py-1">
          {perms?.canViewDashboard && (
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`fd text-[15px] font-bold px-5 py-2.5 rounded-lg flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-[#13213c] text-sky-300 border border-sky-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#15223c]/50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>📊 لوحة التحكم</span>
            </button>
          )}

          {perms?.canViewCheques && (
            <button
              onClick={() => setActiveTab('cheques')}
              className={`fd text-[15px] font-bold px-5 py-2.5 rounded-lg flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === 'cheques'
                  ? 'bg-[#13213c] text-sky-300 border border-sky-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#15223c]/50'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>📋 الشيكات</span>
              <span className="text-[11px] font-extrabold bg-sky-500/20 text-sky-300 border border-sky-500/30 rounded-full px-2 py-0.5">
                {chequesCount}
              </span>
            </button>
          )}

          {perms?.canViewDedd && (
            <button
              onClick={() => setActiveTab('dedd')}
              className={`fd text-[15px] font-bold px-5 py-2.5 rounded-lg flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === 'dedd'
                  ? 'bg-[#13213c] text-sky-300 border border-sky-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#15223c]/50'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              <span>🛡️ شيكات الضد</span>
              <span className="text-[11px] font-extrabold bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-full px-2 py-0.5">
                {deddCount}
              </span>
            </button>
          )}

          {perms?.canViewBayan && (
            <button
              onClick={() => setActiveTab('bayan')}
              className={`fd text-[15px] font-bold px-5 py-2.5 rounded-lg flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === 'bayan'
                  ? 'bg-[#13213c] text-sky-300 border border-sky-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#15223c]/50'
              }`}
            >
              <Receipt className="w-4 h-4" />
              <span>🧾 القسائم والبيلنج بلان</span>
              <span className="text-[11px] font-extrabold bg-violet-500/20 text-violet-300 border border-violet-500/30 rounded-full px-2 py-0.5">
                {bayanCount}
              </span>
            </button>
          )}

          {(perms?.canViewGuarantees ?? true) && (
            <button
              onClick={() => setActiveTab('guarantees')}
              className={`fd text-[15px] font-bold px-5 py-2.5 rounded-lg flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === 'guarantees'
                  ? 'bg-[#13213c] text-sky-300 border border-sky-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#15223c]/50'
              }`}
            >
              <FileCheck className="w-4 h-4" />
              <span>📜 خطابات ضمان</span>
              <span className="text-[11px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full px-2 py-0.5">
                {guaranteesCount ?? 0}
              </span>
            </button>
          )}

        </div>
      </nav>
    </header>
  );
};
