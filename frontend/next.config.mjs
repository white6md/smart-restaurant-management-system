import path from "node:path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  devIndicators: false,

  allowedDevOrigins: ["192.168.50.110"],

  turbopack: {
    root: path.resolve(process.cwd()),
  },

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "http", hostname: "localhost" },
      { protocol: "http", hostname: "192.168.50.110" },
    ],
  },
};

export default nextConfig;