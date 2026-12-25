// Build setup for the desktop app.
// electron-vite builds three separate bundles:
//   main     – the Electron process that opens the window (electron/main.ts)
//   preload  – the small bridge between Electron and the page (electron/preload.ts)
//   renderer – the Vue app itself (src/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'electron-vite'
import vue from '@vitejs/plugin-vue'

/** The app's version, shown in About (src/app-info.ts). */
const packageVersion = (): string =>
  JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf8')).version

export default defineConfig({
  main: {
    build: {
      lib: { entry: resolve(__dirname, 'electron/main.ts') },
    },
  },
  preload: {
    build: {
      lib: { entry: resolve(__dirname, 'electron/preload.ts') },
    },
  },
  renderer: {
    root: resolve(__dirname, 'src'),
    define: { __APP_VERSION__: JSON.stringify(packageVersion()) },
    resolve: { alias: { '@': resolve(__dirname, 'src') } },
    build: {
      rollupOptions: { input: resolve(__dirname, 'src/index.html') },
      // the fonts become data: URLs: they load the same way in the app and in the web version
      assetsInlineLimit: Number.MAX_SAFE_INTEGER,
      cssTarget: ['chrome120', 'edge120', 'firefox120', 'safari16.4'],
    },
    plugins: [vue()],
  },
})
