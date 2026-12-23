/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Projects are "coming soon". Temporary, so nothing remembers it for good.
  async redirects() {
    return [{ source: "/projects/:slug", destination: "/projects", permanent: false }];
  },
};

export default nextConfig;
