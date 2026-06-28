import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import dotenv from 'dotenv';
import cron from 'node-cron';
import { SyncService } from './server/syncService.js';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;
  const syncService = new SyncService();

  app.use(express.json());

  // Auth middleware for sync routes
  const authSync = (req: any, res: any, next: any) => {
    const syncSecret = process.env.SYNC_SECRET;
    if (!syncSecret) {
      // If no secret configured, allow (for easier initial setup)
      return next();
    }
    const secret = req.query.secret || req.headers['x-sync-secret'];
    if (!secret || secret !== syncSecret) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    next();
  };

  // --- Sync Routes ---
  app.post('/api/sync/products', authSync, async (req, res) => {
    try {
      const result = await syncService.syncProducts();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/sync/categories', authSync, async (req, res) => {
    try {
      const result = await syncService.syncCategories();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/sync/customers', authSync, async (req, res) => {
    try {
      const result = await syncService.syncCustomers();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/sync/orders', authSync, async (req, res) => {
    try {
      const result = await syncService.syncOrders();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/sync/repairs', authSync, async (req, res) => {
    try {
      const result = await syncService.syncRepairs();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/sync/all', authSync, async (req, res) => {
    try {
      const result = await syncService.syncAll();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/sync/status', async (req, res) => {
    try {
      const status = await syncService.getStatus();
      res.json(status);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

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
