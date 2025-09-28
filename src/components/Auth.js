// src/components/Auth.js
import React, { useEffect, useState } from 'react';
import { account } from '../appwrite';

export function LoginForm({ onAuth }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');

  async function handleLogin(e) {
    e.preventDefault();
    setErr('');
    try {
      await account.createEmailPasswordSession({ email, password });
      const me = await account.get();
      onAuth?.(me);
    } catch (error) {
      setErr(error?.message || 'Login failed');
    }
  }

  return (
    <form onSubmit={handleLogin} style={{ display: 'grid', gap: 8 }}>
      <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
      <button type="submit">Login</button>
      {err && <div style={{ color: 'red' }}>{err}</div>}
    </form>
  );
}

export function LogoutButton({ onLogout }) {
  async function handleLogout() {
    try {
      await account.deleteSession('current');
    } finally {
      onLogout?.();
    }
  }
  return <button onClick={handleLogout}>Logout</button>;
}

export function useCurrentUser() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    account.get().then(
      u => { if (mounted) { setUser(u); setReady(true); } },
      () => { if (mounted) { setUser(null); setReady(true); } }
    );
    return () => { mounted = false; };
  }, []);
  return { user, ready, setUser };
}
