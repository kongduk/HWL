import NextAuth, { NextAuthOptions, User, Account } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { MongoDBAdapter } from "@next-auth/mongodb-adapter";
import { connectDB as getMongoClient } from "@/app/util/database";
import type { Session } from "next-auth";
import type { JWT } from "next-auth/jwt";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  adapter: MongoDBAdapter(getMongoClient),
  session: {
    strategy: "jwt",
  },
  debug: true,
  callbacks: {
    async jwt({ token, account, user }) {
      if (account) {
        token.accessToken = (account as Account).access_token;
        token.refreshToken = (account as Account).refresh_token;
        token.expires_at = (account as Account).expires_at;
      }
      if (user) {
        token.id = (user as User).id;
      }
      return token as JWT;
    },
    async session({ session, token }) {
      (session as Session).accessToken = token.accessToken;
      (session as Session).refreshToken = token.refreshToken;
      (session as Session).expires_at = token.expires_at;
      if (token.id) {
        (session as Session).user.id = token.id;
      }
      return session;
    },
    async redirect({ url, baseUrl }: { url: string; baseUrl: string }) {
      console.log("Redirect callback:", { url, baseUrl });
      return url.startsWith(baseUrl) ? url : baseUrl;
    },
  },
  logger: {
    error(code: string | number, metadata: object | unknown) {
      console.error(`NextAuth Error - Code: ${code}`, metadata);
    },
    warn(code: string | number) {
      console.warn(`NextAuth Warning - Code: ${code}`);
    },
    debug(code: string | number, metadata: object | unknown) {
      console.log(`NextAuth Debug - Code: ${code}`, metadata);
    },
  },
};

console.log("--- NextAuth Configuration ---");
console.log("GOOGLE_CLIENT_ID:", process.env.GOOGLE_CLIENT_ID ? "Loaded" : "Not Loaded");
console.log("GOOGLE_CLIENT_SECRET:", process.env.GOOGLE_CLIENT_SECRET ? "Loaded" : "Not Loaded");
console.log("NEXTAUTH_URL:", process.env.NEXTAUTH_URL);
console.log("--------------------------");

// Next.js 13 app router에서 route.ts는 메소드별 함수 export 필요
export const GET = NextAuth(authOptions);
export const POST = NextAuth(authOptions);
