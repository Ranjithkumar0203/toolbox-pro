import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // Removed 'output: export' for dynamic routes to work properly
  // Add it back only if you want static export without dynamic routes
  trailingSlash: true,
};

export default nextConfig;
