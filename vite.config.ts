import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const localServer = {
  port: 5175,
  strictPort: true,
  cors: { origin: ['http://localhost:8099', 'http://127.0.0.1:8099'] },
  proxy: { '/api/go': 'http://localhost:8099' },
}

export default defineConfig({
  plugins: [react()],
  server: localServer,
  preview: localServer,
})
