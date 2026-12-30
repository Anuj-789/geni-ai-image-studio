import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api" });

api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem("geni_token");
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const url = err.config?.url || "";
    if (err.response?.status === 401 && !url.includes("/auth/login")) {
      localStorage.removeItem("geni_token");
      localStorage.removeItem("geni_user");
      if (!location.pathname.startsWith("/login")) location.href = "/login?expired=1";
    }
    return Promise.reject(err);
  }
);

export const unwrap = (res) => res?.data?.data ?? res?.data;
export const errMsg = (e) => e?.response?.data?.message || e?.message || "Something went wrong";

export const toList = (d, keys = ["images", "items", "results", "users"]) => {
  if (Array.isArray(d)) return d;
  for (const k of keys) if (Array.isArray(d?.[k])) return d[k];
  if (Array.isArray(d?.data)) return d.data;
  return [];
};

export default api;
