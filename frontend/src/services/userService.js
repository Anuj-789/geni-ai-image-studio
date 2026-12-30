import api, { unwrap } from "./api";
export const getProfile = () => api.get("/users/profile").then(unwrap);
export const updateProfile = (b) => api.put("/users/profile", b).then(unwrap);
export const uploadPhoto = (file) => {
  const fd = new FormData();
  fd.append("profileImage", file);
  return api.post("/users/profile/photo", fd).then(unwrap);
};
export const removePhoto = () => api.delete("/users/profile/photo").then((r) => r.data);
export const changePassword = (b) => api.patch("/users/change-password", b).then((r) => r.data);
