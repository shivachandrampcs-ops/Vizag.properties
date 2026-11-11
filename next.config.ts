import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
        pathname: "/**",
      },
      // Cloudinary delivery host for property photo uploads
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
  turbopack: {},
  /**
   * Privacy Policy and Terms & Conditions are sections of the About page.
   * The standalone draft URLs (never published to production) forward there.
   * Temporary (307) so the decision can be revisited without cached redirects.
   */
  async redirects() {
    return [
      {
        source: "/privacy-policy",
        destination: "/about#privacy-policy",
        permanent: false,
      },
      {
        source: "/terms-and-conditions",
        destination: "/about#terms-and-conditions",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
