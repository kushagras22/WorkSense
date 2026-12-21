/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Going back to a page visited in the last 30s is instant. Saving anything
    // clears this cache through revalidatePath.
    staleTimes: { dynamic: 30 },
    // Vercel once reused an old stylesheet from this cache, so build from scratch
    turbopackFileSystemCacheForBuild: false,
  },
};

export default nextConfig;
