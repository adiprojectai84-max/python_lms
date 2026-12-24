import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Materi dibaca dari folder content/ saat halaman dibuka, jadi berkasnya harus ikut ter-deploy.
  outputFileTracingIncludes: {
    "/**": ["./content/**/*.md"],
  },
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
