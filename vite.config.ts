import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'deployment-version',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'version.json',
          source: JSON.stringify({
            version: '0.1.0',
            commit: process.env.GITHUB_SHA ?? 'local',
            builtAt: new Date().toISOString(),
          }),
        })
      },
    },
  ],
  base: process.env.GITHUB_ACTIONS === 'true' ? '/english-practice/' : '/',
})
