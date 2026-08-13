/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === "production";
const basePath = isProd ? "/swarm-nexus-v2" : "";

const nextConfig = {
  reactStrictMode: true,
  output: isProd ? "export" : undefined,
  basePath,
  assetPrefix: isProd ? "/swarm-nexus-v2/" : undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  eslint: { ignoreDuringBuilds: true },
  // Dev-only: persistent Webpack cache can reference deleted chunks after `.next`
  // is removed or interrupted. Slower HMR, stable graph.
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = false;
    }
    return config;
  },
};

module.exports = nextConfig;
