import type { NextConfig } from 'next';
import { siteConfig } from './src/config/site';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  images: { formats: ['image/avif', 'image/webp'] },
  async redirects() {
    return [{ source: '/', destination: `/${siteConfig.defaultLocale}`, permanent: false }];
  },
};

export default nextConfig;
