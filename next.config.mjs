/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['res.cloudinary.com'], // Allow Cloudinary image domains
  },
  // Enable experimental features for App Router
  experimental: {
    serverActions: true,
  },
  webpack: (config, { isServer }) => {
    // Ignore specific node module files that cause issues
    config.module.rules.push({
      test: /\.html$/,
      issuer: /node_modules/,
      type: 'javascript/auto',
    });
    return config;
  },
};

export default nextConfig;