import { create } from "zustand";
import { persist } from "zustand/middleware";
import Cookies from "js-cookie";
import { loginUser, logoutUser } from "@/services/auth.service";
import { decodeJwtToken } from "@/lib/jwt";
import { IAuthUser } from "@/types/Auth.type";
import { Router } from "next/router";

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: IAuthUser | null;
  alert: {
    message: string;
    type: "success" | "error";
  } | null;
  login: (email: string, password: string, router: Router) => Promise<void>;
  logout: (router: Router) => void;
  setUser: (user: IAuthUser | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      refreshToken: null,
      user: null,
      permissions: null,
      alert: null,
      login: async (email, password, router) => {
        try {
          const { accessToken, refreshToken } = await loginUser(
            email,
            password
          );

          Cookies.set("authToken", accessToken);
          Cookies.set("refreshToken", refreshToken);

          const decodedUser = decodeJwtToken(accessToken);

          if (decodedUser) {


            set({
              token: accessToken,
              refreshToken,
              user: decodedUser,
              alert: { message: "Login successful!", type: "success" },
            });

            set({
              alert: null,
            });

            router.push("/posture");
          }
        } catch (error: any) {
          const errorMessage = error.message;

          set({
            alert: { message: errorMessage, type: "error" },
          });

          console.error("Login error:", errorMessage);
        }
      },

      logout: async (router) => {
        try {
          await logoutUser();

          Cookies.remove("authToken");
          Cookies.remove("refreshToken");
          Cookies.remove("permissions");
          Cookies.remove("role");

          set({ token: null, refreshToken: null, user: null });

          window.location.href = "/login";
        } catch (error: any) {
          const errorMessage = error.message;

          Cookies.remove("authToken");
          Cookies.remove("refreshToken");
          Cookies.remove("permissions");
          Cookies.remove("role");

          set({ token: null, refreshToken: null, user: null });

          window.location.href = "/login";

          console.error("Logout error:", errorMessage);
        }
      },

      setUser: (user) => set({ user }),
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
      }),
    }
  )
);
