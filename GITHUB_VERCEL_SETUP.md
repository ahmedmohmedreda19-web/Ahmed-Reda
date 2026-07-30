# ربط المشروع بـ GitHub وVercel

## قبل التنفيذ

ثبّت Git for Windows من:

`https://git-scm.com/download/win`

بعد التثبيت أغلق Terminal وافتح VS Code من جديد، ثم تحقق:

```powershell
git --version
```

## إنشاء Repository ودفع المشروع

غيّر `YOUR_GITHUB_USERNAME` و`cheques-manager` إلى حسابك واسم المستودع المطلوب.

### الخيار المفضل: GitHub CLI

ثبّت GitHub CLI من:

`https://cli.github.com/`

ثم نفّذ من مجلد المشروع:

```powershell
cd "C:\Users\Ahmed Mohamed\Downloads\ahmed-reda---إدارة-الشيكات-والبيانات"
gh auth login
git init
git branch -M main
git add .
git commit -m "Initial web app release"
gh repo create YOUR_GITHUB_USERNAME/cheques-manager --public --source=. --remote=origin --push
```

سيطلب `gh auth login` تسجيل الدخول عبر المتصفح. لا تضع Token داخل ملف أو ترسله في المحادثة.

### إذا لم تستخدم GitHub CLI

أنشئ Repository فارغاً من GitHub أولاً، بدون README أو .gitignore، ثم نفّذ:

```powershell
cd "C:\Users\Ahmed Mohamed\Downloads\ahmed-reda---إدارة-الشيكات-والبيانات"
git init
git branch -M main
git add .
git commit -m "Initial web app release"
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/cheques-manager.git
git push -u origin main
```

سيطلب GitHub تسجيل الدخول أو المصادقة المناسبة عند `push`.

## ربط GitHub مع Vercel تلقائياً

1. افتح `https://vercel.com/new` وسجّل الدخول بحساب GitHub.
2. اختر Repository `cheques-manager`.
3. اضغط `Import` ثم `Deploy`.
4. اترك Root Directory فارغاً.
5. استخدم الإعدادات التالية:

```text
Framework Preset: Vite
Install Command: npm ci
Build Command: npm run vercel-build
Output Directory: dist
Node.js Version: 22.x
```

ملفا `vercel.json` و`api/[...path].ts` موجودان في المشروع لتشغيل الواجهة وExpress API.

بعد الربط، كل أمر دفع إلى `main` سيطلق Deployment تلقائياً:

```powershell
git add .
git commit -m "Update application"
git push
```

## تنبيه البيانات والأسرار

- `data/store.json` مستبعد من GitHub لأنه يحتوي المستخدمين والإعدادات.
- لا ترفع `.env` أو Telegram token أو أي كلمة مرور.
- تخزين `store.json` داخل Vercel غير دائم؛ للإنتاج استخدم Supabase/PostgreSQL.
- إذا كان Repository عاماً، لا تضع أي أسرار في الكود.
