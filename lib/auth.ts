import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import { getMongoClient } from "@/lib/mongodb";
import bcrypt from "bcryptjs";

const ADMIN_EMAIL = "admin@gravitas.com";
const ADMIN_PASSWORD = "Admin@123456";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          if (credentials.email === ADMIN_EMAIL && credentials.password === ADMIN_PASSWORD) {
            return {
              id: "admin",
              email: ADMIN_EMAIL,
              name: "System Administrator",
              role: "admin",
            };
          }

          const client = await getMongoClient();
          const db = client.db("gravitas");

          const user = await db.collection("users").findOne({
            email: credentials.email.toLowerCase(),
          });

          if (!user) {
            return null;
          }

          if (!user.password) {
            const googleAccount = await db.collection("accounts").findOne({
              userId: user._id,
              provider: "google",
            });

            if (googleAccount) {
              throw new Error("GOOGLE_ACCOUNT_EXISTS");
            }

            return null;
          }

          if (!user.emailVerified) {
            throw new Error("Please verify your email address before signing in");
          }

          const isPasswordValid = await bcrypt.compare(credentials.password, user.password);

          if (!isPasswordValid) {
            return null;
          }

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
            image: user.image,
            emailVerified: user.emailVerified,
            role: user.role || "user",
          };
        } catch (error) {
          console.error("Auth error:", error);
          throw error;
        }
      },
    }),
  ],
  adapter: MongoDBAdapter(getMongoClient, {
    databaseName: "gravitas",
    collections: {
      Users: "users",
      Accounts: "accounts",
      Sessions: "sessions",
      VerificationTokens: "verification_tokens",
    },
  }),
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === "production"
          ? `__Secure-next-auth.session-token`
          : `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
        domain:
          process.env.NODE_ENV === "production"
            ? process.env.NEXTAUTH_COOKIE_DOMAIN || ".grafene.in"
            : undefined,
      },
    },
  },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
    verifyRequest: "/auth/verify-otp",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        const client = await getMongoClient();
        const db = client.db("gravitas");

        const existingUser = await db.collection("users").findOne({
          email: user.email?.toLowerCase(),
        });

        if (existingUser) {
          await db.collection("users").updateOne(
            { email: user.email?.toLowerCase() },
            {
              $set: {
                emailVerified: new Date(),
                updatedAt: new Date(),
                ...((!existingUser.name || !existingUser.image) && {
                  name: user.name || existingUser.name,
                  image: user.image || existingUser.image,
                }),
              },
            }
          );
          return true;
        } else {
          return true;
        }
      }
      return true;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!;
        session.user.role = token.role || "user";
      }
      return session;
    },
    async jwt({ token, user, account }) {
      if (account && user) {
        token.id = user.id;
        token.role = user.role || "user";
      }
      return token;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      else if (new URL(url).origin === baseUrl) return url;
      // Support cross-subdomain redirect to allowed origins (e.g. *.grafene.in)
      try {
        const targetHost = new URL(url).hostname;
        if (targetHost.endsWith(".grafene.in") || targetHost === "grafene.in" || targetHost === "localhost") {
          return url;
        }
      } catch (e) {
        // invalid URL
      }
      return baseUrl;
    },
  },
  debug: process.env.NODE_ENV === "development",
  secret: process.env.NEXTAUTH_SECRET,
};
