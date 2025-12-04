import { useAuthStore } from "@/stores/AuthStore";
import axios from "axios";
import Cookies from "js-cookie";

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = Cookies.get("authToken");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = Cookies.get("refreshToken");

      if (refreshToken) {
        try {
          const response = await axiosInstance.post(
            "/users/retrieve-access-token"
          );
          const { newAccesToken } = response.data.data;
          Cookies.set("authToken", newAccesToken);
          useAuthStore.getState().token = newAccesToken;
          originalRequest.headers["Authorization"] = `Bearer ${newAccesToken}`;
          return axiosInstance(originalRequest);
        } catch (error) {
          console.error("Token refresh error:", error);
        }
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
