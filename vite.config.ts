import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'

function attachLocalApiMiddleware(middlewares: {
  use: (fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void
}) {
  middlewares.use((req, res, next) => {
    const cleanUrl = (req.url || '').split('?')[0];
    if (cleanUrl === '/api/projects') {
      const raw = fs.readFileSync(path.resolve(process.cwd(), 'src/data/projects.json'), 'utf8');
      const data = (JSON.parse(raw) as Array<Record<string, unknown>>).map((p) => ({
        ...p,
        publishState: 'PUBLISHED',
      }));
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ success: true, data, source: 'vite-local' }));
      return;
    }
    if (cleanUrl === '/api/settings') {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ success: true, settings: { status: 'published' } }));
      return;
    }
    next();
  });
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    {
      name: 'local-api-preview',
      configureServer(server) {
        attachLocalApiMiddleware(server.middlewares);
      },
      configurePreviewServer(server) {
        attachLocalApiMiddleware(server.middlewares);
      },
    },
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
