import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@openuidev/react-lang", "@openuidev/lang-core"],
};

export default nextConfig;
