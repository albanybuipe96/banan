// Build setup for the web version: the same Vue app, packed into one self-contained HTML file
// (fonts, styles and scripts inlined) so it can be opened from a folder or hosted anywhere.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'

/** The app's version, shown in About (src/app-info.ts). */
const { version } = JSON.parse(readFileSync(resolve(import.meta.dirname, 'package.json'), 'utf8'))

export default defineConfig({
  root: resolve(import.meta.dirname, 'src'),
  define: { __APP_VERSION__: JSON.stringify(version) },
  resolve: { alias: { '@': resolve(import.meta.dirname, 'src') } },
  plugins: [vue(), viteSingleFile()],
  build: {
    outDir: resolve(import.meta.dirname, 'dist-web'),
    emptyOutDir: true,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    cssTarget: ['chrome120', 'edge120', 'firefox120', 'safari16.4'],
  },
  preview: { port: 4175, strictPort: true },
})
