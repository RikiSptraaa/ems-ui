export interface IAuthUser {
    id: string
    fullName: string
    email: string
    position: string
    address: string
}

export interface LoginResponse {
  data: {
    data: {
      accessToken: string;
      refreshToken: string;
    };
  };
}