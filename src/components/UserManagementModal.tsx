import React, { useState } from 'react';
import { X, Users, UserPlus, Shield, Key, Check, Trash2, Edit2, Lock, Eye, EyeOff, UserCheck, UserX } from 'lucide-react';
import { UserAccount, UserPermissions } from '../types';

interface UserManagementModalProps {
  isOpen: boolean;
  users: UserAccount[];
  onSaveUsers: (newUsers: UserAccount[]) => void;
  onClose: () => void;
}

async function sha256(text: string): Promise<string> {
  const enc = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

const DEFAULT_PERMISSIONS: UserPermissions = {
  canViewDashboard: true,
  canViewCheques: true,
  canViewDedd: true,
  canViewBayan: true,
  canViewGuarantees: true,
  canAddRecords: true,
  allowedRecordTypes: ['cheques', 'dedd', 'bayan', 'guarantees'],
  canExportExcel: true,
  canPrint: true,
  canEditSettings: false,
  canManageSecurity: false,
};

export const UserManagementModal: React.FC<UserManagementModalProps> = ({
  isOpen,
  users,
  onSaveUsers,
  onClose,
}) => {
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // Form fields
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('مستخدم');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [permissions, setPermissions] = useState<UserPermissions>(DEFAULT_PERMISSIONS);

  const [formError, setFormError] = useState('');

  if (!isOpen) return null;

  const handleOpenAdd = () => {
    setEditingUser(null);
    setUsername('');
    setName('');
    setRole('محاسب');
    setPassword('');
    setEnabled(true);
    setPermissions(DEFAULT_PERMISSIONS);
    setFormError('');
    setIsAddingNew(true);
  };

  const handleOpenEdit = (u: UserAccount) => {
    setEditingUser(u);
    setUsername(u.username);
    setName(u.name);
    setRole(u.role);
    setPassword('');
    setEnabled(u.enabled);
    setPermissions({ ...u.permissions });
    setFormError('');
    setIsAddingNew(true);
  };

  const handleDelete = (id: string) => {
    if (users.length <= 1) {
      alert('لا يمكنك حذف المستخدم الوحيد في النظام!');
      return;
    }
    if (confirm('هل أنت تأكد من رغبتك في حذف هذا المستخدم؟')) {
      const updated = users.filter(u => u.id !== id);
      onSaveUsers(updated);
    }
  };

  const handleToggleEnabled = (u: UserAccount) => {
    const updated = users.map(user =>
      user.id === u.id ? { ...user, enabled: !user.enabled } : user
    );
    onSaveUsers(updated);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const uName = username.trim().toLowerCase();
    const fullName = name.trim();

    if (!uName || !fullName) {
      setFormError('يرجى ملء اسم المستخدم والاسم الكامل');
      return;
    }

    if (!editingUser && !password.trim()) {
      setFormError('يرجى تحديد كلمة مرور للمستخدم الجديد');
      return;
    }

    // Check duplicate username if creating or changing username
    const duplicate = users.find(
      u => u.username.toLowerCase() === uName && u.id !== editingUser?.id
    );
    if (duplicate) {
      setFormError('اسم المستخدم هذا مستخدم بالفعل، يرجى اختيار اسم آخر');
      return;
    }

    let passHash = editingUser ? editingUser.passHash : '';
    if (password.trim()) {
      passHash = await sha256(password.trim());
    }

    const updatedUser: UserAccount = {
      id: editingUser ? editingUser.id : `usr-${Date.now()}`,
      username: uName,
      name: fullName,
      role: role.trim() || 'مستخدم',
      passHash,
      enabled,
      permissions,
      createdAt: editingUser ? editingUser.createdAt : new Date().toISOString().slice(0, 10),
    };

    let newUsersList: UserAccount[];
    if (editingUser) {
      newUsersList = users.map(u => (u.id === editingUser.id ? updatedUser : u));
    } else {
      newUsersList = [...users, updatedUser];
    }

    onSaveUsers(newUsersList);
    setIsAddingNew(false);
    setEditingUser(null);
  };

  const toggleRecordType = (type: 'cheques' | 'dedd' | 'bayan' | 'guarantees') => {
    const current = permissions.allowedRecordTypes || [];
    const exists = current.includes(type);
    const updated = exists ? current.filter(t => t !== type) : [...current, type];
    setPermissions({ ...permissions, allowedRecordTypes: updated });
  };

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel w-full max-w-3xl p-6 shadow-2xl shadow-black/80 border border-[#24335a] animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#1f2c4a] pb-4 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="fd text-xl font-extrabold text-white">إدارة المستخدمين والصلاحيات</h3>
              <p className="text-[11.5px] text-slate-400 font-bold">إنشاء حسابات مخصصة وتحديد الصلاحيات لكل مستخدم</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!isAddingNew ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <p className="text-[12.5px] text-slate-300 font-bold">
                المستخدمين المسجلين في النظام (<span className="text-sky-400">{users.length}</span>):
              </p>

              <button
                onClick={handleOpenAdd}
                className="px-4 py-2 rounded-xl text-[12.5px] font-extrabold bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 text-white shadow-md flex items-center gap-2 transition-all"
              >
                <UserPlus className="w-4 h-4" />
                <span>إضافة مستخدم جديد</span>
              </button>
            </div>

            {/* Quick Demo Credentials Reminder Banner */}
            <div className="p-3 mb-4 rounded-xl bg-sky-950/40 border border-sky-800/40 text-[11.5px] text-sky-200 font-bold space-y-1">
              <span className="block font-extrabold text-sky-300">💡 حسابات افتراضية للتجربة السريعة:</span>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-300 text-[11px] font-mono">
                <span>• <b>admin</b> / admin123 (صلاحية كاملة)</span>
                <span>• <b>cheque_user</b> / cheque123 (شيكات فقط)</span>
                <span>• <b>dedd_user</b> / dedd123 (شيكات ضد)</span>
                <span>• <b>viewer</b> / viewer123 (مشاهدة فقط)</span>
              </div>
            </div>

            {/* Users Cards Grid */}
            <div className="space-y-3">
              {users.map(u => (
                <div
                  key={u.id}
                  className={`p-4 rounded-xl border transition-all ${
                    u.enabled
                      ? 'bg-[#0c1526] border-[#1f2c4a] hover:border-sky-500/40'
                      : 'bg-[#090e1a]/60 border-rose-950/40 opacity-70'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-extrabold text-sky-300 text-lg">
                        {u.name.slice(0, 1)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="fd text-base font-extrabold text-white">{u.name}</span>
                          <span className="text-[11px] font-mono text-sky-400 font-extrabold bg-sky-500/10 px-2 py-0.5 rounded-md border border-sky-500/20">
                            @{u.username}
                          </span>
                          {!u.enabled && (
                            <span className="text-[10px] font-extrabold text-rose-300 bg-rose-500/20 px-2 py-0.5 rounded-full border border-rose-500/30">
                              معطل
                            </span>
                          )}
                        </div>
                        <span className="text-[11.5px] text-slate-400 font-bold">{u.role}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleEnabled(u)}
                        title={u.enabled ? 'تعطيل الحساب' : 'تفعيل الحساب'}
                        className={`p-2 rounded-lg border text-xs font-bold transition-all ${
                          u.enabled
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                            : 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20'
                        }`}
                      >
                        {u.enabled ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
                      </button>

                      <button
                        onClick={() => handleOpenEdit(u)}
                        className="p-2 rounded-lg bg-[#15223c] border border-[#2c3d63] text-slate-300 hover:text-white hover:border-sky-500/50 transition-all text-xs font-extrabold flex items-center gap-1.5"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-sky-400" />
                        <span>تعديل</span>
                      </button>

                      <button
                        onClick={() => handleDelete(u.id)}
                        className="p-2 rounded-lg bg-rose-950/30 border border-rose-900/40 text-rose-300 hover:bg-rose-900/50 transition-all text-xs font-bold"
                        title="حذف المستخدم"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Permissions Summary Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#1a2640] text-[11px] font-bold">
                    <span className="text-slate-400 ml-1">الصلاحيات:</span>
                    {u.permissions.canViewDashboard && (
                      <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded">📊 لوحة التحكم</span>
                    )}
                    {u.permissions.canViewCheques && (
                      <span className="bg-sky-500/15 text-sky-300 border border-sky-500/30 px-2 py-0.5 rounded">
                        📋 الشيكات
                      </span>
                    )}
                    {u.permissions.canViewDedd && (
                      <span className="bg-rose-500/15 text-rose-300 border border-rose-500/30 px-2 py-0.5 rounded">
                        🛡️ شيكات الضد
                      </span>
                    )}
                    {u.permissions.canViewBayan && (
                      <span className="bg-violet-500/15 text-violet-300 border border-violet-500/30 px-2 py-0.5 rounded">
                        🧾 القسائم والبيلنج
                      </span>
                    )}
                    {u.permissions.canViewGuarantees && (
                      <span className="bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded">
                        📜 خطابات الضمان
                      </span>
                    )}
                    {u.permissions.canAddRecords && (
                      <span className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded">
                        ➕ إضافة سجلات ({u.permissions.allowedRecordTypes?.join('، ') || 'الكل'})
                      </span>
                    )}
                    {u.permissions.canExportExcel && (
                      <span className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded">
                        📥 تصدير Excel
                      </span>
                    )}
                    {u.permissions.canPrint && (
                      <span className="bg-sky-500/15 text-sky-300 border border-sky-500/30 px-2 py-0.5 rounded">
                        🖨️ طباعة
                      </span>
                    )}
                    {u.permissions.canEditSettings && (
                      <span className="bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded">
                        ⚙️ إعدادات Google Sheets
                      </span>
                    )}
                    {u.permissions.canManageSecurity && (
                      <span className="bg-purple-500/15 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded">
                        🔐 إدارة المستخدمين والأمان
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Add / Edit Form */
          <form onSubmit={handleSubmitForm} className="space-y-4">
            <div className="flex items-center justify-between bg-[#0c1526] p-3 rounded-xl border border-[#1f2c4a] mb-2">
              <h4 className="fd text-base font-extrabold text-sky-300 flex items-center gap-2">
                <Shield className="w-4 h-4 text-sky-400" />
                <span>{editingUser ? `تعديل المستخدم: ${editingUser.name}` : 'إضافة مستخدم جديد'}</span>
              </h4>
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                ← إلغاء والعودة للقائمة
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[12.5px] font-bold">
                ⚠️ {formError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-[12px] font-bold text-slate-300 block mb-1">اسم المستخدم (Username) *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: ahmed_reda"
                  dir="ltr"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-xl p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[12px] font-bold text-slate-300 block mb-1">الاسم الكامل للمستخدم *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: أحمد رضا"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-xl p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-[12px] font-bold text-slate-300 block mb-1">المسمى الوظيفي / الدور *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: محاسب الشيكات"
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-xl p-2.5 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[12px] font-bold text-slate-300 block mb-1">
                  كلمة المرور {editingUser ? '(اتركه فارغاً للحفاظ على القديمة)' : '*'}
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    placeholder={editingUser ? 'اتركه فارغاً لعدم التغيير' : 'كلمة المرور...'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full bg-[#0c1526] border border-[#1f2c4a] rounded-xl p-2.5 pl-10 text-[13px] text-slate-200 font-bold focus:border-sky-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute left-3 top-3 text-slate-400 hover:text-white"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Status Toggle */}
            <div className="pt-1">
              <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-[#0c1526] border border-[#1f2c4a]">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={e => setEnabled(e.target.checked)}
                  className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
                />
                <span className="text-[12.5px] font-extrabold text-slate-200">
                  حساب نشط ومفعل (يمكنه تسجيل الدخول)
                </span>
              </label>
            </div>

            {/* Granular Permissions Section */}
            <div className="p-4 rounded-xl bg-[#0c1526] border border-[#1f2c4a] space-y-3">
              <h5 className="fd text-[14px] font-extrabold text-amber-300 flex items-center gap-2 border-b border-[#1b2742] pb-2">
                <Lock className="w-4 h-4 text-amber-400" />
                <span>تحديد صلاحيات الوصول والتحكم للمستخدم</span>
              </h5>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12.5px] font-bold text-slate-300">
                <label className="flex items-center gap-2.5 p-2 rounded-lg bg-[#0e182b] hover:bg-[#13223d] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={permissions.canViewDashboard}
                    onChange={e => setPermissions({ ...permissions, canViewDashboard: e.target.checked })}
                    className="w-4 h-4 accent-sky-500 rounded"
                  />
                  <span>📊 عرض لوحة التحكم الرئيسية</span>
                </label>

                <label className="flex items-center gap-2.5 p-2 rounded-lg bg-[#0e182b] hover:bg-[#13223d] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={permissions.canViewCheques}
                    onChange={e => setPermissions({ ...permissions, canViewCheques: e.target.checked })}
                    className="w-4 h-4 accent-sky-500 rounded"
                  />
                  <span>📋 فتح قسم الشيكات البنكية</span>
                </label>

                <label className="flex items-center gap-2.5 p-2 rounded-lg bg-[#0e182b] hover:bg-[#13223d] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={permissions.canViewDedd}
                    onChange={e => setPermissions({ ...permissions, canViewDedd: e.target.checked })}
                    className="w-4 h-4 accent-sky-500 rounded"
                  />
                  <span>🛡️ فتح قسم شيكات الضد</span>
                </label>

                <label className="flex items-center gap-2.5 p-2 rounded-lg bg-[#0e182b] hover:bg-[#13223d] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={permissions.canViewBayan}
                    onChange={e => setPermissions({ ...permissions, canViewBayan: e.target.checked })}
                    className="w-4 h-4 accent-sky-500 rounded"
                  />
                  <span>🧾 فتح قسم القسائم والبيلنج بلان</span>
                </label>

                <label className="flex items-center gap-2.5 p-2 rounded-lg bg-[#0e182b] hover:bg-[#13223d] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={permissions.canViewGuarantees}
                    onChange={e => setPermissions({ ...permissions, canViewGuarantees: e.target.checked })}
                    className="w-4 h-4 accent-amber-500 rounded"
                  />
                  <span>📜 فتح قسم خطابات الضمان</span>
                </label>
              </div>

              {/* Action Permissions */}
              <div className="pt-2 border-t border-[#1b2742] space-y-2">
                <label className="flex items-center gap-2.5 p-2 rounded-lg bg-[#0e182b] hover:bg-[#13223d] cursor-pointer font-extrabold text-[#38bdf8]">
                  <input
                    type="checkbox"
                    checked={permissions.canAddRecords}
                    onChange={e => setPermissions({ ...permissions, canAddRecords: e.target.checked })}
                    className="w-4 h-4 accent-emerald-500 rounded"
                  />
                  <span>➕ السماح بإضافة سجلات جديدة بالنظام</span>
                </label>

                {permissions.canAddRecords && (
                  <div className="mr-6 p-2.5 rounded-lg bg-[#121f38] border border-sky-900/40 text-[11.5px] font-bold space-y-1.5">
                    <span className="text-slate-400 block mb-1">الأنواع المسموح لهذا المستخدم بإضافتها:</span>
                    <div className="flex flex-wrap gap-4">
                      <label className="flex items-center gap-1.5 cursor-pointer text-sky-300">
                        <input
                          type="checkbox"
                          checked={permissions.allowedRecordTypes?.includes('cheques')}
                          onChange={() => toggleRecordType('cheques')}
                          className="accent-sky-500"
                        />
                        <span>شيكات بنكية</span>
                      </label>

                      <label className="flex items-center gap-1.5 cursor-pointer text-rose-300">
                        <input
                          type="checkbox"
                          checked={permissions.allowedRecordTypes?.includes('dedd')}
                          onChange={() => toggleRecordType('dedd')}
                          className="accent-rose-500"
                        />
                        <span>شيكات ضد</span>
                      </label>

                      <label className="flex items-center gap-1.5 cursor-pointer text-violet-300">
                        <input
                          type="checkbox"
                          checked={permissions.allowedRecordTypes?.includes('bayan')}
                          onChange={() => toggleRecordType('bayan')}
                          className="accent-violet-500"
                        />
                        <span>قسائم / بيلنج بلان</span>
                      </label>

                      <label className="flex items-center gap-1.5 cursor-pointer text-amber-300">
                        <input
                          type="checkbox"
                          checked={permissions.allowedRecordTypes?.includes('guarantees')}
                          onChange={() => toggleRecordType('guarantees')}
                          className="accent-amber-500"
                        />
                        <span>خطابات ضمان</span>
                      </label>
                    </div>
                  </div>
                )}

                <label className="flex items-center gap-2.5 p-2 rounded-lg bg-[#0e182b] hover:bg-[#13223d] cursor-pointer font-extrabold text-emerald-400">
                  <input
                    type="checkbox"
                    checked={permissions.canExportExcel}
                    onChange={e => setPermissions({ ...permissions, canExportExcel: e.target.checked })}
                    className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
                  />
                  <span>📊 تصدير البيانات وسحب ملفات Excel</span>
                </label>

                <label className="flex items-center gap-2.5 p-2 rounded-lg bg-[#0e182b] hover:bg-[#13223d] cursor-pointer font-extrabold text-sky-400">
                  <input
                    type="checkbox"
                    checked={permissions.canPrint}
                    onChange={e => setPermissions({ ...permissions, canPrint: e.target.checked })}
                    className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
                  />
                  <span>🖨️ طباعة التقارير والجداول الرسمية</span>
                </label>

                <label className="flex items-center gap-2.5 p-2 rounded-lg bg-[#0e182b] hover:bg-[#13223d] cursor-pointer font-extrabold text-[#f59e0b]">
                  <input
                    type="checkbox"
                    checked={permissions.canEditSettings}
                    onChange={e => setPermissions({ ...permissions, canEditSettings: e.target.checked })}
                    className="w-4 h-4 accent-amber-500 rounded"
                  />
                  <span>⚙️ السماح بتعديل روابط ومصادر Google Sheets</span>
                </label>

                <label className="flex items-center gap-2.5 p-2 rounded-lg bg-[#0e182b] hover:bg-[#13223d] cursor-pointer font-extrabold text-[#c084fc]">
                  <input
                    type="checkbox"
                    checked={permissions.canManageSecurity}
                    onChange={e => setPermissions({ ...permissions, canManageSecurity: e.target.checked })}
                    className="w-4 h-4 accent-purple-500 rounded"
                  />
                  <span>🔐 صلاحيات المسؤول الكاملة (إدارة المستخدمين والأمان)</span>
                </label>
              </div>
            </div>

            <div className="flex gap-2 pt-3">
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl text-[13.5px] font-extrabold bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white shadow-md flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4" />
                <span>حفظ بيانات الحساب والحفظ</span>
              </button>
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="px-5 py-3 rounded-xl text-[13px] font-extrabold bg-[#15223c] border border-[#2a3a60] text-slate-300 hover:text-white"
              >
                إلغاء
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
