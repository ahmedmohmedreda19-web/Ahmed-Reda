import React, { useState, useEffect, useCallback } from 'react';
import { ActiveTab, ChequeItem, DeddItem, BayanItem, GuaranteeItem, SettingsState, SecuritySettings, SourceMode, ToastMessage, UserAccount } from './types';
import { INITIAL_CHEQUES, INITIAL_DEDD, INITIAL_BAYAN, INITIAL_GUARANTEES } from './data/demoData';
import { INITIAL_USERS } from './data/initialUsers';
import { fetchSheetData, pushRowToWriteEndpoint } from './services/sheetsService';
import { apiFetchUsers, apiSaveUsers, apiFetchSecurity, apiSaveSecurity } from './services/userService';
import { HeaderNav } from './components/HeaderNav';
import { DashboardView } from './components/DashboardView';
import { ChequesView } from './components/ChequesView';
import { DeddView } from './components/DeddView';
import { BayanView } from './components/BayanView';
import { GuaranteesView } from './components/GuaranteesView';
import { DetailModal } from './components/DetailModal';
import { AddRecordModal } from './components/AddRecordModal';
import { SettingsModal } from './components/SettingsModal';
import { SecurityModal } from './components/SecurityModal';
import { UserManagementModal } from './components/UserManagementModal';
import { HelpModal } from './components/HelpModal';
import { LoginModal } from './components/LoginModal';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const LS_SETTINGS_KEY = 'mobica-settings-v2';
const LS_SECURITY_KEY = 'mobica-security-v2';
const LS_USERS_KEY = 'mobica-users-v2';
const DEFAULT_PASS_HASH = '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8'; // "password"

export default function App() {
  // Users List State
  const [users, setUsers] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem(LS_USERS_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        /* ignore */
      }
    }
    return INITIAL_USERS;
  });

  // Authentication & Current User State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('mobica-auth') === '1';
  });
  
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const savedObj = sessionStorage.getItem('mobica-user-obj');
    if (savedObj) {
      try {
        const userObj = JSON.parse(savedObj);
        if (userObj?.permissions && userObj.permissions.canViewGuarantees === undefined) {
          userObj.permissions.canViewGuarantees = true;
        }
        return userObj;
      } catch (e) {
        /* ignore */
      }
    }
    // Default admin if auth flag was set previously
    if (sessionStorage.getItem('mobica-auth') === '1') {
      return INITIAL_USERS[0];
    }
    return null;
  });

  // Settings State
  const [settings, setSettings] = useState<SettingsState>(() => {
    const saved = localStorage.getItem(LS_SETTINGS_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        /* ignore */
      }
    }
    return {
      cheques: { url: '', sheet: '', sheet2: '' },
      dedd: { url: 'https://docs.google.com/spreadsheets/d/1ZoKcXsuqqO2BeG096Pf4MSt2JKnwjcZg6YViTSbt36M', sheet: '', sheet2: '' },
      bayan: { url: 'https://docs.google.com/spreadsheets/d/1XtfJiXydsJXzi_ivguAcaSRQTSdvQZRrxgwQj2szNdw', sheet: '', sheet2: '' },
      guarantees: { url: 'https://docs.google.com/spreadsheets/d/1yb4FWloflOBHBe8OlXIjxVxG0fkl2CIjt0nfn1Uoius', sheet: '', sheet2: '' },
    };
  });

  // Security Settings State
  const [secSettings, setSecSettings] = useState<SecuritySettings>(() => {
    const saved = localStorage.getItem(LS_SECURITY_KEY);
    const defaults: SecuritySettings = {
      passHash: DEFAULT_PASS_HASH,
      tgToken: '8875349788:AAE8gdb07ciF72qivTPBHHhWD40HuLY3h3A',
      tgChat: '913933533',
      approvalMode: false,
    };
    if (saved) {
      try {
        return { ...defaults, ...JSON.parse(saved) };
      } catch (e) {
        /* ignore */
      }
    }
    return defaults;
  });

  // Data State
  const [cheques, setCheques] = useState<ChequeItem[]>(INITIAL_CHEQUES);
  const [dedd, setDedd] = useState<DeddItem[]>(INITIAL_DEDD);
  const [bayan, setBayan] = useState<BayanItem[]>(INITIAL_BAYAN);
  const [guarantees, setGuarantees] = useState<GuaranteeItem[]>(INITIAL_GUARANTEES);

  // App UI State
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [sourceMode, setSourceMode] = useState<SourceMode>('demo');
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);

  // Modals & Drawers
  const [selectedDetail, setSelectedDetail] = useState<{ item: any; type: 'cheques' | 'dedd' | 'bayan' | 'guarantees' } | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSecurityOpen, setIsSecurityOpen] = useState(false);
  const [isUsersModalOpen, setIsUsersModalOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isAddRecordOpen, setIsAddRecordOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((message: string, type: 'ok' | 'err' | 'info' = 'info') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3600);
  }, []);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Ensure user land on an allowed tab
  useEffect(() => {
    if (!currentUser) return;
    const perms = currentUser.permissions;

    const canDashboard = perms?.canViewDashboard ?? true;
    const canCheques = perms?.canViewCheques ?? true;
    const canDedd = perms?.canViewDedd ?? true;
    const canBayan = perms?.canViewBayan ?? true;
    const canGuarantees = perms?.canViewGuarantees ?? true;

    if (activeTab === 'dashboard' && !canDashboard) {
      if (canCheques) setActiveTab('cheques');
      else if (canDedd) setActiveTab('dedd');
      else if (canBayan) setActiveTab('bayan');
      else if (canGuarantees) setActiveTab('guarantees');
    } else if (activeTab === 'cheques' && !canCheques) {
      if (canDashboard) setActiveTab('dashboard');
      else if (canDedd) setActiveTab('dedd');
      else if (canBayan) setActiveTab('bayan');
      else if (canGuarantees) setActiveTab('guarantees');
    } else if (activeTab === 'dedd' && !canDedd) {
      if (canDashboard) setActiveTab('dashboard');
      else if (canCheques) setActiveTab('cheques');
      else if (canBayan) setActiveTab('bayan');
      else if (canGuarantees) setActiveTab('guarantees');
    } else if (activeTab === 'bayan' && !canBayan) {
      if (canDashboard) setActiveTab('dashboard');
      else if (canCheques) setActiveTab('cheques');
      else if (canDedd) setActiveTab('dedd');
      else if (canGuarantees) setActiveTab('guarantees');
    } else if (activeTab === 'guarantees' && !canGuarantees) {
      if (canDashboard) setActiveTab('dashboard');
      else if (canCheques) setActiveTab('cheques');
      else if (canDedd) setActiveTab('dedd');
      else if (canBayan) setActiveTab('bayan');
    }
  }, [currentUser, activeTab]);

  // Fetch latest Users and Security from Server on mount
  useEffect(() => {
    let isMounted = true;
    async function loadServerData() {
      const serverUsers = await apiFetchUsers();
      if (isMounted && serverUsers && serverUsers.length > 0) {
        setUsers(serverUsers);
        localStorage.setItem(LS_USERS_KEY, JSON.stringify(serverUsers));
      }
      const serverSec = await apiFetchSecurity();
      if (isMounted && serverSec) {
        setSecSettings(prev => ({ ...prev, ...serverSec }));
        localStorage.setItem(LS_SECURITY_KEY, JSON.stringify(serverSec));
      }
    }
    loadServerData();
    return () => { isMounted = false; };
  }, []);

  // Save Users
  const handleSaveUsers = async (newUsersList: UserAccount[]) => {
    setUsers(newUsersList);
    localStorage.setItem(LS_USERS_KEY, JSON.stringify(newUsersList));
    await apiSaveUsers(newUsersList);
    addToast('تم حفظ قائمة المستخدمين والصلاحيات بنجاح ✅', 'ok');

    // Update current user if edited
    if (currentUser) {
      const updatedSelf = newUsersList.find(u => u.id === currentUser.id);
      if (updatedSelf) {
        setCurrentUser(updatedSelf);
        sessionStorage.setItem('mobica-user-obj', JSON.stringify(updatedSelf));
      }
    }
  };

  // Telegram Notifications
  const sendTgNotification = useCallback(
    async (msg: string): Promise<boolean> => {
      if (!secSettings.tgToken || !secSettings.tgChat) return false;
      try {
        await fetch(`https://api.telegram.org/bot${secSettings.tgToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: secSettings.tgChat, text: msg, parse_mode: 'HTML' }),
        });
        return true;
      } catch (err) {
        console.warn('Telegram notification failed', err);
        return false;
      }
    },
    [secSettings.tgToken, secSettings.tgChat]
  );

  // Sync Google Sheets
  const syncAllData = useCallback(
    async (userInitiated = false) => {
      const activeConfigs = [
        { key: 'cheques' as const, cfg: settings.cheques },
        { key: 'dedd' as const, cfg: settings.dedd },
        { key: 'bayan' as const, cfg: settings.bayan },
        { key: 'guarantees' as const, cfg: settings.guarantees },
      ].filter(item => item.cfg && item.cfg.url && item.cfg.url.trim().length > 0);

      if (activeConfigs.length === 0) {
        setSourceMode('demo');
        if (userInitiated) {
          addToast('لا توجد روابط شيت محفوظة — يتم استخدام البيانات التجريبية', 'info');
        }
        return;
      }

      setSourceMode('load');
      let successCount = 0;
      let failCount = 0;

      for (const item of activeConfigs) {
        try {
          let data = await fetchSheetData(item.key, item.cfg.url, item.cfg.sheet);
          if (item.cfg.sheet2 && item.cfg.sheet2.trim()) {
            try {
              const data2 = await fetchSheetData(item.key, item.cfg.url, item.cfg.sheet2.trim());
              data = data.concat(data2);
            } catch (err2: any) {
              addToast(`⚠️ التبويب الثاني لـ ${item.key}: ${err2.message}`, 'err');
            }
          }

          if (item.key === 'cheques') setCheques(data);
          else if (item.key === 'dedd') setDedd(data);
          else if (item.key === 'bayan') setBayan(data);
          else if (item.key === 'guarantees') setGuarantees(data);

          localStorage.setItem(`mobica-cache-${item.key}`, JSON.stringify(data));
          successCount++;
        } catch (err: any) {
          console.error(`Sync error on ${item.key}`, err);
          failCount++;
          const cached = localStorage.getItem(`mobica-cache-${item.key}`);
          if (cached) {
            try {
              const parsed = JSON.parse(cached);
              if (item.key === 'cheques') setCheques(parsed);
              else if (item.key === 'dedd') setDedd(parsed);
              else if (item.key === 'bayan') setBayan(parsed);
              else if (item.key === 'guarantees') setGuarantees(parsed);
            } catch (e) {
              /* ignore */
            }
          }
        }
      }

      setLastSyncTime(new Date());

      if (successCount > 0 && failCount === 0) {
        setSourceMode('live');
        if (userInitiated) addToast(`تمت المزامنة بنجاح (${successCount} شيت)`, 'ok');
      } else if (successCount > 0) {
        setSourceMode('cache');
        addToast(`تمت مزامنة ${successCount} شيت وتعذر ${failCount} — حُملت باقي البيانات من التخزين`, 'err');
      } else {
        setSourceMode('err');
        addToast('تعذّر جلب البيانات من الشبكة — تأكد من نشر الشيت وصلاحيات المشاركة', 'err');
      }
    },
    [settings, addToast]
  );

  useEffect(() => {
    const hasLiveUrls = [settings.cheques, settings.dedd, settings.bayan, settings.guarantees].some(s => s && s.url && s.url.trim().length > 0);
    if (hasLiveUrls) {
      syncAllData(false);
    }
  }, [syncAllData, settings]);

  // Auth Handlers
  const handleLoginSuccess = (userObj: UserAccount) => {
    setIsAuthenticated(true);
    setCurrentUser(userObj);
    sessionStorage.setItem('mobica-auth', '1');
    sessionStorage.setItem('mobica-user-obj', JSON.stringify(userObj));
    addToast(`أهلاً بك يا ${userObj.name}! تم تسجيل الدخول بنجاح (${userObj.role})`, 'ok');
  };

  const handleLogout = () => {
    sendTgNotification(`🚪 تسجيل خروج\n👤 ${currentUser?.name || 'مستخدم'}\n⏰ ${new Date().toLocaleString('ar-EG')}`);
    setIsAuthenticated(false);
    setCurrentUser(null);
    sessionStorage.removeItem('mobica-auth');
    sessionStorage.removeItem('mobica-user-obj');
    addToast('تم تسجيل الخروج بنجاح', 'info');
  };

  // Add Record Handlers
  const handleAddCheque = async (item: ChequeItem) => {
    setCheques(prev => [item, ...prev]);
    addToast(`تم إضافة الشيك رقم ${item.chequeNo} بنجاح ✅`, 'ok');
    try {
      const write = settings.cheques?.writeUrl;
      if (write && write.trim()) {
        await pushRowToWriteEndpoint(write, { type: 'cheques', action: 'append', row: item });
        addToast('تمت مزامنة الشيك مع الشيت', 'ok');
      }
    } catch (e: any) {
      addToast(`فشل مزامنة الشيت: ${e.message || e}`, 'err');
    }
  };

  const handleAddDedd = async (item: DeddItem) => {
    setDedd(prev => [item, ...prev]);
    addToast(`تم إضافة شيك الضد للعميل ${item.custName} بنجاح ✅`, 'ok');
    try {
      const write = settings.dedd?.writeUrl;
      if (write && write.trim()) {
        await pushRowToWriteEndpoint(write, { type: 'dedd', action: 'append', row: item });
        addToast('تمت مزامنة الضد مع الشيت', 'ok');
      }
    } catch (e: any) {
      addToast(`فشل مزامنة الشيت: ${e.message || e}`, 'err');
    }
  };

  const handleAddBayan = async (item: BayanItem) => {
    setBayan(prev => [item, ...prev]);
    addToast(`تم إضافة ${item.type === 'b' ? 'البيلنج بلان' : 'القسيمة'} ${item.delivery} بنجاح ✅`, 'ok');
    try {
      const write = settings.bayan?.writeUrl;
      if (write && write.trim()) {
        await pushRowToWriteEndpoint(write, { type: 'bayan', action: 'append', row: item });
        addToast('تمت مزامنة البيان مع الشيت', 'ok');
      }
    } catch (e: any) {
      addToast(`فشل مزامنة الشيت: ${e.message || e}`, 'err');
    }
  };

  const handleAddGuarantee = async (item: GuaranteeItem) => {
    setGuarantees(prev => [item, ...prev]);
    addToast(`تم إضافة خطاب الضمان ${item.guaranteeNo} بنجاح ✅`, 'ok');
    try {
      const write = settings.guarantees?.writeUrl;
      if (write && write.trim()) {
        await pushRowToWriteEndpoint(write, { type: 'guarantees', action: 'append', row: item });
        addToast('تمت مزامنة الخطاب مع الشيت', 'ok');
      }
    } catch (e: any) {
      addToast(`فشل مزامنة الشيت: ${e.message || e}`, 'err');
    }
  };

  // Save Settings
  const handleSaveSettings = (newSettings: SettingsState) => {
    setSettings(newSettings);
    localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(newSettings));
    setIsSettingsOpen(false);
    addToast('تم حفظ إعدادات الشيتات وجاري المزامنة…', 'info');
  };

  const handleResetSettings = () => {
    const empty: SettingsState = {
      cheques: { url: '', sheet: '', sheet2: '' },
      dedd: { url: '', sheet: '', sheet2: '' },
      bayan: { url: '', sheet: '', sheet2: '' },
      guarantees: { url: '', sheet: '', sheet2: '' },
    };
    setSettings(empty);
    localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(empty));
    setCheques(INITIAL_CHEQUES);
    setDedd(INITIAL_DEDD);
    setBayan(INITIAL_BAYAN);
    setGuarantees(INITIAL_GUARANTEES);
    setSourceMode('demo');
    setIsSettingsOpen(false);
    addToast('تمت العودة للبيانات التجريبية الافتراضية', 'info');
  };

  // Save Security Settings
  const handleSaveSecurity = async (newSec: SecuritySettings) => {
    setSecSettings(newSec);
    localStorage.setItem(LS_SECURITY_KEY, JSON.stringify(newSec));
    await apiSaveSecurity(newSec);
    addToast('تم حفظ إعدادات الحماية بنجاح ✅', 'ok');
  };

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedDetail(null);
        setIsSettingsOpen(false);
        setIsSecurityOpen(false);
        setIsUsersModalOpen(false);
        setIsHelpOpen(false);
        setIsAddRecordOpen(false);
      } else if (e.key === '?' && !/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName)) {
        e.preventDefault();
        setIsHelpOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const syncLabel = `آخر تحديث: ${
    lastSyncTime ? lastSyncTime.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) : '--'
  } ${sourceMode === 'demo' ? '(تجريبي)' : sourceMode === 'cache' ? '(نسخة محفوظة)' : ''}`;

  if (!isAuthenticated) {
    return (
      <LoginModal
        secSettings={secSettings}
        users={users}
        onLoginSuccess={handleLoginSuccess}
        onSendTgNotification={sendTgNotification}
      />
    );
  }

  return (
    <div className="min-h-screen pb-12 relative z-10">
      {/* Background glow ambient effects */}
      <div className="glow g1"></div>
      <div className="glow g2"></div>
      <div className="glow g3"></div>

      {/* Main Header & Tab Navigation */}
      <HeaderNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        sourceMode={sourceMode}
        chequesCount={cheques.length}
        deddCount={dedd.length}
        bayanCount={bayan.length}
        guaranteesCount={guarantees.length}
        onRefresh={() => syncAllData(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenSecurity={() => setIsSecurityOpen(true)}
        onOpenUsers={() => setIsUsersModalOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenAddRecord={() => setIsAddRecordOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <main className="max-w-[1440px] mx-auto px-4 lg:px-6 py-6 space-y-6">
        {activeTab === 'dashboard' && (currentUser?.permissions.canViewDashboard ?? true) && (
          <DashboardView
            cheques={cheques}
            dedd={dedd}
            bayan={bayan}
            guarantees={guarantees}
            onSelectItem={(item, type) => setSelectedDetail({ item, type })}
            onTabChange={setActiveTab}
          />
        )}

        {activeTab === 'cheques' && (currentUser?.permissions.canViewCheques ?? true) && (
          <ChequesView
            cheques={cheques}
            onSelectItem={item => setSelectedDetail({ item, type: 'cheques' })}
            syncLabel={syncLabel}
            canExportExcel={currentUser?.permissions.canExportExcel}
            canPrint={currentUser?.permissions.canPrint}
          />
        )}

        {activeTab === 'dedd' && (currentUser?.permissions.canViewDedd ?? true) && (
          <DeddView
            dedd={dedd}
            onSelectItem={item => setSelectedDetail({ item, type: 'dedd' })}
            syncLabel={syncLabel}
            canExportExcel={currentUser?.permissions.canExportExcel}
            canPrint={currentUser?.permissions.canPrint}
          />
        )}

        {activeTab === 'bayan' && (currentUser?.permissions.canViewBayan ?? true) && (
          <BayanView
            bayan={bayan}
            onSelectItem={item => setSelectedDetail({ item, type: 'bayan' })}
            syncLabel={syncLabel}
            canExportExcel={currentUser?.permissions.canExportExcel}
            canPrint={currentUser?.permissions.canPrint}
          />
        )}

        {activeTab === 'guarantees' && (currentUser?.permissions.canViewGuarantees ?? true) && (
          <GuaranteesView
            guarantees={guarantees}
            onSelectItem={item => setSelectedDetail({ item, type: 'guarantees' })}
            syncLabel={syncLabel}
            canExportExcel={currentUser?.permissions.canExportExcel}
            canPrint={currentUser?.permissions.canPrint}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#16213a] mt-12 py-5 text-[11.5px] font-bold text-slate-500">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-6 flex flex-wrap items-center justify-between gap-2">
          <span>📒 Mobica Dashboard — إدارة الشيكات والبيانات والمالية وخطابات الضمان · نظام مستخدمين وحماية مخصصة</span>
          <span>{syncLabel}</span>
        </div>
      </footer>

      {/* Modals & Dialogs */}
      <DetailModal
        item={selectedDetail?.item || null}
        type={selectedDetail?.type || null}
        onClose={() => setSelectedDetail(null)}
      />

      <AddRecordModal
        isOpen={isAddRecordOpen}
        onClose={() => setIsAddRecordOpen(false)}
        allowedTypes={currentUser?.permissions.allowedRecordTypes}
        onAddCheque={handleAddCheque}
        onAddDedd={handleAddDedd}
        onAddBayan={handleAddBayan}
        onAddGuarantee={handleAddGuarantee}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onSave={handleSaveSettings}
        onReset={handleResetSettings}
        onClose={() => setIsSettingsOpen(false)}
      />

      <SecurityModal
        isOpen={isSecurityOpen}
        secSettings={secSettings}
        onSave={handleSaveSecurity}
        onClose={() => setIsSecurityOpen(false)}
      />

      <UserManagementModal
        isOpen={isUsersModalOpen}
        users={users}
        onSaveUsers={handleSaveUsers}
        onClose={() => setIsUsersModalOpen(false)}
      />

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

      {/* Toasts Notification Layer */}
      <div className="fixed bottom-5 left-5 z-[100] space-y-2 flex flex-col-reverse max-w-sm">
        {toasts.map(t => (
          <div
            key={t.id}
            onClick={() => removeToast(t.id)}
            className={`p-3.5 rounded-xl border shadow-2xl backdrop-blur-md flex items-center gap-3 text-[13px] font-extrabold cursor-pointer transition-all animate-in slide-in-from-bottom-5 ${
              t.type === 'ok'
                ? 'bg-[#122438]/90 border-emerald-500/50 text-emerald-200'
                : t.type === 'err'
                ? 'bg-[#281520]/90 border-rose-500/50 text-rose-200'
                : 'bg-[#12203a]/90 border-sky-500/50 text-sky-200'
            }`}
          >
            {t.type === 'ok' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : t.type === 'err' ? (
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
            ) : (
              <Info className="w-5 h-5 text-sky-400 shrink-0" />
            )}
            <span className="flex-1">{t.message}</span>
            <X className="w-4 h-4 text-slate-400 hover:text-white shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
