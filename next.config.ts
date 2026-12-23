import { existsSync } from 'node:fs'
import createMDX from '@next/mdx'
import type { NextConfig } from 'next'

const hayVideoCalculadora = existsSync('public/videos/calculadora-demo.mp4')
const isGitHubPages = process.env.GITHUB_PAGES === 'true'

const nextConfig: NextConfig = {
  // Habilita MDX en archivos .md y .mdx
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  // Solo para GitHub Pages: export estático + basePath con el nombre del repo
  ...(isGitHubPages && {
    output: 'export',
    basePath: '/architect_portfolio_2026',
  }),
  env: {
    CALCULADORA_VIDEO: String(hayVideoCalculadora),
  },
  images: {
    unoptimized: true,
  },
}

const withMDX = createMDX({
  // Opciones opcionales de remark/rehype plugins aquí en el futuro
})

export default withMDX(nextConfig)

