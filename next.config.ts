import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The 3D café lived at /cafe while it was being built; old links still work.
  async redirects() {
    return [{ source: "/cafe", destination: "/walk-in", permanent: true }];
  },
};

export default nextConfig;
