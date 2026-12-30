import api, { unwrap } from "./api";
export const register = (b) => api.post("/auth/register", b).then((r) => r.data);
export const verifyEmail = (b) => api.post("/auth/verify-email", b).then((r) => r.data);
export const resendCode = (b) => api.post("/auth/resend-code", b).then((r) => r.data);
export const login = (b) => api.post("/auth/login", b).then((r) => r.data);
export const me = () => api.get("/auth/me").then((r) => unwrap(r));
export const logout = () => api.post("/auth/logout").then((r) => r.data);
export const forgotPassword = (b) => api.post("/auth/forgot-password", b).then((r) => r.data);
export const resetPassword = (b) => api.post("/auth/reset-password", b).then((r) => r.data);
