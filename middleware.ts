import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

// Middleware pakai konfigurasi "edge-safe" (authConfig) saja, bukan auth.ts
// penuh — supaya tidak membundel bcryptjs/Prisma ke Edge runtime.
// Next.js mendeteksi middleware lewat default export function secara
// statis, jadi tidak bisa pakai destructuring const di sini.
export default NextAuth(authConfig).auth;

export const config = {
  // Lindungi semua route KECUALI /login, API auth, dan asset statis/publik.
  matcher: [
    "/((?!login|api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
