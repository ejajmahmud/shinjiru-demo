import { createContext, useContext, useEffect, useState } from 'react';
import { api, setToken, clearToken, getToken, goTo } from './api.js';
import { ROLE_KIND } from './roles.js';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [client, setClient] = useState(null);
  const [role, setRole] = useState('client');
  const [mode, setMode] = useState('demo');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    api.meta().then((m) => setMode(m.mode)).catch(() => {});
    const token = getToken();
    if (!token) { setReady(true); return; }
    api.me()
      .then((c) => { setClient(c); if (c.role) setRole(c.role); })
      .catch(() => clearToken())
      .finally(() => setReady(true));
  }, []);

  async function login(email, password, roleId = 'client') {
    const r = await api.login(email, password, roleId);
    setToken(r.token);
    setClient(r.client);
    setRole(r.role || roleId);
    setMode(r.mode);
    return r;
  }

  function logout() {
    clearToken();
    setClient(null);
    setRole('client');
    goTo('/login');
  }

  const roleKind = ROLE_KIND[role] || 'portal';

  return (
    <AuthCtx.Provider value={{ client, role, roleKind, mode, ready, login, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}
