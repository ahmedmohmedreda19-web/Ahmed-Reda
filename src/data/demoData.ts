import { ChequeItem, DeddItem, BayanItem, GuaranteeItem, ChequeStatusType, DeddStatusType, BayanType, GuaranteeStatusType } from '../types';

export const parseAmount = (v: any): number => {
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  const s = String(v ?? '').replace(/[^\d.\-]/g, '');
  const n = parseFloat(s);
  return isFinite(n) ? n : 0;
};

export const normalizeString = (s: any): string => {
  return String(s ?? '')
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ');
};

export const chequeStatusFromRaw = (raw: string): ChequeStatusType => {
  const s = normalizeString(raw);
  if (s.includes('مراجع')) return 'rv';
  if (s.includes('لم يتم') || s.includes('لم تتم') || (s.startsWith('لم') && !s.includes('تسليم'))) return 'no';
  if (s.includes('تم')) return 'ok';
  return 'x';
};

export const deddStatusFromRaw = (raw: string): DeddStatusType => {
  const s = normalizeString(raw);
  if (s.includes('مرتد')) return 'ma';
  if (s.includes('قايم') || s.includes('قائم')) return 'qa';
  return 'x';
};

export const guaranteeStatusFromRaw = (raw: string): GuaranteeStatusType => {
  const s = normalizeString(raw);
  if (s.includes('منتهي') || s.includes('انتهي') || s.includes('منتهيه') || s.includes('expired')) return 'expired';
  if (s.includes('مسترد') || s.includes('مفرج') || s.includes('مفرغ') || s.includes('ملغى') || s.includes('released')) return 'released';
  if (s.includes('معلق') || s.includes('تجديد') || s.includes('مراجعة') || s.includes('pending')) return 'pending';
  return 'active';
};

export const bayanTypeFromDelivery = (deliveryNo: string): BayanType => {
  const s = String(deliveryNo || '').trim().toLowerCase();
  if (s.includes('bill') || s.startsWith('bl')) return 'b';
  return 'v';
};

export const INITIAL_CHEQUES: ChequeItem[] = [
  { id: 'cq-1', regNo: 'Q-2601', chequeNo: '0019284', bank: 'البنك الأهلي المصري', date: '2026-01-12', amount: 485000, supplier: 'المصرية المتحدة للصلب', supCode: 'SUP-104', project: 'كمبوند زايد 2000', statusRaw: 'تم التسليم', status: 'ok' },
  { id: 'cq-2', regNo: 'Q-2602', chequeNo: '0019301', bank: 'بنك مصر', date: '2026-01-15', amount: 240000, supplier: 'مجموعة الأمل للمقاولات', supCode: 'SUP-021', project: 'مول ريفيرا — العاصمة الإدارية', statusRaw: 'تم التسليم', status: 'ok' },
  { id: 'cq-3', regNo: 'Q-2603', chequeNo: '0019355', bank: 'CIB', date: '2026-01-18', amount: 1250000, supplier: 'سان جوبان مصر للزجاج', supCode: 'SUP-118', project: 'كمبوند زايد 2000', statusRaw: 'قيد المراجعة', status: 'rv' },
  { id: 'cq-4', regNo: 'Q-2604', chequeNo: '0019360', bank: 'بنك QNB الأهلي', date: '2026-01-22', amount: 96500, supplier: 'النيل للتوريدات الكهربائية', supCode: 'SUP-033', project: 'مشروع سكن مصر — المنصورة', statusRaw: 'لم يتم التسليم', status: 'no' },
  { id: 'cq-5', regNo: 'Q-2605', chequeNo: '0019402', bank: 'البنك الأهلي المصري', date: '2026-01-25', amount: 730000, supplier: 'المصرية المتحدة للصلب', supCode: 'SUP-104', project: 'توسعات مصنع 6 أكتوبر', statusRaw: 'تم التسليم', status: 'ok' },
  { id: 'cq-6', regNo: 'Q-2606', chequeNo: '0019410', bank: 'بنك القاهرة', date: '2026-02-02', amount: 158000, supplier: 'شركة الدلتا للأسمنت', supCode: 'SUP-072', project: 'كمبوند زايد 2000', statusRaw: 'تم التسليم', status: 'ok' },
  { id: 'cq-7', regNo: 'Q-2607', chequeNo: '0019431', bank: 'كريدي أجريكول', date: '2026-02-05', amount: 415000, supplier: 'الشرق الأوسط للصناعات الخشبية', supCode: 'SUP-095', project: 'مول ريفيرا — العاصمة الإدارية', statusRaw: 'قيد المراجعة', status: 'rv' },
  { id: 'cq-8', regNo: 'Q-2608', chequeNo: '0019466', bank: 'بنك الإسكندرية', date: '2026-02-09', amount: 890000, supplier: 'مجموعة الأمل للمقاولات', supCode: 'SUP-021', project: 'قرية لافيستا — الساحل الشمالي', statusRaw: 'لم يتم التسليم', status: 'no' },
  { id: 'cq-9', regNo: 'Q-2609', chequeNo: '0019480', bank: 'بنك مصر', date: '2026-02-12', amount: 64500, supplier: 'النيل للتوريدات الكهربائية', supCode: 'SUP-033', project: 'مشروع سكن مصر — المنصورة', statusRaw: 'تم التسليم', status: 'ok' },
  { id: 'cq-10', regNo: 'Q-2610', chequeNo: '0019512', bank: 'CIB', date: '2026-02-16', amount: 2350000, supplier: 'المصرية المتحدة للصلب', supCode: 'SUP-104', project: 'كمبوند زايد 2000', statusRaw: 'تم التسليم', status: 'ok' },
  { id: 'cq-11', regNo: 'Q-2611', chequeNo: '0019540', bank: 'البنك الأهلي المصري', date: '2026-02-19', amount: 128500, supplier: 'مصر للألومنيوم — توريدات', supCode: 'SUP-141', project: 'توسعات مصنع 6 أكتوبر', statusRaw: 'قيد المراجعة', status: 'rv' },
  { id: 'cq-12', regNo: 'Q-2612', chequeNo: '0019558', bank: 'فيصل الإسلامي', date: '2026-02-24', amount: 342000, supplier: 'شركة الدلتا للأسمنت', supCode: 'SUP-072', project: 'مول ريفيرا — العاصمة الإدارية', statusRaw: 'تم التسليم', status: 'ok' },
  { id: 'cq-13', regNo: 'Q-2613', chequeNo: '0019590', bank: 'بنك QNB الأهلي', date: '2026-03-01', amount: 560000, supplier: 'سان جوبان مصر للزجاج', supCode: 'SUP-118', project: 'قرية لافيستا — الساحل الشمالي', statusRaw: 'لم يتم التسليم', status: 'no' },
  { id: 'cq-14', regNo: 'Q-2614', chequeNo: '0019611', bank: 'بنك القاهرة', date: '2026-03-04', amount: 78900, supplier: 'الشرق الأوسط للصناعات الخشبية', supCode: 'SUP-095', project: 'مشروع سكن مصر — المنصورة', statusRaw: 'تم التسليم', status: 'ok' },
  { id: 'cq-15', regNo: 'Q-2615', chequeNo: '0019638', bank: 'بنك مصر', date: '2026-03-08', amount: 1730000, supplier: 'مجموعة الأمل للمقاولات', supCode: 'SUP-021', project: 'كمبوند زايد 2000', statusRaw: 'قيد المراجعة', status: 'rv' },
  { id: 'cq-16', regNo: 'Q-2616', chequeNo: '0019664', bank: 'CIB', date: '2026-03-12', amount: 215000, supplier: 'النيل للتوريدات الكهربائية', supCode: 'SUP-033', project: 'توسعات مصنع 6 أكتوبر', statusRaw: 'تم التسليم', status: 'ok' },
  { id: 'cq-17', regNo: 'Q-2617', chequeNo: '0019680', bank: 'البنك الأهلي المصري', date: '2025-12-18', amount: 925000, supplier: 'المصرية المتحدة للصلب', supCode: 'SUP-104', project: 'مول ريفيرا — العاصمة الإدارية', statusRaw: 'تم التسليم', status: 'ok' },
  { id: 'cq-18', regNo: 'Q-2618', chequeNo: '0019695', bank: 'كريدي أجريكول', date: '2025-12-22', amount: 67800, supplier: 'شركة الدلتا للأسمنت', supCode: 'SUP-072', project: 'قرية لافيستا — الساحل الشمالي', statusRaw: 'لم يتم التسليم', status: 'no' }
];

export const INITIAL_DEDD: DeddItem[] = [
  { id: 'dd-1', year: '2026', sector: 'المقاولات', amount: 320000, custCode: 'C-201', custName: 'شركة الرواد للتطوير العقاري', collector: 'أحمد سمير', replyDate: '2026-01-20', statusRaw: 'قائمة', status: 'qa' },
  { id: 'dd-2', year: '2026', sector: 'الصناعي', amount: 145000, custCode: 'C-118', custName: 'المتحدة للصناعات الغذائية', collector: 'هالة يوسف', replyDate: '2026-02-02', statusRaw: 'قائمة', status: 'qa' },
  { id: 'dd-3', year: '2025', sector: 'المقاولات', amount: 780000, custCode: 'C-204', custName: 'النخبة للاستثمار العقاري', collector: 'محمد فوزي', replyDate: '2025-12-14', statusRaw: 'مرتدة', status: 'ma' },
  { id: 'dd-4', year: '2026', sector: 'التجاري', amount: 96500, custCode: 'C-310', custName: 'سما للتوريدات العمومية', collector: 'شيماء عادل', replyDate: '2026-01-28', statusRaw: 'قائمة', status: 'qa' },
  { id: 'dd-5', year: '2025', sector: 'الحكومي', amount: 410000, custCode: 'C-402', custName: 'هيئة المجتمعات — مشروع دار مصر', collector: 'مصطفى كامل', replyDate: '2025-11-30', statusRaw: 'قائمة', status: 'qa' },
  { id: 'dd-6', year: '2026', sector: 'المقاولات', amount: 225000, custCode: 'C-201', custName: 'شركة الرواد للتطوير العقاري', collector: 'أحمد سمير', replyDate: '2026-02-11', statusRaw: 'مرتدة', status: 'ma' },
  { id: 'dd-7', year: '2024', sector: 'الصناعي', amount: 187500, custCode: 'C-121', custName: 'الدلتا للسكر والصناعات المغذية', collector: 'هالة يوسف', replyDate: '2024-09-08', statusRaw: 'قائمة', status: 'qa' },
  { id: 'dd-8', year: '2025', sector: 'السكني', amount: 68000, custCode: 'C-512', custName: 'اتحاد ملاك زهراء المعادي', collector: 'محمد فوزي', replyDate: '2025-10-19', statusRaw: 'قائمة', status: 'qa' },
  { id: 'dd-9', year: '2026', sector: 'التجاري', amount: 540000, custCode: 'C-315', custName: 'المجموعة الدولية للتوزيع', collector: 'شيماء عادل', replyDate: '2026-03-05', statusRaw: 'قائمة', status: 'qa' },
  { id: 'dd-10', year: '2024', sector: 'المقاولات', amount: 930000, custCode: 'C-208', custName: 'مصر الجديدة للإسكان والتعمير', collector: 'مصطفى كامل', replyDate: '2024-06-25', statusRaw: 'مرتدة', status: 'ma' }
];

export const INITIAL_BAYAN: BayanItem[] = [
  { id: 'by-1', typeRaw: 'قسائم', type: 'v', group: 'B01', delivery: 'DL-5001', date: '2026-01-10', order: 'SO-8841', custCode: 'C-201', custName: 'شركة الرواد للتطوير العقاري', amount: 185000 },
  { id: 'by-2', typeRaw: 'بيلنج بلان', type: 'b', group: 'CIT', delivery: 'BL-2201', date: '2026-01-14', order: 'SO-8856', custCode: 'C-310', custName: 'سما للتوريدات العمومية', amount: 96500 },
  { id: 'by-3', typeRaw: 'قسائم', type: 'v', group: '26', delivery: 'DL-5002', date: '2026-01-21', order: 'SO-8863', custCode: 'C-118', custName: 'المتحدة للصناعات الغذائية', amount: 74200 },
  { id: 'by-4', typeRaw: 'قسائم', type: 'v', group: 'GA', delivery: 'DL-5003', date: '2026-01-27', order: 'SO-8870', custCode: 'C-512', custName: 'اتحاد ملاك زهراء المعادي', amount: 38000 },
  { id: 'by-5', typeRaw: 'بيلنج بلان', type: 'b', group: 'B11', delivery: 'BL-2202', date: '2026-02-03', order: 'SO-8879', custCode: 'C-204', custName: 'النخبة للاستثمار العقاري', amount: 410000 },
  { id: 'by-6', typeRaw: 'قسائم', type: 'v', group: 'B02', delivery: 'DL-5004', date: '2026-02-08', order: 'SO-8885', custCode: 'C-315', custName: 'المجموعة الدولية للتوزيع', amount: 225000 },
  { id: 'by-7', typeRaw: 'بيلنج بلان', type: 'b', group: 'B04', delivery: 'BL-2203', date: '2026-02-13', order: 'SO-8891', custCode: 'C-402', custName: 'هيئة المجتمعات — دار مصر', amount: 165000 },
  { id: 'by-8', typeRaw: 'قسائم', type: 'v', group: 'B13', delivery: 'DL-5005', date: '2026-02-18', order: 'SO-8898', custCode: 'C-121', custName: 'الدلتا للسكر والصناعات المغذية', amount: 58400 },
  { id: 'by-9', typeRaw: 'قسائم', type: 'v', group: '34', delivery: 'DL-5006', date: '2026-02-23', order: 'SO-8904', custCode: 'C-518', custName: 'كمبوند جاردن سيتي — اتحاد ملاك', amount: 120000 },
  { id: 'by-10', typeRaw: 'بيلنج بلان', type: 'b', group: 'B21', delivery: 'BL-2204', date: '2026-03-02', order: 'SO-8912', custCode: 'C-208', custName: 'مصر الجديدة للإسكان والتعمير', amount: 340000 },
  { id: 'by-11', typeRaw: 'قسائم', type: 'v', group: 'B01', delivery: 'DL-5010', date: '2026-03-05', order: 'SO-8920', custCode: '40000050', custName: 'الشركة الشقيقة للتطوير', amount: 210000 },
  { id: 'by-12', typeRaw: 'بيلنج بلان', type: 'b', group: 'B05', delivery: 'BL-2210', date: '2026-03-08', order: 'SO-8925', custCode: '3000150', custName: 'حساب مشتريات الموظفين', amount: 45000 },
  { id: 'by-13', typeRaw: 'قسائم', type: 'v', group: 'B01', delivery: 'DL-5015', date: '2026-03-10', order: 'SO-8930', custCode: '3108333', custName: 'حساب موظف خاص (كود 3108333)', amount: 62000 }
];

export const INITIAL_GUARANTEES: GuaranteeItem[] = [
  { id: 'lg-1', guaranteeNo: 'LG-2026-001', bank: 'البنك الأهلي المصري', type: 'نهائي', custName: 'شركة الرواد للتطوير العقاري', custCode: 'C-201', project: 'مشروع كمبوند زايد 2000', issueDate: '2026-01-05', expiryDate: '2026-12-31', amount: 500000, statusRaw: 'ساري', status: 'active' },
  { id: 'lg-2', guaranteeNo: 'LG-2026-002', bank: 'CIB', type: 'دفعة مقدمة', custName: 'هيئة المجتمعات — دار مصر', custCode: 'C-402', project: 'تطوير القطاع الثالث', issueDate: '2026-01-15', expiryDate: '2026-07-15', amount: 1250000, statusRaw: 'ساري', status: 'active' },
  { id: 'lg-3', guaranteeNo: 'LG-2026-003', bank: 'بنك مصر', type: 'ابتدائي', custName: 'المتحدة للصناعات الغذائية', custCode: 'C-118', project: 'مناقصة التوريدات السنوية', issueDate: '2026-02-01', expiryDate: '2026-05-01', amount: 300000, statusRaw: 'قيد التجديد', status: 'pending' },
  { id: 'lg-4', guaranteeNo: 'LG-2025-089', bank: 'بنك QNB الأهلي', type: 'نهائي', custName: 'النخبة للاستثمار العقاري', custCode: 'C-204', project: 'مول ريفيرا العاصمة الإدارية', issueDate: '2025-03-10', expiryDate: '2026-03-10', amount: 850000, statusRaw: 'منتهي', status: 'expired' },
  { id: 'lg-5', guaranteeNo: 'LG-2025-054', bank: 'بنك القاهرة', type: 'صيانة ومواصفات', custName: 'مصر الجديدة للإسكان والتعمير', custCode: 'C-208', project: 'مجمع الخدمية والتجاري', issueDate: '2025-01-20', expiryDate: '2026-01-20', amount: 420000, statusRaw: 'مسترد', status: 'released' },
  { id: 'lg-6', guaranteeNo: 'LG-2026-004', bank: 'كريدي أجريكول', type: 'نهائي', custName: 'الشركة الشقيقة للتطوير', custCode: '40000050', project: 'مشروع التوسعات الجديدة', issueDate: '2026-02-18', expiryDate: '2027-02-18', amount: 950000, statusRaw: 'ساري', status: 'active' },
  { id: 'lg-7', guaranteeNo: 'LG-2026-005', bank: 'البنك الأهلي المصري', type: 'دفعة مقدمة', custName: 'سما للتوريدات العمومية', custCode: 'C-310', project: 'تجهيزات المبنى الرئيسي', issueDate: '2026-03-01', expiryDate: '2026-09-01', amount: 680000, statusRaw: 'ساري', status: 'active' }
];
