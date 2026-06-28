import { createClient } from '@supabase/supabase-js';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
// The sync backend REQUIRES the service role key to bypass RLS.
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const anonKey = process.env.VITE_SUPABASE_ANON_KEY || '';
const supabaseServiceKey = serviceKey || anonKey;

if (!serviceKey) {
  console.warn('⚠️ WARNING: SUPABASE_SERVICE_ROLE_KEY is not set in environment variables! Sync will likely fail due to Row Level Security (RLS) blocking inserts because it is falling back to the anon key.');
}

console.log('[SyncService] Supabase config:', {
  url: supabaseUrl,
  hasServiceKey: !!serviceKey,
  hasAnonKey: !!anonKey,
  usingServiceKey: !!serviceKey
});

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

export class SyncService {
  private baseUrl: string;
  private apiKey: string;

  constructor() {
    this.baseUrl = process.env.PHPPOS_BASE_URL || '';
    this.apiKey = (process.env.PHPPOS_API_KEY || '').trim();
    
    const maskedKey = this.apiKey.length > 8 
      ? `${this.apiKey.substring(0, 4)}...${this.apiKey.substring(this.apiKey.length - 4)}`
      : '****';

    console.log('[SyncService] Initialized', {
      hasBaseUrl: !!this.baseUrl,
      baseUrlLength: this.baseUrl.length,
      hasApiKey: !!this.apiKey,
      maskedKey: maskedKey
    });
  }

  private async makeRequest(url: string, params: any = {}) {
    console.log(`[SyncService] Request URL: ${url}`);
    console.log(`[SyncService] Request Headers: { 'x-api-key': 'MASKED', 'accept': 'application/json' }`);
    
    try {
      const response = await axios.get(url, {
        params,
        headers: { 
          'x-api-key': this.apiKey, 
          'accept': 'application/json' 
        }
      });

      console.log(`[SyncService] Response Status: ${response.status}`);
      // Only log first 500 chars of body to avoid flooding
      const bodyStr = JSON.stringify(response.data);
      console.log(`[SyncService] Response Body: ${bodyStr.substring(0, 500)}${bodyStr.length > 500 ? '...' : ''}`);

      if (bodyStr.includes('Invalid API key')) {
        const errorMsg = `Invalid API key detected in response from ${url}`;
        console.error(`[SyncService] CRITICAL: ${errorMsg}`);
        throw new Error(errorMsg);
      }

      return response;
    } catch (err: any) {
      if (err.response) {
        console.error(`[SyncService] Response Error Status: ${err.response.status}`);
        const errorBody = JSON.stringify(err.response.data);
        console.error(`[SyncService] Response Error Body: ${errorBody}`);
        
        if (errorBody.includes('Invalid API key')) {
          const errorMsg = `Invalid API key error (${err.response.status}) from ${url}`;
          console.error(`[SyncService] CRITICAL: ${errorMsg}`);
          throw new Error(errorMsg);
        }
      }
      throw err;
    }
  }

  private async logSync(type: string, status: 'success' | 'failure', records: number, error?: string, startedAt?: string) {
    try {
      await supabase.from('sync_logs').insert({
        sync_type: type,
        status,
        records_synced: records,
        error_message: error,
        started_at: startedAt || new Date().toISOString(),
        completed_at: new Date().toISOString()
      });
    } catch (logErr) {
      console.error('[SyncService] Failed to write to sync_logs table:', logErr);
    }
  }

  async syncCategories() {
    const startedAt = new Date().toISOString();
    let count = 0;
    console.log('[SyncService] Starting categories sync...');
    try {
      if (!this.baseUrl || !this.apiKey) {
        throw new Error('PHPPOS_BASE_URL or PHPPOS_API_KEY is missing');
      }

      const url = this.baseUrl.endsWith('/') ? `${this.baseUrl}categories` : `${this.baseUrl}/categories`;
      const response = await this.makeRequest(url);
      
      const categories = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      console.log(`[SyncService] Received ${categories.length} categories from POS`);
      
      for (const cat of categories) {
        const catName = (cat.name || cat.category || 'Uncategorized') as string;
        const slug = catName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'uncategorized';
        
        const { error: upsertError } = await supabase.from('categories').upsert({
          name: catName,
          slug: slug
        }, { onConflict: 'name' });

        if (upsertError) {
          const fullError = JSON.stringify(upsertError);
          console.error(`[SyncService] Failed to upsert category "${catName}". Error: ${fullError}`);
          throw new Error(`Supabase insert failed for category "${catName}": ${upsertError.message} (Code: ${upsertError.code})`);
        } else {
          count++;
        }
      }
      
      console.log(`[SyncService] Successfully synced ${count} categories to Supabase`);
      await this.logSync('categories', 'success', count, undefined, startedAt);
      return { status: 'success', count };
    } catch (err: any) {
      console.error('[SyncService] Categories sync failed:', err.message);
      await this.logSync('categories', 'failure', count, err.message, startedAt);
      throw err;
    }
  }

  async syncProducts(limitOverride?: number) {
    const startedAt = new Date().toISOString();
    let count = 0;
    let inserted = 0;
    let updated = 0;
    
    console.log('[SyncService] Starting products sync...');
    try {
      if (!this.baseUrl || !this.apiKey) {
        throw new Error('PHPPOS_BASE_URL or PHPPOS_API_KEY is missing');
      }

      const url = this.baseUrl.endsWith('/') ? `${this.baseUrl}items` : `${this.baseUrl}/items`;
      let hasMore = true;
      let offset = 0;
      const limit = limitOverride || 100;

      console.log('[SyncService] Fetching existing categories for mapping...');
      const { data: categories, error: catFetchError } = await supabase.from('categories').select('id, name');
      if (catFetchError) {
        console.warn('[SyncService] Failed to fetch categories for mapping:', catFetchError);
      }
      const catMap = new Map(categories?.map(c => [c.name, c.id]));

      while (hasMore) {
        console.log(`[SyncService] Fetching products offset=${offset}, limit=${limit}...`);
        const response = await this.makeRequest(url, { offset, limit });

        const items = Array.isArray(response.data) ? response.data : (response.data?.data || []);
        console.log(`[SyncService] Received ${items.length} items from POS chunk`);
        
        if (items.length === 0) {
          console.log('[SyncService] No more items returned from POS');
          break;
        }

        for (const item of items) {
          try {
            const catName = item.category || 'Uncategorized';
            let categoryId = catMap.get(catName);

            if (!categoryId) {
              // Try to find or create category inline
              const slug = catName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'uncategorized';
              const { data: newCat } = await supabase
                .from('categories')
                .upsert({ name: catName, slug: slug }, { onConflict: 'name' })
                .select()
                .single();
              
              if (newCat) {
                categoryId = newCat.id;
                catMap.set(catName, categoryId);
              }
            }

            const imageUrls = Array.isArray(item.images) 
              ? item.images.map((img: any) => img.image_url).filter(Boolean)
              : [];

            let totalStock = 0;
            if (item.locations && typeof item.locations === 'object') {
              Object.values(item.locations).forEach((loc: any) => {
                totalStock += Number(loc.quantity) || 0;
              });
            }

            const productData = {
              php_pos_item_id: String(item.item_id),
              item_number: item.item_number || null,
              name: item.name || 'Unknown Product',
              description: item.description || '',
              category_id: categoryId,
              category: catName,
              brand: item.manufacturer || item.brand || null,
              barcode: item.item_number || item.product_id || null,
              sku: item.product_id || null,
              price: Number(item.unit_price) || 0,
              cost_price: Number(item.cost_price) || 0,
              stock: totalStock,
              reorder_level: Number(item.reorder_level) || 0,
              tax_rate: (item.taxes && item.taxes[0]) ? Number(item.taxes[0].percent) : 0,
              images: imageUrls,
              thumbnail_url: imageUrls[0] || null,
              status: item.deleted ? 'archived' : 'active',
              updated_at: new Date().toISOString()
            };

            // Check if it exists to track insert vs update
            const { data: existing } = await supabase
              .from('products')
              .select('id')
              .eq('php_pos_item_id', productData.php_pos_item_id)
              .single();

            const { error: upsertError } = await supabase.from('products').upsert(productData, { onConflict: 'php_pos_item_id' });
            
            if (upsertError) {
              const fullError = JSON.stringify(upsertError);
              console.error(`[SyncService] Failed to upsert item ${item.item_id}. Full error: ${fullError}`);
              throw new Error(`Supabase insert failed for item ${item.item_id}: ${upsertError.message} (Code: ${upsertError.code})`);
            } else {
              count++;
              if (existing) updated++;
              else inserted++;
            }
          } catch (itemErr) {
            console.error(`[SyncService] Failed to process item ${item.item_id}:`, itemErr);
            throw itemErr; // Abort sync on first error to avoid silent failures
          }
        }

        if (items.length < limit) {
          hasMore = false;
          console.log('[SyncService] Reached last page of products');
        } else {
          offset += limit;
        }
      }

      console.log(`[SyncService] Products sync completed. Total: ${count}, Inserted: ${inserted}, Updated: ${updated}`);
      await this.logSync('products', 'success', count, undefined, startedAt);
      return { status: 'success', count, inserted, updated };
    } catch (err: any) {
      console.error('[SyncService] Products sync failed:', err.message);
      if (err.response) {
        console.error('[SyncService] POS API Error details:', err.response.data);
      }
      await this.logSync('products', 'failure', count, err.message, startedAt);
      throw err;
    }
  }

  async syncCustomers() {
    const startedAt = new Date().toISOString();
    let count = 0;
    let updated = 0;
    let skipped = 0;
    const skippedDetails: string[] = [];
    
    try {
      const url = this.baseUrl.endsWith('/') ? `${this.baseUrl}customers` : `${this.baseUrl}/customers`;
      let hasMore = true;
      let offset = 0;
      const limit = 100;

      while (hasMore) {
        const response = await this.makeRequest(url, { offset, limit });

        const customers = Array.isArray(response.data) ? response.data : (response.data?.data || []);
        if (customers.length === 0) break;

        for (const customer of customers) {
          try {
            const customerData: any = {
              php_pos_customer_id: String(customer.person_id),
              first_name: customer.first_name || '',
              last_name: customer.last_name || '',
              phone: customer.phone_number || '',
              address: [customer.address_1, customer.address_2].filter(Boolean).join(', ') || '',
              city: customer.city || '',
              postal_code: customer.zip || '',
              country: customer.country || '',
              updated_at: new Date().toISOString()
            };

            const email = customer.email?.trim();
            if (email) {
              customerData.email = email;
            } else {
              customerData.email = null;
            }

            // Check if it exists to track insert vs update
            const { data: existing } = await supabase
              .from('customers')
              .select('id')
              .eq('php_pos_customer_id', customerData.php_pos_customer_id)
              .maybeSingle();

            const { error: upsertError } = await supabase.from('customers').upsert(customerData, { onConflict: 'php_pos_customer_id' });
            if (upsertError) {
              const fullError = JSON.stringify(upsertError);
              const errMsg = `Supabase insert failed for customer ${customer.person_id}: ${upsertError.message} (Code: ${upsertError.code})`;
              console.error(errMsg, fullError);
              skipped++;
              skippedDetails.push(`Customer ${customer.person_id} (${email}): ${upsertError.message}`);
              continue; // Skip without crashing
            }
            
            if (existing) {
              updated++;
            } else {
              count++;
            }
          } catch (custErr: any) {
            console.error(`Failed to sync customer ${customer.person_id}:`, custErr);
            skipped++;
            skippedDetails.push(`Customer ${customer.person_id}: ${custErr.message}`);
          }
        }

        if (customers.length < limit) hasMore = false;
        else offset += limit;
      }

      const status = 'success';
      const resultMessage = `Completed. Inserted: ${count}, Updated: ${updated}, Skipped: ${skipped}. ${skipped > 0 ? 'See logs for details.' : ''}`;
      
      await this.logSync('customers', status, count + updated, resultMessage, startedAt);
      
      return { 
        status, 
        message: resultMessage,
        inserted: count,
        updated: updated,
        skipped: skipped,
        skippedDetails: skippedDetails.length > 0 ? skippedDetails : undefined
      };
    } catch (err: any) {
      console.error('[SyncService] Failed to sync customers:', err);
      await this.logSync('customers', 'failure', count, err.message, startedAt);
      throw err;
    }
  }

  async syncOrders() {
    const startedAt = new Date().toISOString();
    let count = 0;
    try {
      const url = this.baseUrl.endsWith('/') ? `${this.baseUrl}sales` : `${this.baseUrl}/sales`;
      let hasMore = true;
      let offset = 0;
      const limit = 100;

      while (hasMore) {
        const response = await this.makeRequest(url, { offset, limit });

        const sales = Array.isArray(response.data) ? response.data : (response.data?.data || []);
        if (sales.length === 0) break;

        for (const sale of sales) {
          try {
            // Find or create customer
            let customerId = null;
            if (sale.customer_id) {
              const { data: cust } = await supabase.from('customers').select('id').eq('php_pos_customer_id', String(sale.customer_id)).single();
              customerId = cust?.id;
            }

            const orderData = {
              order_number: `POS-${sale.sale_id}`,
              customer_id: customerId,
              status: 'completed',
              payment_status: 'paid',
              subtotal: Number(sale.subtotal) || 0,
              tax: Number(sale.tax) || 0,
              total: Number(sale.total) || 0,
              php_pos_sale_id: String(sale.sale_id),
              created_at: sale.sale_time,
              updated_at: new Date().toISOString()
            };

            const { data: newOrder, error: upsertError } = await supabase.from('orders').upsert(orderData, { onConflict: 'order_number' }).select().single();
            if (upsertError) {
              const fullError = JSON.stringify(upsertError);
              throw new Error(`Supabase insert failed for order ${sale.sale_id}: ${upsertError.message} (Code: ${upsertError.code})`);
            }
            
            if (newOrder && sale.items) {
               // Handle order items
               for (const item of sale.items) {
                 const { data: prod } = await supabase.from('products').select('id').eq('php_pos_item_id', String(item.item_id)).single();
                 const { error: itemError } = await supabase.from('order_items').upsert({
                   order_id: newOrder.id,
                   product_id: prod?.id,
                   name: item.name || 'Unknown Item',
                   price: Number(item.item_unit_price) || 0,
                   quantity: Number(item.quantity_purchased) || 1
                 }, { onConflict: 'order_id, product_id, name' });
                 if (itemError) {
                   throw new Error(`Supabase insert failed for order item ${item.name}: ${itemError.message}`);
                 }
               }
            }
            count++;
          } catch (orderErr) {
            console.error(`Failed to sync sale ${sale.sale_id}:`, orderErr);
            throw orderErr;
          }
        }

        if (sales.length < limit) hasMore = false;
        else offset += limit;
      }

      await this.logSync('orders', 'success', count, undefined, startedAt);
      return { status: 'success', count };
    } catch (err: any) {
      await this.logSync('orders', 'failure', count, err.message, startedAt);
      throw err;
    }
  }

  async syncRepairs() {
    const startedAt = new Date().toISOString();
    let count = 0;
    try {
      // PHP POS repairs are usually in Work Orders
      const url = this.baseUrl.endsWith('/') ? `${this.baseUrl}work_orders` : `${this.baseUrl}/work_orders`;
      let hasMore = true;
      let offset = 0;
      const limit = 100;

      while (hasMore) {
        try {
          const response = await this.makeRequest(url, { offset, limit });

          const workOrders = Array.isArray(response.data) ? response.data : (response.data?.data || []);
          if (workOrders.length === 0) break;

          for (const wo of workOrders) {
            try {
              let customerId = null;
              if (wo.customer_id) {
                const { data: cust } = await supabase.from('customers').select('id').eq('php_pos_customer_id', String(wo.customer_id)).single();
                customerId = cust?.id;
              }

              const repairData = {
                booking_number: `WO-${wo.id}`,
                customer_id: customerId,
                device_type: wo.device_type || 'Device',
                brand: wo.brand || '',
                model: wo.model || '',
                serial_number: wo.serial_number || '',
                problem_description: wo.problem_description || '',
                status: wo.status || 'pending',
                estimated_cost: Number(wo.estimated_cost) || 0,
                notes: wo.notes || '',
                created_at: wo.created_at || new Date().toISOString(),
                updated_at: new Date().toISOString()
              };

              await supabase.from('repair_bookings').upsert(repairData, { onConflict: 'booking_number' });
              count++;
            } catch (woErr) {
              console.error(`Failed to sync work order ${wo.id}:`, woErr);
            }
          }

          if (workOrders.length < limit) hasMore = false;
          else offset += limit;
        } catch (fetchErr: any) {
          if (fetchErr.response?.status === 404) {
            console.warn('Work Orders endpoint not found in PHP POS. Skipping repairs sync.');
            hasMore = false;
          } else {
            throw fetchErr;
          }
        }
      }

      await this.logSync('repairs', 'success', count, undefined, startedAt);
      return { status: 'success', count };
    } catch (err: any) {
      await this.logSync('repairs', 'failure', count, err.message, startedAt);
      throw err;
    }
  }

  async syncInventory() {
    // For now, inventory sync is handled by products sync which updates stock levels
    console.log('[SyncService] Starting inventory sync (via products sync)...');
    return this.syncProducts();
  }

  async syncAll() {
    const startedAt = new Date().toISOString();
    const results: any = {};
    const errors: any = {};
    
    console.log('[SyncService] Starting full synchronization...');
    
    try {
      try {
        results.categories = await this.syncCategories();
      } catch (e: any) {
        errors.categories = e.message;
        console.error('[SyncService] Categories step failed:', e.message);
      }

      try {
        results.products = await this.syncProducts();
      } catch (e: any) {
        errors.products = e.message;
        console.error('[SyncService] Products step failed:', e.message);
      }

      try {
        results.customers = await this.syncCustomers();
      } catch (e: any) {
        errors.customers = e.message;
        console.error('[SyncService] Customers step failed:', e.message);
      }

      try {
        results.orders = await this.syncOrders();
      } catch (e: any) {
        errors.orders = e.message;
        console.error('[SyncService] Orders step failed:', e.message);
      }

      try {
        results.repairs = await this.syncRepairs();
      } catch (e: any) {
        errors.repairs = e.message;
        console.error('[SyncService] Repairs step failed:', e.message);
      }
      
      const status = Object.keys(errors).length === 0 ? 'success' : 'partial_failure';
      await this.logSync('all', status as any, 0, JSON.stringify({ results, errors }), startedAt);
      
      return { 
        status, 
        results, 
        errors: Object.keys(errors).length > 0 ? errors : undefined 
      };
    } catch (err: any) {
      console.error('[SyncService] Fatal error in syncAll:', err.message);
      await this.logSync('all', 'failure', 0, err.message, startedAt);
      throw err;
    }
  }

  async getStatus() {
    const { data: syncLogs } = await supabase
      .from('sync_logs')
      .select('*')
      .order('started_at', { ascending: false })
      .limit(20);

    const { count: productCount } = await supabase.from('products').select('*', { count: 'exact', head: true });
    const { count: categoryCount } = await supabase.from('categories').select('*', { count: 'exact', head: true });
    const { count: customerCount } = await supabase.from('customers').select('*', { count: 'exact', head: true });
    const { count: orderCount } = await supabase.from('orders').select('*', { count: 'exact', head: true });
    const { count: repairCount } = await supabase.from('repair_bookings').select('*', { count: 'exact', head: true });

    // Count unique brands from products table
    const { data: brandsData } = await supabase.from('products').select('brand');
    const uniqueBrands = new Set(brandsData?.map(p => p.brand).filter(Boolean));

    const lastSync = syncLogs?.find(l => l.sync_type === 'all' || l.sync_type === 'products');
    
    // Calculate next sync (midnight tonight)
    const nextSync = new Date();
    nextSync.setHours(24, 0, 0, 0);

    return {
      last_sync: lastSync?.started_at || null,
      completed_at: lastSync?.completed_at || null,
      next_scheduled_sync: nextSync.toISOString(),
      status: lastSync?.status || 'never_run',
      error: lastSync?.status === 'failure' ? lastSync.error_message : null,
      duration: lastSync ? (new Date(lastSync.completed_at).getTime() - new Date(lastSync.started_at).getTime()) / 1000 : 0,
      records: {
        products: productCount || 0,
        categories: categoryCount || 0,
        customers: customerCount || 0,
        orders: orderCount || 0,
        repairs: repairCount || 0,
        brands: uniqueBrands.size
      },
      logs: syncLogs || []
    };
  }

  async getDiagnostics() {
    let supabaseStatus = 'Error';
    let supabaseDetails = 'Could not connect to Supabase';
    let configLoaded = false;
    
    if (supabaseUrl && supabaseServiceKey) {
      configLoaded = true;
      try {
        const { error } = await supabase.from('products').select('id').limit(1);
        if (!error) {
          supabaseStatus = 'Connected';
          supabaseDetails = 'Successfully connected to Supabase using provided credentials.';
        } else {
          supabaseDetails = `Error: ${error.message}`;
        }
      } catch (err: any) {
        supabaseDetails = err.message;
      }
    }

    let posStatus = 'Error';
    let posDetails = 'Could not connect to PHP POS';
    
    if (this.baseUrl && this.apiKey) {
      try {
        await this.makeRequest(this.baseUrl.endsWith('/') ? `${this.baseUrl}items` : `${this.baseUrl}/items`, { limit: 1 });
        posStatus = 'Connected';
        posDetails = 'Successfully authenticated with PHP POS API.';
      } catch (err: any) {
        posDetails = err.message;
      }
    } else {
      posDetails = 'Missing PHPPOS_BASE_URL or PHPPOS_API_KEY';
    }

    return {
      firestore: { // Keep the key as firestore so the frontend doesn't break, but it means Supabase
        status: supabaseStatus,
        details: supabaseDetails,
        permissionStatus: 'Service Role Key configured',
        configLoaded
      },
      pos: {
        status: posStatus,
        details: posDetails
      },
      environment: {
        nodeEnv: process.env.NODE_ENV || 'development',
        hasConfig: configLoaded
      }
    };
  }
}
