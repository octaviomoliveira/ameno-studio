import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ['192.168.1.125'],
  experimental: {
    cpus: 4,
    inlineCss: true,
  },
  // A cabine tem uma página só (/cabine): a navegação em cima e o projeto embaixo. Os endereços antigos levam a ela.
  async redirects() {
    return [
      { source: '/voo', destination: '/cabine', permanent: false },
      { source: '/portfolio/bom-jesus-blindados', destination: '/cabine', permanent: false },
    ];
  },
  // Páginas avulsas, fora do Next, com endereço curto.
  async rewrites() {
    return [
      { source: '/sala-360', destination: '/experiences/sala-360/index.html' },
    ];
  },
  // Filmes e imagens da home, da cabine e do tour não mudam depois de publicados: uma revisão nova ganha outro nome.
  async headers() {
    const media = ['r035', 'r036-topaz', 'leve', 'scroll-v9'].map((folder) => `/experiences/bom-jesus/media/${folder}/:path*`);
    const cached = [...media, '/experiences/sala-360/:image(.*\\.webp)', '/home/voo/:pack(.*\\.bin)'].map((source) => ({
      source,
      headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
    }));
    const safety = {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    };
    const noindex = { source: '/planta/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] };
    return [safety, noindex, ...cached];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    // As imagens são o produto do estúdio: tudo sai em 90, e não nos 75 padrão do Next.
    qualities: [90],
  },
};

export default nextConfig;
