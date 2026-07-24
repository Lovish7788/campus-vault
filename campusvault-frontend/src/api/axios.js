import axios from "axios";

// Your teammate's backend will run on this port by default (Express + Node).
// Update REACT_APP_API_URL in a .env file if the backend uses a different port.
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach the JWT (if we have one) to every outgoing request
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("cv_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
