import { UserAccount, SecuritySettings } from '../types';

export async function apiFetchUsers(): Promise<UserAccount[] | null> {
  try {
    const res = await fetch('/api/users');
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.users)) {
        return data.users;
      }
    }
  } catch (e) {
    console.warn('Could not fetch users from server backend:', e);
  }
  return null;
}

export async function apiSaveUsers(users: UserAccount[]): Promise<boolean> {
  try {
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ users }),
    });
    if (res.ok) {
      const data = await res.json();
      return !!data.success;
    }
  } catch (e) {
    console.warn('Could not save users to server backend:', e);
  }
  return false;
}

export async function apiDeleteUser(userId: string): Promise<UserAccount[] | null> {
  try {
    const res = await fetch(`/api/users/${userId}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.users)) {
        return data.users;
      }
    }
  } catch (e) {
    console.warn('Could not delete user from server backend:', e);
  }
  return null;
}

export async function apiFetchSecurity(): Promise<SecuritySettings | null> {
  try {
    const res = await fetch('/api/security');
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.security) {
        return data.security;
      }
    }
  } catch (e) {
    console.warn('Could not fetch security from server backend:', e);
  }
  return null;
}

export async function apiSaveSecurity(security: SecuritySettings): Promise<boolean> {
  try {
    const res = await fetch('/api/security', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ security }),
    });
    if (res.ok) {
      const data = await res.json();
      return !!data.success;
    }
  } catch (e) {
    console.warn('Could not save security settings to server backend:', e);
  }
  return false;
}

export async function apiVerifyLogin(username: string, passHash: string): Promise<{ success: boolean; user?: UserAccount; message?: string }> {
  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, passHash }),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn('Server login verification failed, using fallback:', e);
  }
  return { success: false, message: 'تعذر الاتصال بالخادم. حاول مجدداً.' };
}
