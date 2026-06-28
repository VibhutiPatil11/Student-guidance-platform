import axios from "axios";

const API_URL =
  "http://127.0.0.1:8000";

export const askAI = async (question, user_id = null) => {
  const payload = { question };
  if (user_id) payload.user_id = user_id;

  const response = await axios.post(`${API_URL}/ai/chat`, payload);

  return response.data;
};