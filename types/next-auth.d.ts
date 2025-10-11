import NextAuth, { DefaultSession } from "next-auth"
import { JWT } from "next-auth/jwt"

declare module "next-auth" {
  interface Session {
    user: {
      id?: string;
      grade?: number;
      class?: number;
      isInitialized?: boolean;
      nickname?: string;
    } & DefaultSession["user"];
    accessToken?: string;
    error?: "RefreshAccessTokenError";
  }

  interface User {
    id?: string;
    grade?: number;
    class?: number;
    isInitialized?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    grade?: number;
    class?: number;
    isInitialized?: boolean;
    accessToken?: string;
    refreshToken?: string;
    expires_at?: number;
    error?: "RefreshAccessTokenError";
  }
}