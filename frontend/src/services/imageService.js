import api, { unwrap } from "./api";
export const getStyles = () => api.get("/images/styles").then(unwrap);
export const getUsage = () => api.get("/images/usage").then(unwrap);
export const textToImage = (b) => api.post("/images/text-to-image", b).then(unwrap);
export const exploreStyles = (b) => api.post("/images/explore-styles", b).then(unwrap);
export const getMyImages = (page = 1, limit = 12) => api.get(`/images/my-images?page=${page}&limit=${limit}`).then((r) => r.data);
export const getRecent = (limit = 8) => api.get(`/images/recent?limit=${limit}`).then(unwrap);
export const getFavorites = () => api.get("/images/favorites").then((r) => r.data);
export const getImage = (id) => api.get(`/images/${id}`).then(unwrap);
export const getHistory = (id) => api.get(`/images/${id}/history`).then(unwrap);
export const deleteImage = (id) => api.delete(`/images/${id}`).then((r) => r.data);
export const setFavorite = (id, isFavorite) => api.patch(`/images/${id}/favorite`, { isFavorite }).then((r) => r.data);
// NOTE: regenerate route path is not in docs. Adjust here if your route differs.
export const regenerate = (id) => api.post(`/images/${id}/regenerate`).then(unwrap);
