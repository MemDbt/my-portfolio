// Static export for GitHub Pages. The deploy workflow sets BASE_PATH
// to "/<repo-name>", so assets load from the right folder.
const basePath = process.env.BASE_PATH || '';

export default {
  output: 'export',
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: { rules: { '*.css': { loaders: ['@tailwindcss/turbopack'] } } },
};
