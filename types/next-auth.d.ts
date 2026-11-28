import type { DefaultSession } from "next-auth";

// Tambahan field custom pada session.user (username, role) supaya
// type-safe dipakai di seluruh app.
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      username: string;
      role: string;
    } & DefaultSession["user"];
  }

  interface User {
    username: string;
    role: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    username?: string;
    role?: string;
  }
}
