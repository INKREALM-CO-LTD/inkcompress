import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Port 6373 must match build.devUrl in src-tauri/tauri.conf.json.
export default defineConfig({
  plugins: [react()],
  base: './',
  // Keep Rust compile errors on screen.
  clearScreen: false,
  server: {
    port: 6373,
    strictPort: true,
    watch: { ignored: ['**/src-tauri/**'] },
  },
  envPrefix: ['VITE_', 'TAURI_ENV_'],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // WebView2 (Windows) and WKWebView (macOS 11+)
    target: ['chrome105', 'safari14'],
    sourcemap: false,
  },
})
