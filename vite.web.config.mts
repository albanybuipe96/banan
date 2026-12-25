// Build setup for the web version: the same Vue app, packed into one self-contained HTML file
// (fonts, styles and scripts inlined) so it can be opened from a folder or hosted anywhere.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'

/** The app's version, shown in About (src/app-info.ts). */
const { version } = JSON.parse(readFileSync(resolve(import.meta.dirname, 'package.json'), 'utf8'))

/** The tab's icon goes into the page too: Vite would leave it as a file beside it. */
const inlineIcon: Plugin = {
  name: 'inline-icon',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) =>
      html.replace(/href="(\.\/assets\/favicon\.png)"/, (_, path: string) => {
        const icon = readFileSync(resolve(import.meta.dirname, 'src', path), 'base64')
        return `href="data:image/png;base64,${icon}"`
      }),
  },
}

export default defineConfig({
  root: resolve(import.meta.dirname, 'src'),
  define: { __APP_VERSION__: JSON.stringify(version) },
  resolve: { alias: { '@': resolve(import.meta.dirname, 'src') } },
  plugins: [inlineIcon, vue(), viteSingleFile()],
  build: {
    outDir: resolve(import.meta.dirname, 'dist-web'),
    emptyOutDir: true,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    cssTarget: ['chrome120', 'edge120', 'firefox120', 'safari16.4'],
  },
  preview: { port: 4175, strictPort: true },
})
