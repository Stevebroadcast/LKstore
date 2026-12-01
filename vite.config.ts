import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import type { IncomingMessage, ServerResponse } from 'node:http';

const API_ROUTES: Record<string, string> = {
  '/api/order': '/api/order.ts',
  '/api/custom-request': '/api/custom-request.ts',
};

/**
 * Dev-only bridge so `npm run dev` can exercise the real Vercel handlers,
 * including Telegram delivery. On Vercel the same files are deployed as
 * Serverless Functions; this plugin is never part of the production build.
 */
function devApiPlugin(): Plugin {
  return {
    name: 'lkstore-dev-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        const path = (req.url ?? '').split('?')[0];
        const entry = API_ROUTES[path];
        if (!entry) {
          next();
          return;
        }

        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(Buffer.from(chunk as Buffer));
          const raw = Buffer.concat(chunks).toString('utf8');
          let body: unknown;
          if (raw) {
            try {
              body = JSON.parse(raw);
            } catch {
              body = raw;
            }
          }

          const module = (await server.ssrLoadModule(entry)) as {
            default: (request: unknown, response: unknown) => Promise<void>;
          };

          let statusCode = 200;
          const apiResponse = {
            status(code: number) {
              statusCode = code;
              return this;
            },
            setHeader(name: string, value: string) {
              res.setHeader(name, value);
            },
            json(payload: unknown) {
              res.statusCode = statusCode;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify(payload));
            },
            end() {
              res.statusCode = statusCode;
              res.end();
            },
          };

          await module.default(
            {
              method: req.method,
              headers: req.headers,
              body,
              socket: req.socket,
            },
            apiResponse
          );
        } catch (error) {
          console.error('[dev-api]', error);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ ok: false, error: 'server_error' }));
          }
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Make server-only secrets available to the dev API handlers. They are never
  // exposed to the browser because they are not prefixed with VITE_.
  const env = loadEnv(mode, process.cwd(), '');
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined) process.env[key] = value;
  }

  return {
    plugins: [react(), devApiPlugin()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    optimizeDeps: {
      exclude: ['lucide-react'],
    },
  };
});
