import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: ".",
  },
  // Suppress warnings about server-side packages
  serverExternalPackages: ["firebase-admin"],
};

export default nextConfig;
