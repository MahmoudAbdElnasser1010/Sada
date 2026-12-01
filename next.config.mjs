/** @type {import('next').NextConfig} */
const isStatic = process.env.STATIC_EXPORT === "1";
const basePath = process.env.BASE_PATH || "";

const nextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  ...(basePath ? { basePath } : {}),
  ...(isStatic ? { output: "export", images: { unoptimized: true } } : {}),
};

export default nextConfig;
