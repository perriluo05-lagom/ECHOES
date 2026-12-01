import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev-only: allow the 127.0.0.1 origin so the HMR/hydration resources are not
  // blocked by Next's cross-origin protection when the app is opened via 127.0.0.1.
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;
