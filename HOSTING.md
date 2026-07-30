# نشر نسخة الويب على Vercel

هذا المشروع يعمل كـ Node/Express web service وليس كملفات static فقط، لأن تسجيل الدخول وواجهات API وتخزين الإعدادات تعمل داخل `server.ts`.

## Vercel

تمت إضافة `vercel.json` و`api/index.ts` لتشغيل الواجهة وExpress API كـ Vercel Serverless Function:

- Build: `npm run build`
- Static output: `dist`
- API: `/api/*`

بعد ربط المستودع في Vercel سيظهر رابط عام مثل:

`https://cheques-manager.vercel.app`

## ملاحظات التخزين

- Vercel Functions قصيرة العمر، لذلك `data/store.json` ليس تخزيناً دائماً مضموناً. للإنتاج الحقيقي انقل البيانات إلى PostgreSQL أو Supabase.
- لا تضع Telegram token أو أي مفاتيح سرية داخل الملفات. أضفها من Render Environment Variables.

## خطوات الربط

1. أنشئ Repository على GitHub وارفع المشروع.
2. افتح Vercel واختر `Add New...` ثم `Project`.
3. اختر Repository المشروع واضغط `Deploy`.
4. استخدم الرابط الذي يظهر في صفحة المشروع.

كل Push جديد إلى الفرع المرتبط سيبدأ Deploy تلقائياً.
