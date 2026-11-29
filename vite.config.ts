import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';

function resolveBuildOrigin(): string {
  const explicit = process.env.VITE_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return (vercelProd.startsWith('http') ? vercelProd : `https://${vercelProd}`).replace(/\/+$/, '');
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return (vercelUrl.startsWith('http') ? vercelUrl : `https://${vercelUrl}`).replace(/\/+$/, '');
  }

  const netlifyUrl = process.env.URL?.trim();
  if (netlifyUrl) return netlifyUrl.replace(/\/+$/, '');

  const cfUrl = process.env.CF_PAGES_URL?.trim();
  if (cfUrl) return cfUrl.replace(/\/+$/, '');

  const renderUrl = process.env.RENDER_EXTERNAL_URL?.trim();
  if (renderUrl) return renderUrl.replace(/\/+$/, '');

  const appUrl = process.env.APP_URL?.trim();
  if (appUrl && !appUrl.includes('ais-dev-')) return appUrl.replace(/\/+$/, '');

  return '';
}

function injectOgOriginPlugin(): Plugin {
  return {
    name: 'inject-og-origin',
    transformIndexHtml(html) {
      const origin = resolveBuildOrigin();
      if (!origin) return html;

      return html
        .replace(/<!--\s*canonical-tag\s*-->|<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${origin}/" />`)
        .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${origin}/" />`)
        .replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${origin}/assets/aistudio/reformas_d4cd7de7.webp" />`)
        .replace(/<meta\s+property="og:image:secure_url"\s+content="[^"]*"\s*\/?>/, `<meta property="og:image:secure_url" content="${origin}/assets/aistudio/reformas_d4cd7de7.webp" />`)
        .replace(/<meta\s+itemprop="image"\s+content="[^"]*"\s*\/?>/, `<meta itemprop="image" content="${origin}/assets/aistudio/reformas_d4cd7de7.webp" />`)
        .replace(/<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:url" content="${origin}/" />`)
        .replace(/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${origin}/assets/aistudio/reformas_d4cd7de7.webp" />`)
        .replace(/"url":\s*"\/"/, `"url": "${origin}/"`)
        .replace(/"image":\s*"\/assets\/aistudio\/reformas_d4cd7de7\.webp"/, `"image": "${origin}/assets/aistudio/reformas_d4cd7de7.webp"`);
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), injectOgOriginPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
