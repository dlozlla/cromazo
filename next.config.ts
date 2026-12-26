import type { NextConfig } from "next";
const config: NextConfig = {
  output: "export",
  devIndicators: false,
  experimental: { cpus: 2 },
};
export default config;
