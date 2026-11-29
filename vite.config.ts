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
        JSON.stringify({ version: `v1.1-${hash}`, assets }, null, 2),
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
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'zustand', 'lucide-react'],
          'vendor-katex': ['katex'],
          'vendor-math': ['decimal.js', 'fraction.js'],
          'vendor-dist': ['jstat'],
        },
      },
    },
  },
});
