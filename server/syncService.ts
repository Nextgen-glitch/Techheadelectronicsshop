import { createClient } from '@supabase/supabase-js';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export class SyncService {
  private baseUrl: string;
  private apiKey: string;

  constructor() {
    this.baseUrl = process.env.PHPPOS_BASE_URL || '';
    this.apiKey = process.env.PHPPOS_API_KEY || '';
  }

  private async logSync(type: string, status: 'success' | 'failure', records: number, error?: string, startedAt?: string) {
    await supabase.from('sync_logs').insert({
      sync_type: type,
      status,
      records_synced: records,
      error_message: error,
      started_at: startedAt || new Date().toISOString(),
      completed_at: new Date().toISOString()
    });
  }

  async syncCategories() {
    const startedAt = new Date().toISOString();
    let count = 0;
    try {
      const url = this.baseUrl.endsWith('/') ? `${this.baseUrl}categories` : `${this.baseUrl}/categories`;
      const response = await axios.get(url, {
        headers: { 'x-api-key': this.apiKey, 'accept': 'application/json' }
      });
      const categories = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      
      for (const cat of categories) {
        const catName = (cat.name || cat.category || 'Uncategorized') as string;
        const slug = catName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'uncategorized';
        
        await supabase.from('categories').upsert({
          name: catName,
          slug: slug
        }, { onConflict: 'name' });
        count++;
      }
      
      await this.logSync('categories', 'success', count, undefined, startedAt);
      return { status: 'success', count };
    } catch (err: any) {
      await this.logSync('categories', 'failure', count, err.message, startedAt);
      throw err;
    }
  }

  async syncProducts() {
    const startedAt = new Date().toISOString();
    let count = 0;
    try {
      const url = this.baseUrl.endsWith('/') ? `${this.baseUrl}items` : `${this.baseUrl}/items`;
      let hasMore = true;
      let offset = 0;
      const limit = 100;

      const { data: categories } = await supabase.from('categories').select('id, name');
      const catMap = new Map(categories?.map(c => [c.name, c.id]));

      while (hasMore) {
        const response = await axios.get(url, {
          params: { offset, limit },
          headers: { 'x-api-key': this.apiKey, 'accept': 'application/json' }
        });

        const items = Array.isArray(response.data) ? response.data : (response.data?.data || []);
        if (items.length === 0) break;

        for (const item of items) {
          try {
            const catName = item.category || 'Uncategorized';
            let categoryId = catMap.get(catName);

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
              tax_rate: (item.taxes && item.taxes[0]) ? Number(item.taxes[0].percent) : 0,
              images: imageUrls,
              thumbnail_url: imageUrls[0] || null,
              status: item.deleted ? 'archived' : 'active',
              updated_at: new Date().toISOString()
            };

            await supabase.from('products').upsert(productData, { onConflict: 'php_pos_item_id' });
            count++;
          } catch (itemErr) {
            console.error(`Failed to sync item ${item.item_id}:`, itemErr);
          }
        }

        if (items.length < limit) hasMore = false;
        else offset += limit;
      }

      await this.logSync('products', 'success', count, undefined, startedAt);
      return { status: 'success', count };
    } catch (err: any) {
      await this.logSync('products', 'failure', count, err.message, startedAt);
      throw err;
    }
  }

  async syncCustomers() {
    const startedAt = new Date().toISOString();
    let count = 0;
    try {
      const url = this.baseUrl.endsWith('/') ? `${this.baseUrl}customers` : `${this.baseUrl}/customers`;
      let hasMore = true;
      let offset = 0;
      const limit = 100;

      while (hasMore) {
        const response = await axios.get(url, {
          params: { offset, limit },
          headers: { 'x-api-key': this.apiKey, 'accept': 'application/json' }
        });

        const customers = Array.isArray(response.data) ? response.data : (response.data?.data || []);
        if (customers.length === 0) break;

        for (const customer of customers) {
          try {
            const customerData = {
              php_pos_customer_id: String(customer.person_id),
              first_name: customer.first_name || '',
              last_name: customer.last_name || '',
              email: customer.email || '',
              phone: customer.phone_number || '',
              address: [customer.address_1, customer.address_2].filter(Boolean).join(', ') || '',
              city: customer.city || '',
              postal_code: customer.zip || '',
              country: customer.country || '',
              updated_at: new Date().toISOString()
            };

            await supabase.from('customers').upsert(customerData, { onConflict: 'php_pos_customer_id' });
            count++;
          } catch (custErr) {
            console.error(`Failed to sync customer ${customer.person_id}:`, custErr);
          }
        }

        if (customers.length < limit) hasMore = false;
        else offset += limit;
      }

      await this.logSync('customers', 'success', count, undefined, startedAt);
      return { status: 'success', count };
    } catch (err: any) {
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
        const response = await axios.get(url, {
          params: { offset, limit },
          headers: { 'x-api-key': this.apiKey, 'accept': 'application/json' }
        });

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

            const { data: newOrder } = await supabase.from('orders').upsert(orderData, { onConflict: 'order_number' }).select().single();
            
            if (newOrder && sale.items) {
               // Handle order items
               for (const item of sale.items) {
                 const { data: prod } = await supabase.from('products').select('id').eq('php_pos_item_id', String(item.item_id)).single();
                 await supabase.from('order_items').upsert({
                   order_id: newOrder.id,
                   product_id: prod?.id,
                   name: item.name || 'Unknown Item',
                   price: Number(item.item_unit_price) || 0,
                   quantity: Number(item.quantity_purchased) || 1
                 }, { onConflict: 'order_id, product_id, name' });
               }
            }
            count++;
          } catch (orderErr) {
            console.error(`Failed to sync sale ${sale.sale_id}:`, orderErr);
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
          const response = await axios.get(url, {
            params: { offset, limit },
            headers: { 'x-api-key': this.apiKey, 'accept': 'application/json' }
          });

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

  async syncAll() {
    const startedAt = new Date().toISOString();
    const results: any = {};
    try {
      results.categories = await this.syncCategories();
      results.products = await this.syncProducts();
      results.customers = await this.syncCustomers();
      results.orders = await this.syncOrders();
      results.repairs = await this.syncRepairs();
      
      await this.logSync('all', 'success', 0, JSON.stringify(results), startedAt);
      return { status: 'success', results };
    } catch (err: any) {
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
        repairs: repairCount || 0
      },
      logs: syncLogs || []
    };
  }
}
