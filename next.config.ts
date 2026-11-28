import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Cache Components (Next.js 16) dimatikan: app ini hampir seluruhnya
  // data dinamis dari database (session, pencatatan produksi), jadi model
  // caching klasik (dynamic by default, opt-in `export const dynamic`)
  // lebih sesuai daripada opt-in caching per-komponen.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
