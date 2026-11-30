import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Three.js plus React Three Fiber share one lazy chunk. Minified it is
    // above 500 kB; gzipped it is about 230 kB and is not on the first paint path.
    chunkSizeWarningLimit: 950,
  },
})
