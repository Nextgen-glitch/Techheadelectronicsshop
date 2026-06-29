import express from 'express';
import { SyncService } from './syncService.js';
import axios from 'axios';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseServiceKey);

const router = express.Router();
const syncService = new SyncService();

// Auth middleware for sync routes
const authSync = (req: any, res: any, next: any) => {
  const syncSecret = (process.env.SYNC_SECRET || process.env.VITE_SYNC_SECRET || '').trim();
  if (!syncSecret) {
    // If no secret configured, allow (for easier initial setup)
    return next();
  }
  
  const secret = (req.query.secret || req.headers['x-sync-secret'] || '').toString().trim();
  
  // also check Vercel cron auth
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers['authorization'];
  const isCronAuth = authHeader === `Bearer ${cronSecret}` && !!cronSecret;
  
  if ((!secret || secret !== syncSecret) && !isCronAuth) {
    console.warn('[Auth] Sync unauthorized attempt');
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

// --- Sync Routes ---
router.post('/sync-pos', authSync, async (req, res) => {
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

router.get('/sync-status', async (req, res) => {
  try {
    const status = await syncService.getStatus();
    res.json(status);
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.post('/sync/products', authSync, async (req, res) => {
  try {
    const result = await syncService.syncProducts();
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/sync/inventory', authSync, async (req, res) => {
  try {
    const result = await syncService.syncInventory();
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/sync/categories', authSync, async (req, res) => {
  try {
    const result = await syncService.syncCategories();
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/sync/customers', authSync, async (req, res) => {
  try {
    const result = await syncService.syncCustomers();
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/sync/orders', authSync, async (req, res) => {
  try {
    const result = await syncService.syncOrders();
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/sync/repairs', authSync, async (req, res) => {
  try {
    const result = await syncService.syncRepairs();
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/sync/all', authSync, async (req, res) => {
  try {
    const result = await syncService.syncAll();
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/sync/status', async (req, res) => {
  try {
    const status = await syncService.getStatus();
    res.json(status);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/admin/diagnostics', async (req, res) => {
  try {
    const diagnostics = await syncService.getDiagnostics();
    res.json(diagnostics);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/test-phppos', async (req, res) => {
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

router.post('/repairs', async (req, res) => {
  try {
    const { booking } = req.body;
    
    if (!booking) {
      return res.status(400).json({ error: 'Missing booking data' });
    }

    const dbPayload = {
      booking_number: booking.case_id || booking.id,
      contact_name: booking.contact_name || '',
      contact_email: booking.contact_email || '',
      contact_phone: booking.contact_phone || '',
      device_type: booking.device_type || 'Unknown',
      brand: booking.brand_model || '',
      model: booking.brand_model || '',
      problem_description: booking.issue || '',
      status: booking.status || 'Pending',
      notes: `Name: ${booking.contact_name || ''}\nEmail: ${booking.contact_email || ''}\nPhone: ${booking.contact_phone || ''}\nService Mode: ${booking.service_mode || ''}\nScheduled: ${booking.scheduled_date || ''} ${booking.scheduled_time || ''}`.trim()
    };

    let { data, error } = await supabase
      .from('repair_bookings')
      .insert(dbPayload)
      .select()
      .single();

    // Fallback if schema hasn't been updated yet (columns missing)
    if (error && error.code === 'PGRST204') {
      const fallbackPayload = { ...dbPayload };
      delete (fallbackPayload as any).contact_name;
      delete (fallbackPayload as any).contact_email;
      delete (fallbackPayload as any).contact_phone;
      
      const fallbackResult = await supabase
        .from('repair_bookings')
        .insert(fallbackPayload)
        .select()
        .single();
        
      data = fallbackResult.data;
      error = fallbackResult.error;
    }

    if (error) {
      console.error('[API] Error saving repair booking:', error);
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/repairs/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!status) {
      return res.status(400).json({ error: 'Missing status' });
    }

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    
    const { error } = await supabase
      .from('repair_bookings')
      .update({ status })
      .eq(isUuid ? 'id' : 'booking_number', id);

    if (error) {
      console.error('[API] Error updating repair status:', error);
      return res.status(500).json({ error: error.message });
    }

    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/repairs/email', async (req, res) => {
  try {
    const { booking } = req.body;
    // TODO: Implement email sending logic here (e.g., using SendGrid, Resend, or Nodemailer)
    // Send email to admin (new booking) and confirmation email to customer
    console.log('[API] Stub: would send email for repair booking', booking?.id);
    
    res.json({ success: true, message: 'Email stub called successfully' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
