import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // CI builds start from a clean checkout, so the Turbopack filesystem
    // cache offers no benefit and would serialize the full build environment
    // into .next/cache (tripping Netlify's secrets scanner).
    turbopackFileSystemCacheForBuild: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
