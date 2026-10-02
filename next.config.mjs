/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'btqivoxyvb.ufs.sh',
      },
    ],
  },
};

export default nextConfig;
