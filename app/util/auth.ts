import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import { clientPromise, getDb } from "@/app/util/database";
import { ObjectId } from "mongodb";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  adapter: MongoDBAdapter(clientPromise, { databaseName: "user" }),
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: '/',
    error: '/',
  },
  debug: process.env.NODE_ENV === 'development',
  callbacks: {
    async jwt({ token, account, user }) {
      // Initial sign in
      if (account && user) {
        token.id = user.id;
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.expires_at = (account.expires_at ?? 0) * 1000;
        token.email = user.email; // Ensure token.email is set
        // Set initial values for new users
        token.nickname = user.name; // Use Google name as initial nickname
        token.grade = 1; // Default grade
        token.class = 1; // Default class
        token.isInitialized = false; // User needs to set up profile
        return token;
      }

      // Return previous token if it has not expired yet
      if (Date.now() < (token.expires_at as number)) {
        return token;
      }

      // Access token has expired, try to update it
      if (token.refreshToken) {
        try {
          const response = await fetch("https://oauth2.googleapis.com/token", {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
              client_id: process.env.GOOGLE_CLIENT_ID as string,
              client_secret: process.env.GOOGLE_CLIENT_SECRET as string,
              grant_type: "refresh_token",
              refresh_token: token.refreshToken as string,
            }),
          });

          const refreshedTokens = await response.json();

          if (!response.ok) {
            throw refreshedTokens;
          }

          const updatedToken = {
            ...token,
            accessToken: refreshedTokens.access_token,
            expires_at: Date.now() + refreshedTokens.expires_in * 1000,
            refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
          };
          return updatedToken;
        } catch (error) {
          console.error("Error refreshing access token", error);
          // Return error token to force re-authentication
          return { ...token, error: "RefreshAccessTokenError" };
        }
      }
      
      // No refresh token available, return error token
      return { ...token, error: "RefreshAccessTokenError" };
    },

    async session({ session, token }) {
        // Check for token errors
        if (token?.error === "RefreshAccessTokenError") {
          throw new Error("RefreshAccessTokenError");
        }

        try {
          if (token?.email && session.user) {
            const db = await getDb("user");
            const userDoc = await db.collection("users").findOne({ email: token.email });
      
            if (userDoc) {
              session.user.id = userDoc._id.toString();
              session.user.name = userDoc.name;
              session.user.email = userDoc.email;
              session.user.image = userDoc.image;
              session.user.nickname = userDoc.name;
              session.user.grade = userDoc.grade;
              session.user.class = userDoc.class;
              session.user.isInitialized = userDoc.isInitialized;
            }
          }
          
          session.accessToken = token?.accessToken;
          session.error = token?.error;
          
          return session;
        } catch (error) {
          console.error("Error in session callback:", error);
          throw error;
        }
    },
    
    async redirect({ url, baseUrl }: { url:string; baseUrl:string }) {
      return url.startsWith(baseUrl) ? url : baseUrl;
    },
  },
};
