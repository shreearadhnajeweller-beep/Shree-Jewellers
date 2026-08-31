import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import sendPushHandler from './api/send-push.js'

// https://vite.dev/config/
export default defineConfig({
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 5173,
  },
  plugins: [
    react(),
    {
      name: 'local-api-send-push',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          if (req.url === '/api/send-push' || req.url === '/api/send-push/') {
            let body = '';
            req.on('data', chunk => { body += chunk; });
            req.on('end', async () => {
              try {
                req.body = body ? JSON.parse(body) : {};
              } catch (e) {
                req.body = {};
              }
              // Helper response methods matching Vercel serverless function signature
              res.status = (code) => {
                res.statusCode = code;
                return res;
              };
              res.json = (data) => {
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify(data));
                return res;
              };
              try {
                await sendPushHandler(req, res);
              } catch (err) {
                console.error('Local send-push error:', err);
                res.status(500).json({ error: err.message });
              }
            });
            return;
          }
          next();
        });
      }
    }
  ],
})

