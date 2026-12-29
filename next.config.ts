import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: "/home", destination: "/", permanent: false },
      { source: "/about", destination: "/#what-is-gendam", permanent: false },
      { source: "/powers", destination: "/#powers", permanent: false },
      { source: "/articles", destination: "/blog", permanent: false },
    ];
  },
};

export default nextConfig;
