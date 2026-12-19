import type { NextConfig } from 'next';
const config: NextConfig = { distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : '.next', experimental: { serverActions: { bodySizeLimit: '1mb' }, cpus: 1, workerThreads: false } };
export default config;
