
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },


images: {
  remotePatterns: [
    {
      protocol: "https",
      hostname: "res.cloudinary.com",
    },
    {
      protocol: "https",
      hostname: "images.openai.com",
    },
    {
      protocol: "https",
      hostname: "img101.mfrcdn.com",
    },
    {
      protocol: "https",
      hostname: "rukminim1.flixcart.com",
    },
    {
      protocol: "https",
      hostname: "images.unsplash.com",
    },
  ],
  qualities: [75, 90],
},


  cacheComponents: true,
  partialPrefetching: true,

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
