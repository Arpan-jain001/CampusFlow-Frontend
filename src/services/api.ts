// src/services/api.ts
import axios from "axios";
import { getAuth } from "../auth/storage";

const API_BASE_URL = "https://campusflow-backend-ulrt.onrender.com";

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 10000,
});

// har request se pehle JWT header me daalo
api.interceptors.request.use(async (config) => {
  try {
    const { token } = await getAuth();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (e) {
    console.log("API interceptor getAuth error", e);
  }
  return config;
});
