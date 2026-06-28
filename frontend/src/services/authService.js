import axios from "axios";

const API_URL = "http://127.0.0.1:8000";

export const registerUser = async (userData) => {
  const response = await axios.post(`${API_URL}/auth/register`, userData);
  return response.data;
};

export const loginUser = async (userData) => {
  const response = await axios.post(`${API_URL}/auth/login`, userData);
  return response.data;
};

export const logout = () => {
  window.localStorage.removeItem("edupath_token");
  window.localStorage.removeItem("edupath_user");
};
