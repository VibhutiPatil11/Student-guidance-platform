import api from "./api";

export const submitAssessment = async (assessmentData) => {
  const response = await api.post("/assessment/submit", assessmentData);
  return response.data;
};

export const getAssessmentHistory = async (userId) => {
  const response = await api.get(`/assessment/history/${userId}`);
  return response.data;
};
