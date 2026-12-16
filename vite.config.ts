import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import { defineConfig, loadEnv, Plugin } from 'vite';

const ALLOWED_API_ROUTES = new Set([
  'get-test-questions',
  'submit-test',
  'issue-certificate',
  'verify-certificate',
]);

function readRequestBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function localApiDevPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'local-vercel-api-dev',
    configureServer(server) {
      // Load server-side env vars from .env / .env.local into process.env for local dev
      for (const key of [
        'FIREBASE_PROJECT_ID',
        'FIREBASE_CLIENT_EMAIL',
        'FIREBASE_PRIVATE_KEY',
        'FIREBASE_DATABASE_ID',
        'VITE_FIREBASE_DATABASE_ID',
      ]) {
        if (!process.env[key] && env[key]) {
          process.env[key] = env[key];
        }
      }

      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        const rawUrl = req.url || '';
        if (!rawUrl.startsWith('/api/')) {
          next();
          return;
        }

        const parsedUrl = new URL(rawUrl, 'http://localhost');
        const routeName = parsedUrl.pathname.replace(/^\/api\//, '').replace(/\/+$/, '');

        if (!ALLOWED_API_ROUTES.has(routeName)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: `API route /api/${routeName} not found.` }));
          return;
        }

        try {
          const rawBody =
            req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH'
              ? await readRequestBody(req)
              : '';

          let parsedBody: unknown = undefined;
          if (rawBody) {
            try {
              parsedBody = JSON.parse(rawBody);
            } catch {
              parsedBody = rawBody;
            }
          }

          const query: Record<string, string> = {};
          parsedUrl.searchParams.forEach((value, key) => {
            query[key] = value;
          });

          const apiReq = {
            method: req.method,
            headers: req.headers,
            body: parsedBody,
            query,
          };

          let statusCode = 200;
          const apiRes = {
            status(code: number) {
              statusCode = code;
              res.statusCode = code;
              return apiRes;
            },
            setHeader(name: string, value: string) {
              res.setHeader(name, value);
            },
            json(payload: unknown) {
              if (!res.headersSent) {
                res.statusCode = statusCode;
                res.setHeader('Content-Type', 'application/json');
              }
              res.end(JSON.stringify(payload));
            },
          };

          const mod = await server.ssrLoadModule(`/api/${routeName}.ts`);
          await mod.default(apiReq, apiRes);
        } catch (error) {
          console.error(`Error in local /api/${routeName}:`, error);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error:
                  error instanceof Error
                    ? error.message
                    : 'Local API execution failed.',
              })
            );
          }
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), tailwindcss(), localApiDevPlugin(env)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
