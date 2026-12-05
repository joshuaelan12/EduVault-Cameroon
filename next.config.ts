import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  // The paper pages read public/documents while the site is built. Keep the PDFs (443 MB)
  // out of the server code: they are served as static files, and Netlify's server
  // function would be far too large with them.
  outputFileTracingExcludes: {
    '*': ['public/documents/**', 'content-archive/**'],
  },
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
