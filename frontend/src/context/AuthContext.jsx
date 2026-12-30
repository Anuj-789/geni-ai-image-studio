import { createContext, useContext, useEffect, useState, useCallback } from "react";
import * as auth from "../services/authService";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("geni_user") || "null"));
  const [token, setToken] = useState(() => localStorage.getItem("geni_token"));
  const [loading, setLoading] = useState(!!localStorage.getItem("geni_token"));

  const persist = (u, t) => {
    if (t) { localStorage.setItem("geni_token", t); setToken(t); }
    if (u) { localStorage.setItem("geni_user", JSON.stringify(u)); setUser(u); }
  };

  const clear = useCallback(() => {
    localStorage.removeItem("geni_token");
    localStorage.removeItem("geni_user");
    setToken(null); setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const d = await auth.me();
      persist(d?.user ?? d, null);
    } catch { /* interceptor handles 401 */ }
  }, []);

  useEffect(() => {
    if (token) refreshUser().finally(() => setLoading(false));
    else setLoading(false);
  }, []); // eslint-disable-line

  const login = async (email, password) => {
  const res = await auth.login({ email, password });
  const d = res?.data ?? res;
  persist(d.user, d.token ?? res.token);
  let u = d.user;
  try {
    const m = await auth.me();
    u = m?.user ?? m ?? u;
    persist(u, null);
  } catch { /* keep login response user */ }
  return u;
};

  const logout = async () => {
    try { await auth.logout(); } catch { /* ignore */ }
    clear();
  };

  return (
    <Ctx.Provider value={{ user, token, loading, isAdmin: user?.role === "admin", login, logout, setUser: (u) => persist(u, null), refreshUser }}>
      {children}
    </Ctx.Provider>
  );
}
