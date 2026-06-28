import { createClient } from '@supabase/supabase-js';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default async function handler(req: any, res: any) {
  // Protect the route
  const secret = req.query.secret || req.headers['x-sync-secret'];
  const authHeader = req.headers['authorization'];
  const cronSecret = process.env.CRON_SECRET;
  const isCronAuth = authHeader === `Bearer ${cronSecret}` && cronSecret;

  if ((!secret || secret !== process.env.SYNC_SECRET) && !isCronAuth) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const startedAt = new Date().toISOString();
  let itemsFetched = 0;
  let createdCount = 0;
  let updatedCount = 0;

  try {
    const baseUrl = process.env.PHPPOS_BASE_URL;
    const apiKey = process.env.PHPPOS_API_KEY;

    if (!baseUrl || !apiKey) {
      throw new Error('Missing PHPPOS_BASE_URL or PHPPOS_API_KEY');
    }

    let url = baseUrl.endsWith('/') ? `${baseUrl}customers` : `${baseUrl}/customers`;
    let hasMore = true;
    let offset = 0;
    const limit = 100;

    while (hasMore) {
      console.log(`Fetching customers with offset ${offset}...`);
      const response = await axios.get(url, {
        params: { offset, limit },
        headers: {
          'x-api-key': apiKey,
          'accept': 'application/json'
        }
      });

      const customers = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      if (customers.length === 0) {
        hasMore = false;
        break;
      }

      itemsFetched += customers.length;
      
      for (const customer of customers) {
        const posCustomerId = String(customer.person_id);
        if (!posCustomerId) continue;

        const addressParts = [customer.address_1, customer.address_2].filter(Boolean);
        const address = addressParts.join(', ');

        const customerData = {
          php_pos_customer_id: posCustomerId,
          first_name: customer.first_name || '',
          last_name: customer.last_name || '',
          email: customer.email || '',
          phone: customer.phone_number || '',
          address: address || '',
          city: customer.city || '',
          postal_code: customer.zip || '',
          country: customer.country || '',
          updated_at: new Date().toISOString()
        };

        const { data: existingCust } = await supabase
          .from('customers')
          .select('id')
          .eq('php_pos_customer_id', posCustomerId)
          .single();

        if (existingCust) {
          const { error: updateError } = await supabase
            .from('customers')
            .update(customerData)
            .eq('id', existingCust.id);
          
          if (!updateError) updatedCount++;
          else console.error(`Error updating customer ${posCustomerId}:`, updateError);
        } else {
          const { error: insertError } = await supabase
            .from('customers')
            .insert({ ...customerData, created_at: new Date().toISOString() });
          
          if (!insertError) createdCount++;
          else console.error(`Error inserting customer ${posCustomerId}:`, insertError);
        }
      }

      if (customers.length < limit) {
        hasMore = false;
      } else {
        offset += limit;
      }
    }

    // Log the sync
    await supabase.from('sync_logs').insert({
      sync_type: 'customers',
      status: 'success',
      records_synced: itemsFetched,
      started_at: startedAt,
      completed_at: new Date().toISOString()
    });

    return res.status(200).json({
      status: 'success',
      type: 'customers',
      itemsFetched,
      created: createdCount,
      updated: updatedCount
    });

  } catch (error: any) {
    console.error('Customer Sync error:', error);

    // Log the error
    await supabase.from('sync_logs').insert({
      sync_type: 'customers',
      status: 'failure',
      error_message: error.message || 'Unknown error',
      started_at: startedAt,
      completed_at: new Date().toISOString()
    });

    return res.status(500).json({
      status: 'error',
      type: 'customers',
      message: error.message || 'Internal server error'
    });
  }
}
