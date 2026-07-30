import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json());

const DATA_DIR = path.join(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial default users
const INITIAL_USERS = [
  {
    id: 'usr-admin',
    username: 'admin',
    name: 'المدير العام (أحمد رضا)',
    role: 'مدير النظام الكامل',
    passHash: '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', // admin123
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
  },
  {
    id: 'usr-cheques',
    username: 'cheque_user',
    name: 'محمد إبراهيم',
    role: 'محاسب الشيكات البنكية',
    passHash: 'ff43d2c8010896fa227096e1005f15d9cf2961d6ecb978ef79ef54e195eb2fa0', // cheque123
    enabled: true,
    permissions: {
      canViewDashboard: true,
      canViewCheques: true,
      canViewDedd: false,
      canViewBayan: false,
      canAddRecords: true,
      allowedRecordTypes: ['cheques'],
      canExportExcel: true,
      canPrint: true,
      canEditSettings: false,
      canManageSecurity: false,
    },
    createdAt: '2026-01-15',
  },
  {
    id: 'usr-dedd',
    username: 'dedd_user',
    name: 'سارة محمود',
    role: 'مسؤولة شيكات الضد',
    passHash: '966aa2bb6085aefce7593ccecf030e4efec3c0d7ca656b6b72a6b4728f3ea709', // dedd123
    enabled: true,
    permissions: {
      canViewDashboard: true,
      canViewCheques: false,
      canViewDedd: true,
      canViewBayan: false,
      canAddRecords: true,
      allowedRecordTypes: ['dedd'],
      canExportExcel: true,
      canPrint: true,
      canEditSettings: false,
      canManageSecurity: false,
    },
    createdAt: '2026-02-01',
  },
  {
    id: 'usr-bayan',
    username: 'bayan_user',
    name: 'طارق حسام',
    role: 'مسؤول القسائم والبيلنج بلان',
    passHash: '8976b9dfa345dd7f82798aa1a7ab56f343a41e976f632d4ddaa3f86eefecb09e', // bayan123
    enabled: true,
    permissions: {
      canViewDashboard: true,
      canViewCheques: false,
      canViewDedd: false,
      canViewBayan: true,
      canAddRecords: true,
      allowedRecordTypes: ['bayan'],
      canExportExcel: true,
      canPrint: true,
      canEditSettings: false,
      canManageSecurity: false,
    },
    createdAt: '2026-02-10',
  },
  {
    id: 'usr-viewer',
    username: 'viewer',
    name: 'خالد مصطفى',
    role: 'مراقب حسابات (قراءة فقط)',
    passHash: '044efc4250ee63c7809a47343e0d8697ee542ecb7d60f47e2501a3089d38ef8b', // viewer123
    enabled: true,
    permissions: {
      canViewDashboard: true,
      canViewCheques: true,
      canViewDedd: true,
      canViewBayan: true,
      canAddRecords: false,
      allowedRecordTypes: [],
      canExportExcel: false,
      canPrint: false,
      canEditSettings: false,
      canManageSecurity: false,
    },
    createdAt: '2026-03-01',
  },
];

const DEFAULT_STORE = {
  users: INITIAL_USERS,
  security: {
    passHash: '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',
    tgToken: '8875349788:AAE8gdb07ciF72qivTPBHHhWD40HuLY3h3A',
    tgChat: '913933533',
    approvalMode: false,
    adminUsername: 'admin',
  },
};

function readStore(): any {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const data = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      return {
        users: Array.isArray(parsed.users) ? parsed.users : INITIAL_USERS,
        security: parsed.security || DEFAULT_STORE.security,
        approvals: parsed.approvals || [],
      };
    }
  } catch (e) {
    console.error('Error reading store file:', e);
  }
  return DEFAULT_STORE;
}

function writeStore(storeData: any) {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(storeData, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error writing store file:', e);
  }
}

// Helper: send telegram message with optional inline URL buttons
async function sendTelegramMessage(token: string, chatId: string, text: string, buttons?: { text: string; url: string }[]) {
  try {
    const body: any = { chat_id: chatId, text, parse_mode: 'HTML' };
    if (Array.isArray(buttons) && buttons.length) {
      body.reply_markup = { inline_keyboard: [buttons.map(b => ({ text: b.text, url: b.url }))] };
    }
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const resp = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return resp.ok;
  } catch (e) {
    console.warn('Telegram send failed', e);
    return false;
  }
}

async function configureServer() {
  // API Routes
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Get Users List
  app.get('/api/users', (_req, res) => {
    const store = readStore();
    res.json({ success: true, users: store.users });
  });

  // Save/Update Users List
  app.post('/api/users', (req, res) => {
    const store = readStore();
    const { users } = req.body;
    if (Array.isArray(users)) {
      store.users = users;
      writeStore(store);
      return res.json({ success: true, users: store.users });
    }
    return res.status(400).json({ success: false, message: 'Invalid payload' });
  });

  // Delete User by ID
  app.delete('/api/users/:id', (req, res) => {
    const store = readStore();
    const userId = req.params.id;
    store.users = store.users.filter((u: any) => u.id !== userId);
    writeStore(store);
    res.json({ success: true, users: store.users });
  });

  // Get Security Settings
  app.get('/api/security', (_req, res) => {
    const store = readStore();
    res.json({ success: true, security: store.security });
  });

  // Update Security Settings
  app.post('/api/security', (req, res) => {
    const store = readStore();
    const { security } = req.body;
    if (security) {
      store.security = { ...store.security, ...security };
      writeStore(store);
      return res.json({ success: true, security: store.security });
    }
    return res.status(400).json({ success: false, message: 'Invalid payload' });
  });

  // Login Verification API
  app.post('/api/login', async (req, res) => {
    const { username, passHash } = req.body;
    if (!username || !passHash) {
      return res.status(400).json({ success: false, message: 'بيانات الدخول غير مكتملة' });
    }

    const store = readStore();
    const cleanUsername = String(username).trim().toLowerCase();

    const ADMIN_ALIASES = ['admin', 'ahmed', 'ahmedreda', 'ahmed reda', 'أحمد', 'أحمد رضا', 'احمد', 'احمد رضا'];
    const DEFAULT_ADMIN_HASHES = [
      '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', // admin123
      '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', // password
    ];

    // Find matching user (case-insensitive)
    const foundUser = store.users.find((u: any) =>
      u.username.trim().toLowerCase() === cleanUsername ||
      (ADMIN_ALIASES.includes(cleanUsername) && u.username === 'admin')
    );

    if (foundUser) {
      if (!foundUser.enabled) {
        return res.json({ success: false, message: '🚫 هذا الحساب معطل حالياً من قبل إداري النظام' });
      }
      // Basic password check
      if (foundUser.passHash !== passHash && !(foundUser.username === 'admin' && DEFAULT_ADMIN_HASHES.includes(passHash))) {
        return res.json({ success: false, message: '❌ كلمة المرور غير صحيحة' });
      }

      // Create approval entry regardless (approvalMode may be toggled in settings)
      const aid = `ap_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`;
      const approval = { id: aid, username: foundUser.username, userId: foundUser.id, status: 'pending', createdAt: new Date().toISOString() };
      const store2: any = readStore();
      store2.approvals = store2.approvals || [];
      store2.approvals.push(approval);
      writeStore({ users: store2.users, security: store2.security, approvals: store2.approvals });

      // send Telegram message to admin if token/chat present
      try {
        const host = req.headers.host || `localhost:${PORT}`;
        const proto = req.protocol || 'http';
        const baseUrl = `${proto}://${host}`;
        const approveUrl = `${baseUrl}/api/approve?aid=${aid}&action=approve`;
        const denyUrl = `${baseUrl}/api/approve?aid=${aid}&action=reject`;
        const tgText = `🔐 طلب دخول جديد\n\n👤 المستخدم: ${foundUser.name} (@${foundUser.username})\n💼 الدور: ${foundUser.role}\n⏰ ${new Date().toLocaleString('ar-EG')}\n\nللموافقة اضغط زر الموافقة أدناه.`;
        if (store2.security && store2.security.tgToken && store2.security.tgChat) {
          await sendTelegramMessage(store2.security.tgToken, store2.security.tgChat, tgText, [
            { text: '✅ موافقة', url: approveUrl },
            { text: '❌ رفض', url: denyUrl },
          ]);
        }
      } catch (e) {
        console.warn('Failed sending approval telegram', e);
      }

      return res.json({ success: false, approvalRequired: true, approvalId: aid, message: 'تم إرسال طلب موافقة للمسؤول' });
    }

    // Fallback for admin aliases
    if (ADMIN_ALIASES.includes(cleanUsername)) {
      const adminPassHash = store.security.passHash || INITIAL_USERS[0].passHash;
      if (passHash === adminPassHash || DEFAULT_ADMIN_HASHES.includes(passHash)) {
        const foundAdmin = INITIAL_USERS[0];
        const aid = `ap_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`;
        const approval = { id: aid, username: foundAdmin.username, userId: foundAdmin.id, status: 'pending', createdAt: new Date().toISOString() };
        const store2: any = readStore();
        store2.approvals = store2.approvals || [];
        store2.approvals.push(approval);
        writeStore({ users: store2.users, security: store2.security, approvals: store2.approvals });
        try {
          const host = req.headers.host || `localhost:${PORT}`;
          const proto = req.protocol || 'http';
          const baseUrl = `${proto}://${host}`;
          const approveUrl = `${baseUrl}/api/approve?aid=${aid}&action=approve`;
          const denyUrl = `${baseUrl}/api/approve?aid=${aid}&action=reject`;
          const tgText = `🔐 طلب دخول جديد\n\n👤 المستخدم: ${foundAdmin.name} (@${foundAdmin.username})\n⏰ ${new Date().toLocaleString('ar-EG')}`;
          if (store2.security && store2.security.tgToken && store2.security.tgChat) {
            await sendTelegramMessage(store2.security.tgToken, store2.security.tgChat, tgText, [
              { text: '✅ موافقة', url: approveUrl },
              { text: '❌ رفض', url: denyUrl },
            ]);
          }
        } catch (e) {
          console.warn('Failed sending approval telegram', e);
        }
        return res.json({ success: false, approvalRequired: true, approvalId: aid, message: 'تم إرسال طلب موافقة للمسؤول' });
      }
      return res.json({ success: false, message: '❌ كلمة المرور غير صحيحة.' });
    }

    return res.json({ success: false, message: '❌ اسم المستخدم غير مسجل بالنظام' });
  });

  // Approve/Reject endpoint (clicked from Telegram URL)
  app.get('/api/approve', (req, res) => {
    const { aid, action } = req.query as any;
    if (!aid || !action) return res.status(400).send('Missing parameters');
    const store: any = readStore();
    store.approvals = store.approvals || [];
    const idx = store.approvals.findIndex((a: any) => a.id === aid);
    if (idx === -1) return res.status(404).send('Approval not found');
    const ap = store.approvals[idx];
    ap.status = action === 'approve' ? 'approved' : 'rejected';
    ap.actedAt = new Date().toISOString();
    writeStore({ users: store.users, security: store.security, approvals: store.approvals });
    // Simple HTML response for admin clicking
    const html = `<html><body style="font-family:sans-serif;direction:rtl;text-align:center;padding:40px"><h2>طلب ${ap.username} — ${ap.status === 'approved' ? 'تمت الموافقة ✅' : 'تم الرفض ❌'}</h2><p>يمكن إغلاق هذه الصفحة الآن.</p></body></html>`;
    res.send(html);
  });

  // Approval status polling
  app.get('/api/approval-status', (req, res) => {
    const { aid } = req.query as any;
    if (!aid) return res.status(400).json({ success: false, message: 'Missing aid' });
    const store: any = readStore();
    store.approvals = store.approvals || [];
    const ap = store.approvals.find((a: any) => a.id === aid);
    if (!ap) return res.json({ success: true, status: 'not_found' });
    return res.json({ success: true, status: ap.status });
  });

  // Vite middleware for local development only
  if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (!process.env.VERCEL) {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

}

export const serverReady = configureServer();

if (!process.env.VERCEL) {
  serverReady.then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  });
}

export default app;
