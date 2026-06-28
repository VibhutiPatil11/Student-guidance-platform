import api from "./api";

export const getRecommendations = async (data) => {
  const response = await api.post(
    "/recommendations/generate",
    data
  );

  return response.data;
};

export const getRecommendationHistory = async (
  userId
) => {
  const response = await api.get(
    `/recommendations/history/${userId}`
  );

  return response.data;
};