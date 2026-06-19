/** @type {import('next').NextConfig} */
const apiInternalUrl =
  process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

const nextConfig = {
  transpilePackages: ["@milacart/core"],
  // Allow phone/LAN access during dev (e.g. http://192.168.1.10:3000)
  allowedDevOrigins: process.env.ALLOWED_DEV_ORIGINS
    ? process.env.ALLOWED_DEV_ORIGINS.split(",").map((origin) => origin.trim()).filter(Boolean)
    : [],
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${apiInternalUrl}/api/:path*` },
      { source: "/r/:path*", destination: `${apiInternalUrl}/r/:path*` },
    ];
  },
};

export default nextConfig;
