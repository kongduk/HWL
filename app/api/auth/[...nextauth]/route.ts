import NextAuth, { NextAuthOptions, User, Account } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import { clientPromise, getDb } from "@/app/util/database"; // Changed import
import { ObjectId } from "mongodb";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  adapter: MongoDBAdapter(clientPromise),
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, account, user }) {
      // console.log('JWT callback: token (initial)', token); // Removed logging
      // console.log('JWT callback: account', account); // Removed logging
      // console.log('JWT callback: user', user); // Removed logging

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
        // console.log('JWT callback: token (after initial sign-in)', token); // Removed logging
        return token;
      }

      // Return previous token if it has not expired yet
      if (Date.now() < (token.expires_at as number)) {
        // console.log('JWT callback: token (returning previous)', token); // Removed logging
        return token;
      }

      // Access token has expired, try to update it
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
          refreshToken: refreshedTokens.refresh_token ?? token.refreshToken, // Fall back to old refresh token
        };
        // console.log('JWT callback: token (after refresh)', updatedToken); // Removed logging
        return updatedToken;
      } catch (error) {
        console.error("Error refreshing access token", error);
        return { ...token, error: "RefreshAccessTokenError" as const };
      }
    },

    async session({ session, token }) {
        // console.log('Session callback: token', token); // Removed logging
        if (token.email && session.user) {
            const db = await getDb("user"); // Changed to use getDb
            const userDoc = await db.collection("users").findOne({ email: token.email }); // Query by email
            // console.log('Session callback: userDoc', userDoc); // Removed logging
    
            if (userDoc) {
              session.user.id = userDoc._id.toString();
              session.user.name = userDoc.name; // Ensure name is also passed
              session.user.email = userDoc.email; // Ensure email is also passed
              session.user.image = userDoc.image; // Ensure image is also passed
              session.user.nickname = userDoc.name; // Initial nickname from Google name
              session.user.grade = userDoc.grade;
              session.user.class = userDoc.class;
              session.user.isInitialized = userDoc.isInitialized;
            }
          }
          
          session.accessToken = token.accessToken;
          session.error = token.error;
          
          // console.log('Session callback: final session', session); // Removed logging
          return session;
    },
    
    async redirect({ url, baseUrl }: { url:string; baseUrl:string }) {
      return url.startsWith(baseUrl) ? url : baseUrl;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };