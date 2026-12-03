import type { NextConfig } from "next";

process.env.NODE_USE_ENV_PROXY ??= "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
