import { createClient } from '@supabase/supabase-js';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const anonKey = process.env.VITE_SUPABASE_ANON_KEY || '';
const supabaseKey = serviceKey || anonKey;
const supabase = createClient(supabaseUrl, supabaseKey);

export async function statusHandler(req: any, res: any) {
  try {
    const { data: lastSync, error } = await supabase
      .from('sync_logs')
      .select('*')
      .eq('sync_type', 'products')
      .order('started_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 is "No rows found"
      return res.status(500).json({ error: error.message });
    }

    return res.status(200).json({
      last_sync: lastSync?.started_at || null,
      completed_at: lastSync?.completed_at || null,
      status: lastSync?.status || 'never_run',
      records_synced: lastSync?.records_synced || 0,
      error_message: lastSync?.error_message || null,
      results: lastSync?.metadata || {} // Store extra info if needed
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
}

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
  let categoriesCreated = 0;
  let productsCreated = 0;
  let productsUpdated = 0;
  let imagesProcessed = 0;

  try {
    const baseUrl = process.env.PHPPOS_BASE_URL;
    const apiKey = process.env.PHPPOS_API_KEY;

    if (!baseUrl || !apiKey) {
      throw new Error('Missing PHPPOS_BASE_URL or PHPPOS_API_KEY');
    }

    const itemsUrl = baseUrl.endsWith('/') ? `${baseUrl}items` : `${baseUrl}/items`;
    const categoriesUrl = baseUrl.endsWith('/') ? `${baseUrl}categories` : `${baseUrl}/categories`;
    
    // 1. Fetch and Sync Categories
    console.log('Fetching categories from PHP POS...');
    try {
      const catResponse = await axios.get(categoriesUrl, {
        headers: { 'x-api-key': apiKey, 'accept': 'application/json' }
      });
      const posCategories = Array.isArray(catResponse.data) ? catResponse.data : (catResponse.data?.data || []);
      
      for (const cat of posCategories) {
        const catName = (cat.name || cat.category || 'Uncategorized') as string;
        const slug = catName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'uncategorized';
        await supabase
          .from('categories')
          .upsert({ name: catName, slug: slug }, { onConflict: 'name' });
        
        categoriesCreated++;
      }
    } catch (catFetchErr) {
      console.warn('Failed to fetch categories endpoint, will sync inline.');
    }

    let hasMore = true;
    let offset = 0;
    const limit = 100;

    // To track categories and avoid redundant lookups/inserts
    const categoryMap = new Map<string, string>();

    // 1. Pre-fetch existing categories
    const { data: existingCats } = await supabase.from('categories').select('id, name');
    existingCats?.forEach(cat => categoryMap.set(cat.name, cat.id));

    while (hasMore) {
      console.log(`Fetching items with offset ${offset}...`);
      const response = await axios.get(itemsUrl, {
        params: { offset, limit },
        headers: {
          'x-api-key': apiKey,
          'accept': 'application/json'
        }
      });

      const items = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      if (items.length === 0) {
        hasMore = false;
        break;
      }

      itemsFetched += items.length;

      for (const item of items) {
        const posItemId = String(item.item_id);
        if (!posItemId) continue;

        // --- Handle Category ---
        const catName = item.category || 'Uncategorized';
        let categoryId = categoryMap.get(catName);

        if (!categoryId) {
          // Create category if it doesn't exist
          const slug = catName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
          const { data: newCat, error: catError } = await supabase
            .from('categories')
            .upsert({ name: catName, slug: slug || 'uncategorized' }, { onConflict: 'name' })
            .select()
            .single();
          
          if (newCat && newCat.id) {
            const cid = String(newCat.id);
            categoryId = cid;
            categoryMap.set(catName, cid);
            categoriesCreated++;
          } else if (catError) {
            console.error(`Error creating category ${catName}:`, catError);
            // Fallback: try to find it again in case of race condition
            const { data: foundCat } = await supabase.from('categories').select('id').eq('name', catName).single();
            if (foundCat && foundCat.id) {
              const fid = String(foundCat.id);
              categoryId = fid;
              categoryMap.set(catName, fid);
            }
          }
        }

        // --- Handle Stock ---
        let totalStock = 0;
        if (item.locations && typeof item.locations === 'object') {
          Object.values(item.locations).forEach((loc: any) => {
            totalStock += Number(loc.quantity) || 0;
          });
        }

        // --- Handle Images ---
        const imageUrls = Array.isArray(item.images) 
          ? item.images.map((img: any) => img.image_url).filter(Boolean)
          : [];
        
        imagesProcessed += imageUrls.length;

        // --- Upsert Product ---
        const productData = {
          php_pos_item_id: posItemId,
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

        const { data: existingProd } = await supabase
          .from('products')
          .select('id')
          .eq('php_pos_item_id', posItemId)
          .single();

        if (existingProd) {
          const { error: updateError } = await supabase
            .from('products')
            .update(productData)
            .eq('id', existingProd.id);
          
          if (!updateError) productsUpdated++;
          else console.error(`Error updating product ${posItemId}:`, updateError);
        } else {
          const { error: insertError } = await supabase
            .from('products')
            .insert({ ...productData, created_at: new Date().toISOString() });
          
          if (!insertError) productsCreated++;
          else console.error(`Error inserting product ${posItemId}:`, insertError);
        }
      }

      if (items.length < limit) {
        hasMore = false;
      } else {
        offset += limit;
      }
    }

    // Log the sync
    await supabase.from('sync_logs').insert({
      sync_type: 'products',
      status: 'success',
      records_synced: itemsFetched,
      completed_at: new Date().toISOString(),
      started_at: startedAt
    });

    return res.status(200).json({
      status: 'success',
      message: 'Synchronization completed successfully',
      results: {
        itemsFetched,
        categoriesCreated,
        productsCreated,
        productsUpdated,
        imagesProcessed
      }
    });

  } catch (error: any) {
    console.error('Sync error:', error);

    // Log the error
    await supabase.from('sync_logs').insert({
      sync_type: 'products',
      status: 'failure',
      error_message: error.message || 'Unknown error',
      started_at: startedAt,
      completed_at: new Date().toISOString()
    });

    return res.status(500).json({
      status: 'error',
      message: error.message || 'Internal server error'
    });
  }
}
