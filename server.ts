import express, { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { isCorsOriginAllowed } from './src/utils/aiEndpointUtils.ts';
import { createAiKeyRouter } from './server/routes/aiKeyRoutes.ts';
import { createGeminiRouter } from './server/routes/geminiRoutes.ts';
import { createGlasswareWebRouter } from './server/routes/glasswareWebRoutes.ts';
import { createPdfProxyRouter } from './server/routes/pdfProxyRoutes.ts';
import { createSchoolsRouter } from './server/routes/schoolsRoutes.ts';
import { createAuthSessionRouter } from './server/routes/authSessionRoutes.ts';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '10mb' }));

  const configuredCorsOrigins = [
    process.env.APP_URL,
    process.env.CORS_ORIGIN,
  ].filter((v): v is string => Boolean(v && v.trim()));

  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const requestOrigin = req.headers.origin;
    if (requestOrigin && isCorsOriginAllowed(requestOrigin, configuredCorsOrigins)) {
      res.setHeader('Access-Control-Allow-Origin', requestOrigin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-School-Id, X-Requested-With');
    }
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  // Facebook domain verification endpoint
  app.get('/fbvthxxtta2cr1lkxsr1x7syknal90.html', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    return res.status(200).send('fbvthxxtta2cr1lkxsr1x7syknal90');
  });

  // Modular API Routers
  app.use(createAuthSessionRouter(configuredCorsOrigins));
  app.use(createAiKeyRouter());
  app.use(createGeminiRouter());
  app.use(createGlasswareWebRouter());
  app.use(createPdfProxyRouter());
  app.use(createSchoolsRouter());

  // Vite dev middleware or production static SPA serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
