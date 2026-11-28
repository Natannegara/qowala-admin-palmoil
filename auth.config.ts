import type { NextAuthConfig } from "next-auth";

// Konfigurasi yang "edge-safe" — dipakai oleh middleware.ts (jalan di Edge
// runtime). TIDAK boleh mengimpor bcryptjs atau Prisma Client di sini,
// karena keduanya butuh Node.js runtime dan akan gagal di Edge.
// Logic authorize() yang sesungguhnya (dengan bcrypt + Prisma) ada di
// auth.ts, dipakai oleh API routes / server actions yang jalan di Node.
export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/login",
  },
  providers: [], // diisi penuh di auth.ts (Credentials provider butuh Node runtime)
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const isLoginPage = request.nextUrl.pathname.startsWith("/login");

      if (isLoginPage) {
        if (isLoggedIn) {
          return Response.redirect(new URL("/dashboard", request.nextUrl));
        }
        return true;
      }

      return isLoggedIn;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub as string;
        if (typeof token.username === "string") {
          session.user.username = token.username;
        }
        if (typeof token.role === "string") {
          session.user.role = token.role;
        }
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
  },
} satisfies NextAuthConfig;
