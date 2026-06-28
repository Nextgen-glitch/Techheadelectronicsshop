import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import dotenv from 'dotenv';
import cron from 'node-cron';
import { SyncService } from './server/syncService.js';
import apiRouter from './server/apiRouter.js';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;
  const syncService = new SyncService();

  app.use(express.json());
  
  // Mount the API router
  app.use('/api', apiRouter);

  // --- Scheduler ---
  // Runs every 24 hours at midnight
  cron.schedule('0 0 * * *', async () => {
    console.log('Running scheduled sync all...');
    try {
      await syncService.syncAll();
      console.log('Scheduled sync completed');
    } catch (err) {
      console.error('Scheduled sync failed:', err);
    }
  });

  // Serve Vite in dev or static files in prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
