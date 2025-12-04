/* eslint-disable @typescript-eslint/no-explicit-any */
import axiosInstance from "@/lib/axios";
import {
  LoginResponse,
} from "@/types/Auth.type";

export const loginUser = async (email: string, password: string) => {
  try {
    const response: LoginResponse = await axiosInstance.post("/users/auth", {
      email,
      password,
    });

    return response.data.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || "An unexpected error occurred"
    );
  }
};

export const logoutUser = async () => {
  try {
    await axiosInstance.get("/users/sign-out");
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || "An error occurred during logout"
    );
  }
};
