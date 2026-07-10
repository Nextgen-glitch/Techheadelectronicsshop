import express from 'express';
import { SyncService } from './syncService.js';
import axios from 'axios';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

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
    const { status, deliveryDate } = req.body;
    
    if (!status) {
      return res.status(400).json({ error: 'Missing status' });
    }

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    
    // 1. Fetch current booking to retrieve existing notes and preserve details
    const { data: currentBooking, error: fetchError } = await supabase
      .from('repair_bookings')
      .select('*')
      .eq(isUuid ? 'id' : 'booking_number', id)
      .single();

    if (fetchError || !currentBooking) {
      console.error('[API] Error fetching repair booking for status update:', fetchError);
      return res.status(404).json({ error: 'Repair booking not found' });
    }

    // Keep existing notes as baseline
    let updatedNotes = currentBooking.notes || '';

    // If notes is empty, but we have individual columns, reconstruct notes baseline
    if (!updatedNotes.trim()) {
      const parts = [];
      if (currentBooking.contact_name) parts.push(`Name: ${currentBooking.contact_name}`);
      if (currentBooking.contact_email) parts.push(`Email: ${currentBooking.contact_email}`);
      if (currentBooking.contact_phone) parts.push(`Phone: ${currentBooking.contact_phone}`);
      if (currentBooking.device_type) parts.push(`Service Mode: Carry-In`); // Default service mode if empty
      updatedNotes = parts.join('\n').trim();
    } else {
      // Re-inject any missing customer fields into notes if columns have them but notes doesn't
      const hasNameInNotes = /Name:\s*(.*)/i.test(updatedNotes);
      const hasEmailInNotes = /Email:\s*(.*)/i.test(updatedNotes);
      const hasPhoneInNotes = /Phone:\s*(.*)/i.test(updatedNotes);
      
      let prefix = '';
      if (!hasNameInNotes && currentBooking.contact_name) {
        prefix += `Name: ${currentBooking.contact_name}\n`;
      }
      if (!hasEmailInNotes && currentBooking.contact_email) {
        prefix += `Email: ${currentBooking.contact_email}\n`;
      }
      if (!hasPhoneInNotes && currentBooking.contact_phone) {
        prefix += `Phone: ${currentBooking.contact_phone}\n`;
      }
      if (prefix) {
        updatedNotes = prefix + updatedNotes;
      }
    }

    if (deliveryDate) {
      // Remove any existing Delivery Date from notes to avoid duplication
      updatedNotes = updatedNotes.replace(/\n?Delivery Date:\s*[^\n]*/gi, '');
      updatedNotes += `\nDelivery Date: ${deliveryDate}`;
    }

    // Strictly update ONLY status, notes, and delivery_date. Never touch or overwrite customer details with blank values.
    const updatePayload: any = { status, notes: updatedNotes };
    if (deliveryDate !== undefined) {
      updatePayload.delivery_date = deliveryDate;
    }

    let { error } = await supabase
      .from('repair_bookings')
      .update(updatePayload)
      .eq(isUuid ? 'id' : 'booking_number', id);

    // 2. Fail-safe fallback if the custom delivery_date column is missing from user's live DB
    if (error && (error.code === 'PGRST204' || error.message?.includes('column "delivery_date" does not exist'))) {
      console.warn('[API] delivery_date column missing from table. Falling back to notes persistence only.');
      const fallbackPayload = { status, notes: updatedNotes };
      const { error: fallbackErr } = await supabase
        .from('repair_bookings')
        .update(fallbackPayload)
        .eq(isUuid ? 'id' : 'booking_number', id);
      error = fallbackErr;
    }

    if (error) {
      console.error('[API] Error updating repair status:', error);
      return res.status(500).json({ error: error.message });
    }

    // =========================================================================
    // FUTURE EMAIL NOTIFICATION TRIGGER STUB WITH DELIVERY DATE
    // This hook is designed to notify customers when their repair booking status changes.
    // Specifically, when status is updated to 'Accepted' (Approved), send approval email with delivery date.
    // =========================================================================
    try {
      // Retrieve the latest repair booking details (including contact email, reference number, and delivery date)
      const { data: bookingData } = await supabase
        .from('repair_bookings')
        .select('*')
        .eq(isUuid ? 'id' : 'booking_number', id)
        .single();

      if (bookingData) {
        const contactEmail = bookingData.contact_email || currentBooking?.contact_email || ''; 
        const bookingNum = bookingData.booking_number;
        const currentDeliveryDate = bookingData.delivery_date || deliveryDate || '';
        
        // Clear stub function for mailer integration
        await triggerFutureEmailNotification({
          email: contactEmail,
          reference: bookingNum,
          newStatus: status,
          deliveryDate: currentDeliveryDate,
          notes: bookingData.notes
        });
      }
    } catch (emailErr) {
      console.error('[API] Non-blocking error preparing status-change email payload:', emailErr);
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

// --- Orders API ---
router.post('/send-order-emails', async (req, res) => {
  try {
    const { orderId } = req.body;
    
    // Fetch full order data
    const { data: order, error } = await supabase
        .from('orders')
        .select(`
            *,
            customer:customers(*),
            items:order_items(*)
        `)
        .eq('id', orderId)
        .single();

    if (error || !order) {
        throw new Error('Order not found');
    }

    const customer = order.customer;
    const items = order.items;

    const emailStyle = `
        <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background-color: #f4f4f4; padding: 20px; }
            .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #1687C7; padding-bottom: 20px; }
            .card { background: #f9f9f9; padding: 20px; border-radius: 8px; margin-bottom: 20px; border: 1px solid #eee; }
            .button { background-color: #1687C7; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold; margin: 5px; }
            .table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            .table th, .table td { border-bottom: 1px solid #ddd; padding: 12px; text-align: left; }
            .summary { text-align: right; margin-top: 20px; padding-top: 10px; border-top: 2px solid #1687C7; }
        </style>
    `;

    const productTable = `
        <table class="table">
            <thead><tr><th>Product</th><th>Color</th><th>Storage</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr></thead>
            <tbody>
                ${items.map((item: any) => `
                    <tr>
                        <td>${item.name}</td>
                        <td>${item.color || 'N/A'}</td>
                        <td>${item.storage || 'N/A'}</td>
                        <td>${item.quantity}</td>
                        <td>$${item.price.toFixed(2)}</td>
                        <td>$${(item.price * item.quantity).toFixed(2)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;

    const summarySection = `
        <div class="summary">
            <p>Subtotal: $${order.subtotal.toFixed(2)}</p>
            <p>Tax: $${order.tax.toFixed(2)}</p>
            <p>Discount: $${order.discount.toFixed(2)}</p>
            <h2>Grand Total: $${order.total.toFixed(2)}</h2>
        </div>
    `;

    const commonFooter = `
        <div style="margin-top: 40px; font-size: 12px; color: #888; text-align: center;">
            <p>TechHead Electronics</p>
            <p>Thank you for choosing TechHead Electronics.</p>
        </div>
    `;

    const adminEmailHtml = `
    <!DOCTYPE html><html><head>${emailStyle}</head><body>
        <div class="container">
            <div class="header">
                <h1>🛒 New Order Received</h1>
                <p>Order: <strong>${order.id}</strong></p>
                <p>Date: ${new Date(order.created_at).toLocaleString()}</p>
                <p>Status: ${order.status} | Payment: ${order.payment_status}</p>
            </div>
            <div class="card">
                <h3>Customer Information</h3>
                <p><strong>Name:</strong> ${customer.first_name} ${customer.last_name}</p>
                <p><strong>Email:</strong> ${customer.email}</p>
                <p><strong>Phone:</strong> ${customer.phone}</p>
                <p><strong>Address:</strong> ${order.shipping_address}</p>
            </div>
            <h3>Ordered Products</h3>${productTable}${summarySection}
            <div style="margin-top: 30px; text-align: center;">
                <a href="tel:${customer.phone}" class="button">📞 Call Customer</a>
                <a href="mailto:${customer.email}?subject=Regarding your TechHead Electronics Order ${order.id}" class="button" style="background-color: #666;">✉ Email Customer</a>
            </div>
            <div style="margin-top: 20px; text-align: center;">
                <a href="https://ais-dev-dubszywws6eexzc6p7owsv-420331320512.europe-west3.run.app/orders/${order.id}" class="button" style="background-color: #333;">View Order</a>
                <a href="https://ais-dev-dubszywws6eexzc6p7owsv-420331320512.europe-west3.run.app/admin" class="button" style="background-color: #333;">Manage Order</a>
            </div>
            ${commonFooter}
        </div>
    </body></html>`;

    const customerEmailHtml = `
    <!DOCTYPE html><html><head>${emailStyle}</head><body>
        <div class="container">
            <div class="header"><h1>Thank you for your order!</h1><p>Order: <strong>${order.id}</strong></p></div>
            <p>Hello ${customer.first_name},</p>
            <p>We've received your order and are preparing it for pickup.</p>
            <h3>Order Details</h3>${productTable}${summarySection}
            <p><strong>Shipping Address:</strong> ${order.shipping_address}</p>
            <p>We will contact you shortly.</p>
            ${commonFooter}
        </div>
    </body></html>`;
    
    // Customer email
    await transporter.sendMail({
      from: '"TechHead Electronics" <orders@techhead.com>',
      to: customer.email,
      subject: 'TechHead Electronics - Order Received',
      html: customerEmailHtml
    });
    
    // Admin email
    await transporter.sendMail({
      from: '"TechHead Orders" <orders@techhead.com>',
      to: 'techheadelectronics15@gmail.com',
      subject: `New Customer Order Received - ${order.id}`,
      html: adminEmailHtml
    });
    
    res.json({ success: true });
  } catch (err: any) {
    console.error('[API] Error sending emails:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/orders', async (req, res) => {
  try {
    const { order } = req.body;
    if (!order) {
      return res.status(400).json({ error: 'Missing order data' });
    }

    const orderPayload = {
      order_number: order.order_number,
      customer_id: order.customer_id || null,
      status: order.status || 'pending',
      payment_status: order.payment_status || 'unpaid',
      fulfillment_status: order.fulfillment_status || 'unfulfilled',
      subtotal: Number(order.subtotal) || 0,
      tax: Number(order.tax) || 0,
      discount: Number(order.discount) || 0,
      total: Number(order.total) || 0,
      shipping_address: order.shipping_address || {},
      payment_method: order.payment_method || '',
      tracking_number: order.tracking_number || '',
      estimated_delivery: order.estimated_delivery || null,
      sync_status: 'pending'
    };

    const { data: newOrder, error: orderError } = await supabase
      .from('orders')
      .insert(orderPayload)
      .select()
      .single();

    if (orderError) {
      console.error('[API] Error saving order:', orderError);
      return res.status(500).json({ error: orderError.message });
    }

    if (newOrder && order.items && Array.isArray(order.items)) {
      const itemsPayload = order.items.map((item: any) => ({
        order_id: newOrder.id,
        product_id: item.product_id || item.productId || null,
        name: item.name || 'Unknown Item',
        price: Number(item.price) || 0,
        quantity: Number(item.quantity) || 1,
        color: item.color || null,
        storage: item.storage || null
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(itemsPayload);

      if (itemsError) {
        console.error('[API] Error saving order items:', itemsError);
      }
    }

    res.json({ success: true, order: newOrder });
  } catch (err: any) {
    console.error('[API] Unexpected order creation error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/orders', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[API] Error fetching orders:', error);
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/orders/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, payment_status, fulfillment_status } = req.body;

    const updatePayload: any = {};
    if (status !== undefined) updatePayload.status = status;
    if (payment_status !== undefined) updatePayload.payment_status = payment_status;
    if (fulfillment_status !== undefined) updatePayload.fulfillment_status = fulfillment_status;
    updatePayload.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('orders')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[API] Error updating order status:', error);
      return res.status(500).json({ error: error.message });
    }

    res.json({ success: true, order: data });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Helper function stub for triggering future email notifications on status change
async function triggerFutureEmailNotification(payload: { email: string, reference: string, newStatus: string, deliveryDate?: string, notes?: string }) {
  console.log('===================================================');
  console.log('[EMAIL NOTIFICATION STUB] Status changed!');
  console.log(`To: ${payload.email}`);
  console.log(`Reference ID: ${payload.reference}`);
  console.log(`New Status: ${payload.newStatus}`);
  if (payload.newStatus === 'Accepted' && payload.deliveryDate) {
    console.log(`>>> APPROVAL EMAIL STUB triggered with Delivery Date: ${payload.deliveryDate} <<<`);
  }
  console.log('Would trigger email sending with SendGrid/Resend/Nodemailer here...');
  console.log('===================================================');
}

export default router;
