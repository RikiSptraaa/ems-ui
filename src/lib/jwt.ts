import { jwtDecode } from "jwt-decode";
import { IAuthUser } from "@/types/Auth.type";

interface JwtPayload {
  userInfo: IAuthUser;
  iat: number;
  exp: number;
}

export function decodeJwtToken(accessToken: string): IAuthUser | null {
  try {
    if (!accessToken) return null;
    const decodedToken = jwtDecode<JwtPayload>(accessToken);
    return decodedToken.userInfo;
  } catch (error) {
    console.error("Error decoding token:", error);
    return null;
  }
}
