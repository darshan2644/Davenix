import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import handler from './api/contact.js';

// runs api/contact.js during npm run dev (Vercel runs it by itself)
const localApi = {
  name: 'local-api',
  configureServer(server) {
    server.middlewares.use('/api/contact', (req, res) => {
      let raw = '';
      req.on('data', c => { raw += c; if (raw.length > 10000) req.destroy(); });
      req.on('end', () => {
        try { req.body = JSON.parse(raw || '{}'); } catch { req.body = {}; }
        res.status = code => { res.statusCode = code; return res; };
        res.json = data => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)); };
        handler(req, res);
      });
    });
  },
};

export default defineConfig(({ mode }) => {
  if (existsSync('.env')) Object.assign(process.env, parseEnv(readFileSync('.env', 'utf8')));
  return { plugins: [react(), localApi] };
});


