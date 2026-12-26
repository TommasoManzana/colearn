import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  turbopack: { root: __dirname },
  images: { remotePatterns: [new URL("https://i.ytimg.com/vi/**")] },
};

export default config;
