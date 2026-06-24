import express from 'express';
import path from 'path';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import axios from 'axios';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

// Try to initialize Firebase Admin with default credentials
// In development without credentials, we might need to handle errors or rely on frontend
let db: FirebaseFirestore.Firestore | null = null;
try {
  if (getApps().length === 0) {
    // Attempting to read firebase-applet-config.json
    const configData = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));
    
    initializeApp({
      projectId: configData.projectId
    });
    
    // We must use the specific firestoreDatabaseId if provided
    db = getFirestore(configData.firestoreDatabaseId || '(default)');
    db.settings({ ignoreUndefinedProperties: true });
  }
} catch (error) {
  console.warn('Could not initialize Firebase Admin:', error);
}

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// --- POS SYNC API ROUTES ---

// Helper to get API credentials (strictly from process.env to avoid exposing in frontend)
async function getPosCredentials() {
  return {
    storeUrl: process.env.PHPPOS_STORE_URL || '',
    apiKey: process.env.PHPPOS_API_KEY || '',
    connectionName: 'Default Connection'
  };
}

// Log sync action
async function logSync(type: string, recordsProcessed: number, successCount: number, failureCount: number, errorMessage: string | null = null, startedAt: Date, completedAt: Date) {
  if (!db) return;
  try {
    const logData = {
      type,
      recordsProcessed,
      successCount,
      failureCount,
      errorMessage,
      startedAt: startedAt.toISOString(),
      completedAt: completedAt.toISOString()
    };
    
    const batch = db.batch();
    
    // Always write to central syncLogs
    const syncLogRef = db.collection('syncLogs').doc();
    batch.set(syncLogRef, logData);
    
    // Also write to specific collections per user request
    if (type === 'products') {
      batch.set(db.collection('posIntegrations').doc(), logData);
    } else if (type === 'inventory') {
      batch.set(db.collection('inventorySync').doc(), logData);
    } else if (type === 'orders') {
      batch.set(db.collection('orderSync').doc(), logData);
    } else if (type === 'customers') {
      batch.set(db.collection('customerSync').doc(), logData);
    } else if (type === 'repairs') {
      batch.set(db.collection('repairSync').doc(), logData);
    }
    
    await batch.commit();
  } catch (err) {
    console.error('Failed to write sync log', err);
  }
}

app.post('/api/pos/test', async (req, res) => {
  const creds = await getPosCredentials();
  
  if (!creds.storeUrl || !creds.apiKey) {
    return res.status(400).json({ success: false, message: 'Missing credentials in environment variables' });
  }

  try {
    const baseUrl = creds.storeUrl.endsWith('/') ? creds.storeUrl.slice(0, -1) : creds.storeUrl;
    
    // Example call to /api/v1/items just to test auth
    const response = await axios.get(`${baseUrl}/api/v1/items?limit=1`, {
      headers: {
        'x-api-key': creds.apiKey
      },
      validateStatus: () => true
    });

    if (response.status >= 200 && response.status < 300) {
      res.json({ 
        connected: true, 
        storeName: "TechHead Electronics", 
        storeUrl: creds.storeUrl, 
        version: "1.0.0", 
        status: "active" 
      });
    } else {
      res.status(response.status).json({ success: false, message: `Connection failed with status ${response.status}`, details: response.data });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Since PHP POS Cloud API docs may vary, we provide mock-like structured mappings 
// but execute real HTTP calls using the user-provided credentials
app.post('/api/pos/sync-products', async (req, res) => {
  const startedAt = new Date();
  try {
    const creds = await getPosCredentials();
    if (!creds.storeUrl || !creds.apiKey) {
      return res.status(400).json({ success: false, message: 'POS Credentials not configured' });
    }

    const baseUrl = creds.storeUrl.endsWith('/') ? creds.storeUrl.slice(0, -1) : creds.storeUrl;
    
    // Fetch items from PHP POS
    const response = await axios.get(`${baseUrl}/api/v1/items`, {
      headers: {
        'x-api-key': creds.apiKey
      }
    });

    const items = response.data.data || response.data || [];
    let successCount = 0;
    let failureCount = 0;

    if (db && Array.isArray(items)) {
      const batch = db.batch();
      const productsRef = db.collection('products');
      
      // Fetch all existing products to map by SKU, barcode, and posId
      const existingSnap = await productsRef.get();
      const existingProducts = existingSnap.docs.map(doc => ({ id: doc.id, ...doc.data() as any }));
      
      const findExisting = (item: any) => {
        const posId = item.item_id || item.id;
        const sku = item.item_number;
        const barcode = item.product_id;
        
        return existingProducts.find(p => 
          (posId && p.productId == posId) ||
          (p.id === `pos_${posId}`) ||
          (sku && p.sku === sku) ||
          (barcode && p.barcode === barcode)
        );
      };

      for (const item of items) {
        try {
          const existing = findExisting(item);
          const posId = item.item_id || item.id;
          const productRef = existing ? productsRef.doc(existing.id) : productsRef.doc(`pos_${posId}`);
          
          const mappedProduct = {
            productId: posId,
            name: item.name,
            description: item.description || '',
            price: parseFloat(item.unit_price || 0),
            costPrice: parseFloat(item.cost_price || 0),
            quantity: parseFloat(item.quantity || 0),
            category: item.category || '',
            subcategory: item.subcategory || '',
            brand: item.manufacturer || '',
            sku: item.item_number || '',
            barcode: item.product_id || '',
            images: item.image_id ? [`${baseUrl}/app/files/view/${item.image_id}`] : [],
            status: item.deleted ? 'Archived' : 'Active',
            updatedAt: new Date().toISOString()
          };
          
          batch.set(productRef, mappedProduct, { merge: true });
          successCount++;
        } catch (e) {
          failureCount++;
        }
      }
      
      await batch.commit();
      
      await logSync('products', items.length, successCount, failureCount, null, startedAt, new Date());
      res.json({ success: true, processed: items.length, successCount, failureCount });
    } else {
      throw new Error('Database not initialized or invalid response from POS');
    }
  } catch (error: any) {
    const errorMsg = error.response?.data?.message || error.response?.data || error.message || 'Unknown API Error';
    await logSync('products', 0, 0, 1, typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg), startedAt, new Date());
    res.status(500).json({ success: false, message: errorMsg });
  }
});

app.post('/api/pos/sync-inventory', async (req, res) => {
  const startedAt = new Date();
  try {
    const creds = await getPosCredentials();
    if (!creds.storeUrl || !creds.apiKey) {
      return res.status(400).json({ success: false, message: 'POS Credentials not configured' });
    }

    const baseUrl = creds.storeUrl.endsWith('/') ? creds.storeUrl.slice(0, -1) : creds.storeUrl;
    
    // Fetch inventory levels
    const response = await axios.get(`${baseUrl}/api/v1/items`, {
      headers: {
        'x-api-key': creds.apiKey
      }
    });

    const items = response.data.data || response.data || [];
    let successCount = 0;
    let failureCount = 0;

    if (db && Array.isArray(items)) {
      const batch = db.batch();
      const productsRef = db.collection('products');
      
      for (const item of items) {
        try {
          const productRef = productsRef.doc(item.item_id ? `pos_${item.item_id}` : `pos_${item.id}`);
          batch.update(productRef, {
            quantity: parseFloat(item.quantity || 0),
            updatedAt: new Date().toISOString()
          });
          successCount++;
        } catch (e) {
          // Document might not exist, which is fine, we skip
          failureCount++;
        }
      }
      
      await batch.commit();
      await logSync('inventory', items.length, successCount, failureCount, null, startedAt, new Date());
      res.json({ success: true, processed: items.length, successCount, failureCount });
    } else {
      throw new Error('Database not initialized or invalid response');
    }
  } catch (error: any) {
    const errorMsg = error.response?.data?.message || error.response?.data || error.message || 'Unknown API Error';
    await logSync('inventory', 0, 0, 1, typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg), startedAt, new Date());
    res.status(500).json({ success: false, message: errorMsg });
  }
});

app.post('/api/pos/sync-customers', async (req, res) => {
  const startedAt = new Date();
  try {
    const creds = await getPosCredentials();
    if (!creds.storeUrl || !creds.apiKey) {
      return res.status(400).json({ success: false, message: 'POS Credentials not configured' });
    }

    const baseUrl = creds.storeUrl.endsWith('/') ? creds.storeUrl.slice(0, -1) : creds.storeUrl;
    
    // Fetch customers from PHP POS
    const response = await axios.get(`${baseUrl}/api/v1/customers`, {
      headers: {
        'x-api-key': creds.apiKey
      }
    });

    const customers = response.data.data || response.data || [];
    let successCount = 0;
    let failureCount = 0;

    if (db && Array.isArray(customers)) {
      const batch = db.batch();
      const customersRef = db.collection('customers');
      
      for (const cust of customers) {
        try {
          const custRef = customersRef.doc(cust.person_id ? `pos_${cust.person_id}` : `pos_${cust.id}`);
          const mappedCust = {
            customerId: cust.person_id || cust.id,
            firstName: cust.first_name || '',
            lastName: cust.last_name || '',
            email: cust.email || '',
            phone: cust.phone_number || '',
            address: cust.address_1 || '',
            loyaltyPoints: parseFloat(cust.points || 0),
            updatedAt: new Date().toISOString()
          };
          
          batch.set(custRef, mappedCust, { merge: true });
          successCount++;
        } catch (e) {
          failureCount++;
        }
      }
      
      await batch.commit();
      
      await logSync('customers', customers.length, successCount, failureCount, null, startedAt, new Date());
      res.json({ success: true, processed: customers.length, successCount, failureCount });
    } else {
      throw new Error('Database not initialized or invalid response from POS');
    }
  } catch (error: any) {
    const errorMsg = error.response?.data?.message || error.response?.data || error.message || 'Unknown API Error';
    await logSync('customers', 0, 0, 1, typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg), startedAt, new Date());
    res.status(500).json({ success: false, message: errorMsg });
  }
});

app.post('/api/pos/sync-orders', async (req, res) => {
  const startedAt = new Date();
  try {
    const creds = await getPosCredentials();
    if (!creds.storeUrl || !creds.apiKey) return res.status(400).json({ success: false, message: 'POS Credentials not configured' });

    if (!db) throw new Error('Database not initialized');
    
    const baseUrl = creds.storeUrl.endsWith('/') ? creds.storeUrl.slice(0, -1) : creds.storeUrl;
    
    let successCount = 0;
    let failureCount = 0;
    const batch = db.batch();

    // 1. Fetch sales from PHP POS and import
    try {
      const response = await axios.get(`${baseUrl}/api/v1/sales?limit=50`, {
        headers: {
          'x-api-key': creds.apiKey
        }
      });
      
      const sales = response.data.data || response.data || [];
      if (Array.isArray(sales)) {
        for (const sale of sales) {
          try {
            const orderRef = db.collection('orders').doc(`pos_sale_${sale.sale_id || sale.id}`);
            const mappedOrder = {
              saleId: sale.sale_id || sale.id,
              receiptNumber: sale.receipt_id || '',
              totalAmount: parseFloat(sale.total || 0),
              status: 'completed',
              paymentStatus: 'paid',
              syncStatus: 'synced',
              createdAt: sale.sale_time || new Date().toISOString(),
              source: 'POS'
            };
            batch.set(orderRef, mappedOrder, { merge: true });
            successCount++;
          } catch (e) {
            failureCount++;
          }
        }
      }
    } catch (importErr: any) {
      console.warn('Failed to import sales from POS', importErr);
      failureCount++;
    }

    // 2. Get orders from Firestore that haven't been synced (no saleId) and export them
    const ordersSnap = await db.collection('orders').where('saleId', '==', null).limit(50).get();
    
    for (const doc of ordersSnap.docs) {
      const orderData = doc.data();
      // Skip POS imported orders (they should have saleId, but just in case)
      if (orderData.source === 'POS') continue;

      try {
        const posSalePayload = {
          customer_id: orderData.customerId ? parseInt(orderData.customerId.replace('pos_', '')) : null,
          employee_id: 1, // Default online employee
          comment: `Online Order: ${doc.id}`,
          items: (orderData.items || []).map((item: any) => ({
            item_id: item.productId ? parseInt(item.productId.replace('pos_', '')) : null,
            quantity: item.quantity,
            item_unit_price: item.price
          })),
          payments: [{
            payment_type: 'Online',
            payment_amount: orderData.totalAmount
          }]
        };

        const response = await axios.post(`${baseUrl}/api/v1/sales`, posSalePayload, {
          headers: {
            'x-api-key': creds.apiKey
          }
        });

        if (response.data && response.data.sale_id) {
          batch.update(doc.ref, {
            saleId: response.data.sale_id,
            receiptNumber: response.data.receipt_id || '',
            paymentStatus: 'paid',
            syncStatus: 'synced',
            updatedAt: new Date().toISOString()
          });
          successCount++;
        } else {
          failureCount++;
        }
      } catch (err) {
        console.error('Failed to sync order to POS', err);
        failureCount++;
      }
    }

    await batch.commit();
    await logSync('orders', ordersSnap.size + successCount + failureCount, successCount, failureCount, null, startedAt, new Date());
    res.json({ success: true, processed: successCount + failureCount, successCount, failureCount });

  } catch (error: any) {
    const errorMsg = error.response?.data?.message || error.response?.data || error.message || 'Unknown API Error';
    await logSync('orders', 0, 0, 1, typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg), startedAt, new Date());
    res.status(500).json({ success: false, message: errorMsg });
  }
});

app.post('/api/pos/sync-repairs', async (req, res) => {
  const startedAt = new Date();
  try {
    const creds = await getPosCredentials();
    if (!creds.storeUrl || !creds.apiKey) {
      return res.status(400).json({ success: false, message: 'POS Credentials not configured' });
    }

    const baseUrl = creds.storeUrl.endsWith('/') ? creds.storeUrl.slice(0, -1) : creds.storeUrl;
    
    // PHP POS typically uses 'work_orders' or similar for repairs
    // We will assume '/api/v1/work_orders'
    const response = await axios.get(`${baseUrl}/api/v1/work_orders`, {
      headers: {
        'x-api-key': creds.apiKey
      }
    });

    const repairs = response.data.data || response.data || [];
    let successCount = 0;
    let failureCount = 0;

    if (db && Array.isArray(repairs)) {
      const batch = db.batch();
      const repairsRef = db.collection('repairs');
      
      for (const repair of repairs) {
        try {
          const repairRef = repairsRef.doc(repair.id ? `pos_${repair.id}` : `pos_${repair.work_order_id}`);
          const mappedRepair = {
            repairId: repair.id || repair.work_order_id,
            customerId: repair.customer_id ? `pos_${repair.customer_id}` : null,
            deviceName: repair.item_name || 'Unknown Device',
            issueDescription: repair.description || repair.comment || '',
            status: repair.status || 'Received',
            estimatedCost: parseFloat(repair.estimated_repair_cost || 0),
            createdAt: repair.date || new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          
          batch.set(repairRef, mappedRepair, { merge: true });
          successCount++;
        } catch (e) {
          failureCount++;
        }
      }
      
      await batch.commit();
      
      await logSync('repairs', repairs.length, successCount, failureCount, null, startedAt, new Date());
      res.json({ success: true, processed: repairs.length, successCount, failureCount });
    } else {
      throw new Error('Database not initialized or invalid response from POS');
    }
  } catch (error: any) {
    const errorMsg = error.response?.data?.message || error.response?.data || error.message || 'Unknown API Error';
    await logSync('repairs', 0, 0, 1, typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg), startedAt, new Date());
    res.status(500).json({ success: false, message: errorMsg });
  }
});

// --- PHP POS Webhooks ---

async function logWebhook(eventType: string, payload: any, status: 'success' | 'error', errorMsg?: string) {
  if (!db) return;
  try {
    const now = new Date().toISOString();
    await db.collection('syncLogs').add({
      type: 'webhook',
      eventType,
      payload,
      status,
      error: errorMsg || null,
      timestamp: now,
      startedAt: now // For querying alongside batch logs
    });
  } catch (err) {
    console.error('Failed to log webhook', err);
  }
}

app.post('/api/phppos/customer-created', async (req, res) => {
  try {
    const payload = req.body;
    if (!db) throw new Error('Database not initialized');
    
    const customer = payload.data || payload;
    const customerId = customer.person_id || customer.id || Date.now().toString();
    const customerRef = db.collection('customers').doc(`pos_${customerId}`);
    
    await customerRef.set({
      posId: customerId,
      firstName: customer.first_name || '',
      lastName: customer.last_name || '',
      email: customer.email || '',
      phone: customer.phone_number || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }, { merge: true });
    
    await logWebhook('customer-created', payload, 'success');
    res.json({ success: true });
  } catch (err: any) {
    await logWebhook('customer-created', req.body, 'error', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/phppos/customer-updated', async (req, res) => {
  try {
    const payload = req.body;
    if (!db) throw new Error('Database not initialized');
    
    const customer = payload.data || payload;
    if (!customer.person_id && !customer.id) throw new Error('Missing customer ID');
    
    const customerId = customer.person_id || customer.id;
    const customerRef = db.collection('customers').doc(`pos_${customerId}`);
    
    await customerRef.set({
      posId: customerId,
      firstName: customer.first_name || '',
      lastName: customer.last_name || '',
      email: customer.email || '',
      phone: customer.phone_number || '',
      updatedAt: new Date().toISOString()
    }, { merge: true });
    
    await logWebhook('customer-updated', payload, 'success');
    res.json({ success: true });
  } catch (err: any) {
    await logWebhook('customer-updated', req.body, 'error', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/phppos/sale-created', async (req, res) => {
  try {
    const payload = req.body;
    if (!db) throw new Error('Database not initialized');
    
    const sale = payload.data || payload;
    const saleId = sale.sale_id || sale.id;
    
    const salesRef = db.collection('sales').doc(`pos_${saleId}`);
    // Also save in orders for unified view if needed
    const orderRef = db.collection('orders').doc(`pos_sale_${saleId}`);
    
    const mappedSale = {
      saleId: saleId,
      receiptNumber: sale.receipt_id || '',
      totalAmount: parseFloat(sale.total || 0),
      status: 'completed',
      paymentStatus: 'paid',
      syncStatus: 'synced',
      createdAt: sale.sale_time || new Date().toISOString(),
      source: 'POS'
    };
    
    const batch = db.batch();
    batch.set(salesRef, mappedSale, { merge: true });
    batch.set(orderRef, mappedSale, { merge: true });
    await batch.commit();
    
    await logWebhook('sale-created', payload, 'success');
    res.json({ success: true });
  } catch (err: any) {
    await logWebhook('sale-created', req.body, 'error', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/phppos/sale-updated', async (req, res) => {
  try {
    const payload = req.body;
    if (!db) throw new Error('Database not initialized');
    
    const sale = payload.data || payload;
    if (!sale.sale_id && !sale.id) throw new Error('Missing sale ID');
    
    const saleId = sale.sale_id || sale.id;
    const salesRef = db.collection('sales').doc(`pos_${saleId}`);
    const orderRef = db.collection('orders').doc(`pos_sale_${saleId}`);
    
    const updateData: any = { updatedAt: new Date().toISOString() };
    if (sale.receipt_id) updateData.receiptNumber = sale.receipt_id;
    if (sale.total !== undefined) updateData.totalAmount = parseFloat(sale.total);
    if (sale.status) updateData.status = sale.status;
    
    const batch = db.batch();
    batch.set(salesRef, updateData, { merge: true });
    batch.set(orderRef, updateData, { merge: true });
    await batch.commit();
    
    await logWebhook('sale-updated', payload, 'success');
    res.json({ success: true });
  } catch (err: any) {
    await logWebhook('sale-updated', req.body, 'error', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/phppos/item-created', async (req, res) => {
  try {
    const payload = req.body;
    if (!db) throw new Error('Database not initialized');
    
    const item = payload.data || payload;
    const itemId = item.item_id || item.id;
    
    const productRef = db.collection('products').doc(`pos_${itemId}`);
    
    await productRef.set({
      productId: itemId,
      name: item.name || 'New Item',
      description: item.description || '',
      price: parseFloat(item.unit_price || 0),
      quantity: parseFloat(item.quantity || 0),
      sku: item.item_number || '',
      barcode: item.product_id || '',
      category: item.category || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }, { merge: true });
    
    await logWebhook('item-created', payload, 'success');
    res.json({ success: true });
  } catch (err: any) {
    await logWebhook('item-created', req.body, 'error', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/phppos/item-updated', async (req, res) => {
  try {
    const payload = req.body;
    if (!db) throw new Error('Database not initialized');
    
    const item = payload.data || payload;
    if (!item.item_id && !item.id) throw new Error('Missing item ID');
    
    const itemId = item.item_id || item.id;
    const productRef = db.collection('products').doc(`pos_${itemId}`);
    
    const updateData: any = { updatedAt: new Date().toISOString() };
    if (item.name) updateData.name = item.name;
    if (item.description) updateData.description = item.description;
    if (item.unit_price !== undefined) updateData.price = parseFloat(item.unit_price);
    if (item.quantity !== undefined) updateData.quantity = parseFloat(item.quantity);
    if (item.item_number) updateData.sku = item.item_number;
    if (item.product_id) updateData.barcode = item.product_id;
    if (item.category) updateData.category = item.category;

    // Log inventory history if stock changed
    if (item.quantity !== undefined) {
      await db.collection('inventoryHistory').add({
        productId: itemId,
        quantity: parseFloat(item.quantity),
        timestamp: new Date().toISOString(),
        source: 'webhook'
      });
    }
    
    await productRef.set(updateData, { merge: true });
    
    await logWebhook('item-updated', payload, 'success');
    res.json({ success: true });
  } catch (err: any) {
    await logWebhook('item-updated', req.body, 'error', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/phppos/workorder-created', async (req, res) => {
  try {
    const payload = req.body;
    if (!db) throw new Error('Database not initialized');
    
    const workOrder = payload.data || payload;
    const orderId = workOrder.id || workOrder.work_order_id;
    
    const repairRef = db.collection('workOrders').doc(`pos_${orderId}`);
    // Support existing structure
    const repairsRef = db.collection('repairs').doc(`pos_${orderId}`);
    
    const mappedOrder = {
      repairId: orderId,
      workOrderId: orderId,
      customerId: workOrder.customer_id ? `pos_${workOrder.customer_id}` : null,
      customerName: workOrder.customer_name || '',
      phone: workOrder.phone || '',
      deviceType: workOrder.device_type || 'Unknown Device',
      brand: workOrder.brand || '',
      model: workOrder.model || workOrder.item_name || '',
      serialNumber: workOrder.serial_number || '',
      issueDescription: workOrder.description || workOrder.comment || '',
      technician: workOrder.employee_name || workOrder.technician || '',
      status: workOrder.status || 'Received',
      estimatedCost: parseFloat(workOrder.estimated_repair_cost || 0),
      finalCost: parseFloat(workOrder.total || 0),
      dateReceived: workOrder.date || new Date().toISOString(),
      dateCompleted: workOrder.date_completed || null,
      notes: workOrder.notes || '',
      photos: workOrder.images || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const batch = db.batch();
    batch.set(repairRef, mappedOrder, { merge: true });
    batch.set(repairsRef, mappedOrder, { merge: true });
    await batch.commit();
    
    await logWebhook('workorder-created', payload, 'success');
    res.json({ success: true });
  } catch (err: any) {
    await logWebhook('workorder-created', req.body, 'error', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/phppos/workorder-updated', async (req, res) => {
  try {
    const payload = req.body;
    if (!db) throw new Error('Database not initialized');
    
    const workOrder = payload.data || payload;
    if (!workOrder.id && !workOrder.work_order_id) throw new Error('Missing work order ID');
    
    const orderId = workOrder.id || workOrder.work_order_id;
    const repairRef = db.collection('workOrders').doc(`pos_${orderId}`);
    const repairsRef = db.collection('repairs').doc(`pos_${orderId}`);
    
    const updateData: any = { updatedAt: new Date().toISOString() };
    if (workOrder.status) updateData.status = workOrder.status;
    if (workOrder.description || workOrder.comment) updateData.issueDescription = workOrder.description || workOrder.comment;
    if (workOrder.estimated_repair_cost !== undefined) updateData.estimatedCost = parseFloat(workOrder.estimated_repair_cost);
    if (workOrder.total !== undefined) updateData.finalCost = parseFloat(workOrder.total);
    if (workOrder.customer_id) updateData.customerId = `pos_${workOrder.customer_id}`;
    if (workOrder.customer_name) updateData.customerName = workOrder.customer_name;
    if (workOrder.phone) updateData.phone = workOrder.phone;
    if (workOrder.device_type) updateData.deviceType = workOrder.device_type;
    if (workOrder.brand) updateData.brand = workOrder.brand;
    if (workOrder.model || workOrder.item_name) updateData.model = workOrder.model || workOrder.item_name;
    if (workOrder.serial_number) updateData.serialNumber = workOrder.serial_number;
    if (workOrder.employee_name || workOrder.technician) updateData.technician = workOrder.employee_name || workOrder.technician;
    if (workOrder.date) updateData.dateReceived = workOrder.date;
    if (workOrder.date_completed) updateData.dateCompleted = workOrder.date_completed;
    if (workOrder.notes) updateData.notes = workOrder.notes;
    if (workOrder.images) updateData.photos = workOrder.images;
    
    const batch = db.batch();
    batch.set(repairRef, updateData, { merge: true });
    batch.set(repairsRef, updateData, { merge: true });
    await batch.commit();
    
    await logWebhook('workorder-updated', payload, 'success');
    res.json({ success: true });
  } catch (err: any) {
    await logWebhook('workorder-updated', req.body, 'error', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/phppos/receiving-created', async (req, res) => {
  try {
    const payload = req.body;
    if (!db) throw new Error('Database not initialized');
    
    // In PHP POS, receiving updates stock levels. We want to update the items involved.
    const receiving = payload.data || payload;
    const items = receiving.items || [];
    
    const batch = db.batch();
    for (const item of items) {
      const itemId = item.item_id || item.id;
      if (!itemId) continue;
      
      const productRef = db.collection('products').doc(`pos_${itemId}`);
      
      // We assume PHP POS sends the new total quantity or the received amount. 
      // Typically, receiving payloads include the updated quantity for the item.
      const updateData: any = { updatedAt: new Date().toISOString() };
      if (item.quantity !== undefined) updateData.quantity = parseFloat(item.quantity);
      
      batch.set(productRef, updateData, { merge: true });
      
      // Log inventory history
      const historyRef = db.collection('inventoryHistory').doc();
      batch.set(historyRef, {
        productId: itemId,
        receivingId: receiving.receiving_id || receiving.id,
        quantityReceived: parseFloat(item.quantity_received || item.quantity_purchased || 0),
        newTotalQuantity: parseFloat(item.quantity || 0),
        timestamp: new Date().toISOString(),
        source: 'receiving-webhook'
      });
    }
    
    await batch.commit();
    
    await logWebhook('receiving-created', payload, 'success');
    res.json({ success: true });
  } catch (err: any) {
    await logWebhook('receiving-created', req.body, 'error', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/phppos/receiving-updated', async (req, res) => {
  try {
    const payload = req.body;
    if (!db) throw new Error('Database not initialized');
    
    const receiving = payload.data || payload;
    const items = receiving.items || [];
    
    const batch = db.batch();
    for (const item of items) {
      const itemId = item.item_id || item.id;
      if (!itemId) continue;
      
      const productRef = db.collection('products').doc(`pos_${itemId}`);
      const updateData: any = { updatedAt: new Date().toISOString() };
      if (item.quantity !== undefined) updateData.quantity = parseFloat(item.quantity);
      
      batch.set(productRef, updateData, { merge: true });
    }
    
    await batch.commit();
    
    await logWebhook('receiving-updated', payload, 'success');
    res.json({ success: true });
  } catch (err: any) {
    await logWebhook('receiving-updated', req.body, 'error', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Legacy Webhook receiver for PHP POS
app.post('/api/pos/webhook', async (req, res) => {
  try {
    const payload = req.body;
    if (!db) throw new Error('Database not initialized');
    
    // Simplistic handling assuming PHP POS sends stock update events
    if (payload.event === 'item_updated' || payload.event === 'inventory_update') {
      const item = payload.data || payload;
      const productRef = db.collection('products').doc(item.item_id ? `pos_${item.item_id}` : `pos_${item.id}`);
      
      const updateData: any = { updatedAt: new Date().toISOString() };
      if (item.quantity !== undefined) updateData.quantity = parseFloat(item.quantity);
      if (item.unit_price !== undefined) updateData.price = parseFloat(item.unit_price);
      
      await productRef.set(updateData, { merge: true });
      return res.json({ success: true, message: 'Stock updated instantly' });
    }
    
    res.json({ success: true, message: 'Event ignored' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Auto-sync background task (simple implementation for prototype)
setInterval(async () => {
  if (!db) return;
  try {
    const docSnap = await db.collection('settings').doc('phppos').get();
    if (!docSnap.exists) return;
    const settings = docSnap.data();
    if (!settings || !settings.autoSync || settings.autoSync === 'manual') return;

    // Check last sync time
    const logsSnap = await db.collection('syncLogs')
      .where('type', '==', 'inventory') // We'll just check inventory as a proxy for the whole sync batch
      .orderBy('startedAt', 'desc')
      .limit(1)
      .get();

    let shouldSync = false;
    if (logsSnap.empty) {
      shouldSync = true;
    } else {
      const lastSyncTime = new Date(logsSnap.docs[0].data().startedAt).getTime();
      const now = Date.now();
      const elapsedMinutes = (now - lastSyncTime) / (1000 * 60);

      switch (settings.autoSync) {
        case '15min': if (elapsedMinutes >= 15) shouldSync = true; break;
        case '30min': if (elapsedMinutes >= 30) shouldSync = true; break;
        case '1hour': if (elapsedMinutes >= 60) shouldSync = true; break;
        case '6hours': if (elapsedMinutes >= 360) shouldSync = true; break;
        case 'daily': if (elapsedMinutes >= 1440) shouldSync = true; break;
      }
    }

    if (shouldSync) {
      console.log(`Triggering auto-sync (${settings.autoSync})...`);
      // Trigger them internally (simplistic implementation bypassing HTTP for background task)
      // Normally we'd extract the sync logic into reusable functions, but for this prototype,
      // we can simulate an internal axios call to our own endpoints
      const localBase = `http://localhost:${PORT}/api/pos`;
      await axios.post(`${localBase}/sync-products`).catch(e => console.error(e));
      await axios.post(`${localBase}/sync-inventory`).catch(e => console.error(e));
      await axios.post(`${localBase}/sync-customers`).catch(e => console.error(e));
      await axios.post(`${localBase}/sync-orders`).catch(e => console.error(e));
      await axios.post(`${localBase}/sync-repairs`).catch(e => console.error(e));
      
      // Update last sync time placeholder or rely on syncLogs
    }

  } catch (err) {
    console.error('Auto-sync check failed:', err);
  }
}, 60000); // Check every minute

// Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
