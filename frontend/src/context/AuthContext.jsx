import { useEffect, useState } from 'react';
import apiClient from '../api/axios';
import AuthContext from './auth-context';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    let cancelled = false;
    apiClient.get('/auth/me')
      .then(({ data }) => { if (!cancelled) setUser(data.user); })
      .catch(() => { if (!cancelled) { localStorage.removeItem('token'); setToken(null); setUser(null); } })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [token]);

  const login = async (email, wachtwoord) => {
    const { data } = await apiClient.post('/auth/login', { email, wachtwoord });
    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (naam, email, wachtwoord) => {
    const { data } = await apiClient.post('/auth/register', { naam, email, wachtwoord });
    return data.user;
  };

  const registerVrijwilliger = async (naam, email, wachtwoord, locatie) => {
    const { data } = await apiClient.post('/auth/register/vrijwilliger', { naam, email, wachtwoord, locatie });
    return data;
  };

  const registerOuder = async (naam, email, wachtwoord, kind) => {
    const { data } = await apiClient.post('/auth/register/ouder', { naam, email, wachtwoord, kind });
    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => { localStorage.removeItem('token'); setToken(null); setUser(null); };

  return <AuthContext.Provider value={{ user, token, loading, login, register, registerVrijwilliger, registerOuder, logout }}>{children}</AuthContext.Provider>;
}
