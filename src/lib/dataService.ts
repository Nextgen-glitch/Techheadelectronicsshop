import { supabase } from '../supabaseClient';
import { Product, Order, Customer, RepairBooking } from '../types';

const CACHE_EXPIRATION = 30 * 60 * 1000; // 30 minutes

interface CachedData<T> {
  data: T[];
  timestamp: number;
}

const memoryCache: Record<string, any> = {};

async function getCachedData<T>(key: string, fetchFn: () => Promise<T[]>): Promise<T[]> {
  const now = Date.now();
  
  // 1. Check memory cache
  if (memoryCache[key]) {
    const cached = memoryCache[key] as CachedData<T>;
    if (now - cached.timestamp < CACHE_EXPIRATION) {
      console.log(`Using memory cache for ${key}`);
      return cached.data;
    }
  }

  // 2. Check sessionStorage
  const sessionKey = `techhead_cache_${key}`;
  const stored = sessionStorage.getItem(sessionKey);
  if (stored) {
    try {
      const parsed: CachedData<T> = JSON.parse(stored);
      if (now - parsed.timestamp < CACHE_EXPIRATION) {
        console.log(`Using sessionStorage cache for ${key}`);
        memoryCache[key] = parsed;
        return parsed.data;
      }
    } catch (e) {
      console.error(`Failed to parse cache for ${key}`, e);
    }
  }

  // 3. Fetch fresh data
  console.log(`Fetching fresh data for ${key} from Supabase...`);
  const data = await fetchFn();
  
  const cacheObj: CachedData<T> = {
    data,
    timestamp: now
  };
  
  memoryCache[key] = cacheObj;
  sessionStorage.setItem(sessionKey, JSON.stringify(cacheObj));
  
  return data;
}

export async function fetchProducts(forceRefresh = false): Promise<Product[]> {
  if (forceRefresh) {
    delete memoryCache['products'];
    sessionStorage.removeItem('techhead_cache_products');
  }

  return getCachedData<Product>('products', async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      if (error.code === '42P01') { // Relation does not exist
        console.warn('Products table not found. Returning empty list.');
        return [];
      }
      throw error;
    }
    return data as Product[];
  });
}

export async function fetchOrders(forceRefresh = false): Promise<Order[]> {
  if (forceRefresh) {
    delete memoryCache['orders'];
    sessionStorage.removeItem('techhead_cache_orders');
  }

  return getCachedData<Order>('orders', async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      if (error.code === '42P01') {
        console.warn('Orders table not found. Returning empty list.');
        return [];
      }
      throw error;
    }
    return data as Order[];
  });
}

export async function fetchCustomers(forceRefresh = false): Promise<Customer[]> {
  if (forceRefresh) {
    delete memoryCache['customers'];
    sessionStorage.removeItem('techhead_cache_customers');
  }

  return getCachedData<Customer>('customers', async () => {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      if (error.code === '42P01') {
        console.warn('Customers table not found. Returning empty list.');
        return [];
      }
      throw error;
    }
    
    return data.map((row: any) => ({
      id: row.id,
      name: [row.first_name, row.last_name].filter(Boolean).join(' ') || 'Unknown',
      email: row.email || '',
      phone: row.phone || '',
      addresses: [row.address, row.city, row.postal_code, row.country].filter(Boolean),
      createdAt: row.created_at
    })) as Customer[];
  });
}

export async function fetchRepairs(forceRefresh = false): Promise<RepairBooking[]> {
  if (forceRefresh) {
    delete memoryCache['repairs'];
    sessionStorage.removeItem('techhead_cache_repairs');
  }

  return getCachedData<RepairBooking>('repairs', async () => {
    const { data, error } = await supabase
      .from('repair_bookings')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      if (error.code === '42P01') {
        console.warn('Repair bookings table not found. Returning empty list.');
        return [];
      }
      throw error;
    }
    
    return data.map((item: any) => {
      let parsedNotes: any = {};
      try {
        if (item.notes && item.notes.startsWith('{')) {
          parsedNotes = JSON.parse(item.notes);
        } else if (item.notes) {
          const nameMatch = item.notes.match(/Name:\s*(.*)/);
          const emailMatch = item.notes.match(/Email:\s*(.*)/);
          const phoneMatch = item.notes.match(/Phone:\s*(.*)/);
          if (nameMatch) parsedNotes.contact_name = nameMatch[1].trim();
          if (emailMatch) parsedNotes.contact_email = emailMatch[1].trim();
          if (phoneMatch) parsedNotes.contact_phone = phoneMatch[1].trim();
        }
      } catch (e) {
        // ignore
      }

      return {
        id: item.booking_number || item.case_id || item.id,
        deviceType: item.device_type,
        brandModel: item.brand || item.model || item.brand_model,
        issue: item.problem_description || item.issue,
        serviceMode: parsedNotes.service_mode || item.service_mode,
        date: parsedNotes.scheduled_date || item.scheduled_date || item.date,
        time: parsedNotes.scheduled_time || item.scheduled_time || item.time,
        contactName: parsedNotes.contact_name || item.contact_name,
        contactEmail: parsedNotes.contact_email || item.contact_email,
        contactPhone: parsedNotes.contact_phone || item.contact_phone,
        notes: item.notes,
        status: item.status,
        priceQuote: item.estimated_cost || item.price_quote || 0,
        createdAt: item.created_at,
        description: item.problem_description || item.description
      };
    });
  });
}

export async function createOrder(orderData: any, items: any[]) {
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert(orderData)
    .select()
    .single();

  if (orderError) throw orderError;

  if (order && items.length > 0) {
    const orderItems = items.map(item => ({
      order_id: order.id,
      product_id: item.product.id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      color: item.selectedColor?.name,
      storage: item.selectedStorage
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) throw itemsError;
  }

  return order;
}

export async function createRepairBooking(bookingData: any) {
  const response = await fetch('/api/repairs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ booking: bookingData })
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Failed to create repair booking');
  }

  return await response.json();
}

export async function updateRepairStatus(repairId: string, newStatus: string) {
  const response = await fetch(`/api/repairs/${repairId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: newStatus })
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Failed to update repair status');
  }

  return await response.json();
}

export function clearAllCaches() {
  Object.keys(memoryCache).forEach(key => delete memoryCache[key]);
  Object.keys(sessionStorage).forEach(key => {
    if (key.startsWith('techhead_cache_')) {
      sessionStorage.removeItem(key);
    }
  });
}
