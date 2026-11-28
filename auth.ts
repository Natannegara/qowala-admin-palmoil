import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import { userRepository } from "@/lib/repositories/user.repository";

// Konfigurasi penuh untuk Node.js runtime (API routes, server actions).
// Mengimpor bcryptjs + repository (Prisma) di sini, bukan di auth.config.ts,
// supaya middleware (Edge runtime) tidak ikut membundel keduanya.
export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        username: { label: "Username" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const username = credentials?.username;
        const password = credentials?.password;

        if (typeof username !== "string" || typeof password !== "string") {
          return null;
        }

        const user = await userRepository.findByUsername(username);
        if (!user) return null;

        const passwordValid = await bcrypt.compare(
          password,
          user.passwordHash,
        );
        if (!passwordValid) return null;

        return {
          id: user.id,
          name: user.name,
          username: user.username,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    jwt({ token, user }) {
      if (user) {
        token.username = user.username;
        token.role = user.role;
      }
      return token;
    },
  },
});
