import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import dotenv from 'dotenv';
import cron from 'node-cron';
import axios from 'axios';
import { SyncService } from './server/syncService.js';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;
  const syncService = new SyncService();

  app.use(express.json());

  // Auth middleware for sync routes
  const authSync = (req: any, res: any, next: any) => {
    const syncSecret = process.env.SYNC_SECRET || process.env.VITE_SYNC_SECRET;
    if (!syncSecret) {
      // If no secret configured, allow (for easier initial setup)
      return next();
    }
    const secret = req.query.secret || req.headers['x-sync-secret'];
    if (!secret || secret !== syncSecret) {
      console.warn('[Auth] Sync unauthorized attempt');
      return res.status(401).json({ error: 'Unauthorized' });
    }
    next();
  };

  // --- Sync Routes ---
  app.post('/api/sync-pos', authSync, async (req, res) => {
    try {
      console.log('[API] POST /api/sync-pos triggered');
      const result = await syncService.syncProducts();
      res.json(result);
    } catch (err: any) {
      console.error('[API] POST /api/sync-pos failed:', err);
      res.status(500).json({ 
        status: 'error', 
        message: err.message || 'Internal server error',
        details: err.response?.data || undefined
      });
    }
  });

  app.get('/api/sync-status', async (req, res) => {
    try {
      const status = await syncService.getStatus();
      res.json(status);
    } catch (err: any) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  });

  app.post('/api/sync/products', authSync, async (req, res) => {
    try {
      const result = await syncService.syncProducts();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/sync/inventory', authSync, async (req, res) => {
    try {
      const result = await syncService.syncInventory();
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

  app.get('/api/test-phppos', async (req, res) => {
    const apiKey = (process.env.PHPPOS_API_KEY || '').trim();
    const baseUrl = process.env.PHPPOS_BASE_URL || 'https://techheadelectronics.phppointofsale.com/index.php/api/v1';
    const testUrl = `${baseUrl.endsWith('/') ? baseUrl : baseUrl + '/'}items`;
    
    const maskedKey = apiKey.length > 8 
      ? `${apiKey.substring(0, 4)}...${apiKey.substring(apiKey.length - 4)}`
      : '****';

    const diagnostics: any = {
      requestUrl: testUrl,
      apiKeySent: !!apiKey,
      maskedApiKey: maskedKey,
      apiKeyLength: apiKey.length,
      headers: {
        'x-api-key': 'MASKED',
        'Accept': 'application/json'
      }
    };

    try {
      console.log(`[Diagnostic] Testing PHP POS Auth: ${testUrl}`);
      const response = await axios.get(testUrl, {
        headers: {
          'x-api-key': apiKey,
          'Accept': 'application/json'
        },
        timeout: 10000
      });

      diagnostics.statusCode = response.status;
      diagnostics.responseBody = response.data;
      diagnostics.success = true;

      // If items succeed, test others
      try {
        const catUrl = `${baseUrl.endsWith('/') ? baseUrl : baseUrl + '/'}categories`;
        const catRes = await axios.get(catUrl, {
          headers: { 'x-api-key': apiKey, 'Accept': 'application/json' }
        });
        diagnostics.categoriesTest = {
          statusCode: catRes.status,
          count: Array.isArray(catRes.data) ? catRes.data.length : (catRes.data?.data?.length || 0)
        };
      } catch (catErr: any) {
        diagnostics.categoriesTest = { error: catErr.message };
      }

      res.json(diagnostics);
    } catch (err: any) {
      diagnostics.success = false;
      diagnostics.statusCode = err.response?.status;
      diagnostics.responseBody = err.response?.data;
      diagnostics.error = err.message;
      
      console.error('[Diagnostic] PHP POS Auth Failed', {
        status: err.response?.status,
        data: err.response?.data
      });

      res.status(err.response?.status || 500).json(diagnostics);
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
