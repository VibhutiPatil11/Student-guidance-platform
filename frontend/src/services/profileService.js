import api from "./api";

export const getProfile = async (userId) => {
  const response = await api.get(`/profile/view/${userId}`);
  return response.data;
};

export const saveProfile = async (profileData) => {
  const response = await api.post("/profile/save", profileData);
  return response.data;
};
