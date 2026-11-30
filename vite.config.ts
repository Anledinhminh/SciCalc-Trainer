import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { cloudflare } from '@cloudflare/vite-plugin';

function precacheManifestPlugin(): Plugin {
  return {
    name: 'scicalc-precache-manifest',
    apply: 'build',
    writeBundle(options, bundle) {
      const outDir = options.dir;
      if (!outDir) return;
      const assets = Object.keys(bundle)
        .filter((f) => f.endsWith('.js') || f.endsWith('.css') || f.endsWith('.woff2'))
        .sort()
        .map((f) => `/${f.replace(/^\/+/, '')}`);
      if (assets.length === 0) return;
      const hash = crypto
        .createHash('sha256')
        .update(assets.join('|'))
        .digest('hex')
        .slice(0, 10);
      const manifestPath = path.join(outDir, 'precache-manifest.json');
      fs.writeFileSync(
        manifestPath,
        JSON.stringify({ version: `v1.2-${hash}`, assets }, null, 2),
        'utf8'
      );
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss(), cloudflare(), precacheManifestPlugin()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (normalized.includes('/node_modules/')) {
            if (normalized.includes('/katex/')) return 'vendor-katex';
            if (normalized.includes('/decimal.js/') || normalized.includes('/fraction.js/')) {
              return 'vendor-math';
            }
            if (normalized.includes('/jstat/')) return 'vendor-dist';
            if (
              normalized.includes('/react/') ||
              normalized.includes('/react-dom/') ||
              normalized.includes('/scheduler/') ||
              normalized.includes('/zustand/') ||
              normalized.includes('/lucide-react/')
            ) {
              return 'vendor-react';
            }
          }
          if (normalized.includes('/src/data/problems/')) {
            return 'data-problems';
          }
          return undefined;
        },
      },
    },
  },
});
