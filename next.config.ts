import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: "/home", destination: "/", permanent: false },
      { source: "/what-is-gendam", destination: "/#what-is-gendam", permanent: false },
      { source: "/about", destination: "/#what-is-gendam", permanent: false },
      { source: "/how-it-works", destination: "/#how-it-works", permanent: false },
      { source: "/powers", destination: "/#powers", permanent: false },
      { source: "/comparison", destination: "/#comparison", permanent: false },
      { source: "/science", destination: "/#science", permanent: false },
      { source: "/contact", destination: "/#contact", permanent: false },
      { source: "/articles", destination: "/blog", permanent: false },
    ];
  },
};

export default nextConfig;
