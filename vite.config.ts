import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const require = createRequire(import.meta.url)

/**
 * Copies the UMD build of html2canvas-pro into the extension so the background
 * worker can inject it into a page with `chrome.scripting.executeScript({ files })`.
 * Injected files must be classic, self-contained scripts, which a Vite chunk is not.
 */
function html2canvasVendor(): Plugin {
  // The package's `exports` map hides dist/, so locate the file next to its main entry.
  const source = resolve(dirname(require.resolve('html2canvas-pro')), 'html2canvas-pro.min.js')

  return {
    name: 'pixel-perfect-overlay:html2canvas-vendor',
    buildStart() {
      this.addWatchFile(source)
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'vendor/html2canvas.js', source: readFileSync(source) })
    },
  }
}

export default defineConfig(({ mode }) => ({
  // Relative URLs: the extension doesn't care, and dist/ can then be served from a sub-path (dev/harness.html).
  base: './',
  plugins: [react(), tailwindcss(), html2canvasVendor()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // Extension pages are loaded from disk, inline sourcemaps keep debugging simple in dev builds.
    sourcemap: mode === 'development' ? 'inline' : false,
    minify: mode !== 'development',
    rolldownOptions: {
      input: {
        popup: resolve(import.meta.dirname, 'popup.html'),
        background: resolve(import.meta.dirname, 'src/background/index.ts'),
      },
      output: {
        // The manifest points at fixed file names, so entries must not be hashed.
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
}))
