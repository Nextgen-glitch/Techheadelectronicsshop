import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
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
  console.log(`Fetching fresh data for ${key} from Firestore...`);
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
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Product));
  });
}

export async function fetchOrders(forceRefresh = false): Promise<Order[]> {
  if (forceRefresh) {
    delete memoryCache['orders'];
    sessionStorage.removeItem('techhead_cache_orders');
  }

  return getCachedData<Order>('orders', async () => {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Order));
  });
}

export async function fetchCustomers(forceRefresh = false): Promise<Customer[]> {
  if (forceRefresh) {
    delete memoryCache['customers'];
    sessionStorage.removeItem('techhead_cache_customers');
  }

  return getCachedData<Customer>('customers', async () => {
    const q = query(collection(db, 'customers'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Customer));
  });
}

export async function fetchRepairs(forceRefresh = false): Promise<RepairBooking[]> {
  if (forceRefresh) {
    delete memoryCache['repairs'];
    sessionStorage.removeItem('techhead_cache_repairs');
  }

  return getCachedData<RepairBooking>('repairs', async () => {
    const q = query(collection(db, 'repairs'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map(doc => {
      const data = doc.data();
      return {
        id: data.repairId || doc.id,
        deviceType: 'Device',
        brandModel: data.deviceName || 'Unknown',
        issue: data.issueDescription || '',
        serviceMode: 'Carry-In',
        date: new Date(data.createdAt).toLocaleDateString(),
        time: 'TBD',
        contactName: 'Customer',
        contactEmail: '',
        contactPhone: '',
        notes: data.issueDescription || '',
        status: data.status,
        priceQuote: data.estimatedCost || 0,
        createdAt: data.createdAt
      } as RepairBooking;
    });
  });
}

export function clearAllCaches() {
  Object.keys(memoryCache).forEach(key => delete memoryCache[key]);
  Object.keys(sessionStorage).forEach(key => {
    if (key.startsWith('techhead_cache_')) {
      sessionStorage.removeItem(key);
    }
  });
}
