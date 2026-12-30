import api, { unwrap } from "./api";
export const getStats = () => api.get("/admin/dashboard/stats").then(unwrap);
export const getUsers = (params) => api.get("/admin/users", { params }).then((r) => r.data);
export const blockUser = (id) => api.patch(`/admin/users/${id}/block`).then((r) => r.data);
export const unblockUser = (id) => api.patch(`/admin/users/${id}/unblock`).then((r) => r.data);
export const getUsageConfig = () => api.get("/admin/usage-config").then(unwrap);
export const updateUsageConfig = (b) => api.patch("/admin/usage-config", b).then(unwrap);
