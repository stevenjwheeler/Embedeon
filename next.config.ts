import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ["@chakra-ui/react"],
  },
  async rewrites() {
    return [
      {
        source: '/api/oembed',
        destination: '/api/oEmbed',
      },
    ];
  },
};

export default nextConfig;
