/** @type {import('next').NextConfig} */
const nextConfig = {
  compiler: {
    emotion: true,
  },
  images: {
    domains: ["lh3.googleusercontent.com"], // 구글 프로필 사진 도메인
  },
};

module.exports = nextConfig;
