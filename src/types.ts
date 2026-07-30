export type ChequeStatusType = 'ok' | 'no' | 'rv' | 'x';
export type DeddStatusType = 'qa' | 'ma' | 'x';
export type BayanType = 'v' | 'b'; // 'v' = voucher (قسائم), 'b' = billing plan (بيلنج بلان)

export interface ChequeItem {
  id: string;
  regNo: string;       // رقم القيد
  chequeNo: string;    // رقم الشيك
  bank: string;        // البنك
  date: string;        // التاريخ
  amount: number;      // المبلغ (EGP)
  supplier: string;    // اسم المورد
  supCode: string;     // كود المورد
  project: string;     // المشروع
  statusRaw: string;   // النص الأصلي للحالة
  status: ChequeStatusType;
}

export interface DeddItem {
  id: string;
  year: string;        // سنة الشيك
  sector: string;      // القطاع
  amount: number;      // المبلغ (EGP)
  custCode: string;    // كود العميل
  custName: string;    // اسم العميل
  collector: string;   // المحصل
  replyDate: string;   // تاريخ الرد
  statusRaw: string;   // النص الأصلي
  status: DeddStatusType;
}

export interface BayanItem {
  id: string;
  typeRaw: string;     // قسائم / بيلنج بلان
  type: BayanType;     // 'v' | 'b'
  group: string;       // Sales Group
  delivery: string;    // Delivery No.
  date: string;        // Creation Date
  order: string;       // Sales Order
  custCode: string;    // Customer No.
  custName: string;    // Customer Name
  amount: number;      // Sales Value EGP
}

export interface CustomerSummary {
  name: string;
  code: string;
  vCount: number;
  vAmount: number;
  bCount: number;
  bAmount: number;
  total: number;
}

export interface SheetConfig {
  url: string;
  sheet: string;
  sheet2?: string;
  writeUrl?: string; // optional Apps Script / webhook URL for two-way sync
}

export type GuaranteeStatusType = 'active' | 'expired' | 'released' | 'pending';

export interface GuaranteeItem {
  id: string;
  guaranteeNo: string;  // رقم خطاب الضمان
  bank: string;         // البنك المصدر
  type: string;         // نوع الخطاب (ابتدائي/نهائي/دفعة مقدمة/...)
  custName: string;     // اسم العميل / المستفيد
  custCode: string;     // كود العميل
  sector?: string;      // القطاع كما ورد في الشيت
  project: string;      // المشروع / الجهة
  issueDate: string;    // تاريخ الإصدار
  expiryDate: string;   // تاريخ الانتهاء
  amount: number;       // قيمة الخطاب (EGP)
  statusRaw: string;    // الحالة الأصلية
  status: GuaranteeStatusType;
}

export interface SettingsState {
  cheques: SheetConfig;
  dedd: SheetConfig;
  bayan: SheetConfig;
  guarantees: SheetConfig;
}

export interface SecuritySettings {
  passHash?: string;
  tgToken?: string;
  tgChat?: string;
  approvalMode?: boolean;
}

export interface UserPermissions {
  canViewDashboard: boolean;
  canViewCheques: boolean;
  canViewDedd: boolean;
  canViewBayan: boolean;
  canViewGuarantees?: boolean;
  canAddRecords: boolean;
  allowedRecordTypes: ('cheques' | 'dedd' | 'bayan' | 'guarantees')[];
  canExportExcel: boolean;
  canPrint: boolean;
  canEditSettings: boolean;
  canManageSecurity: boolean;
}

export interface UserAccount {
  id: string;
  username: string;
  name: string;
  role: string;
  passHash: string;
  enabled: boolean;
  permissions: UserPermissions;
  createdAt: string;
}

export type SourceMode = 'demo' | 'live' | 'cache' | 'err' | 'load';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'ok' | 'err' | 'info';
}

export type ActiveTab = 'dashboard' | 'cheques' | 'dedd' | 'bayan' | 'guarantees';
