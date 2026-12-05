import { dirname } from "path"
import { fileURLToPath } from "url"

const projectRoot = dirname(fileURLToPath(import.meta.url))

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pin the project root so Next doesn't pick up the lockfile in the parent folder.
  outputFileTracingRoot: projectRoot,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // Pages used to live under /pages/*; keep old links and bookmarks working.
  async redirects() {
    return [
      { source: "/pages/ai-recommendation", destination: "/lookbook", permanent: true },
      { source: "/ai-recommendation", destination: "/lookbook", permanent: true },
      { source: "/pages/:path*", destination: "/:path*", permanent: true },
    ]
  },
}

export default nextConfig
