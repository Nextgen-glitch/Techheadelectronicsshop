import admin from 'firebase-admin';
import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore';
import axios from 'axios';
import fs from 'fs';
import path from 'path';

// Load configuration for fallback
const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
let firebaseConfig: any = {};
try {
  if (fs.existsSync(configPath)) {
    firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  }
} catch (err) {
  console.error('Error reading firebase-applet-config.json:', err);
}

/**
 * Ensures Firebase Admin is initialized.
 * Prioritizes service account if provided, otherwise falls back to ADC with Project ID.
 */
function ensureInitialized() {
  if (admin.apps.length > 0) return true;

  try {
    const serviceAccountB64 = process.env.FIREBASE_SERVICE_ACCOUNT_B64;
    
    if (serviceAccountB64 && serviceAccountB64.trim().length > 0) {
      console.log('Initializing Firebase Admin with service account from env...');
      const serviceAccountJson = Buffer.from(serviceAccountB64, 'base64').toString('utf-8');
      if (!serviceAccountJson.trim()) {
        throw new Error('Decoded service account JSON is empty');
      }
      const serviceAccount = JSON.parse(serviceAccountJson);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: firebaseConfig.projectId
      });
      console.log('Firebase Admin initialized with service account.');
      return true;
    } else if (firebaseConfig.projectId) {
      console.log('Initializing Firebase Admin with Project ID fallback:', firebaseConfig.projectId);
      admin.initializeApp({
        projectId: firebaseConfig.projectId
      });
      console.log('Firebase Admin initialized with Project ID.');
      return true;
    } else {
      console.error('Critical: No Firebase configuration found (env or config file).');
      return false;
    }
  } catch (error) {
    console.error('Failed to initialize Firebase Admin:', error);
    return false;
  }
}

/**
 * Returns the Firestore instance for the configured database.
 */
function getDb() {
  if (!ensureInitialized()) {
    throw new Error('Firebase Admin could not be initialized. Check configuration.');
  }
  
  // Use the specific database ID if present in config, otherwise default.
  const databaseId = firebaseConfig.firestoreDatabaseId || '(default)';
  return getFirestore(admin.app(), databaseId);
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

  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let db: any;
  try {
    db = getDb();
  } catch (initError: any) {
    console.error('Initialization error in handler:', initError);
    return res.status(500).json({ error: 'Firebase initialization failed', details: initError.message });
  }

  const startedAt = Timestamp.now();
  let itemsFetched = 0;
  let createdCount = 0;
  let updatedCount = 0;

  try {
    const baseUrl = process.env.PHPPOS_BASE_URL;
    const apiKey = process.env.PHPPOS_API_KEY;

    if (!baseUrl || !apiKey) {
      throw new Error('Missing PHPPOS_BASE_URL or PHPPOS_API_KEY');
    }

    let url = baseUrl.endsWith('/') ? `${baseUrl}items` : `${baseUrl}/items`;
    let hasMore = true;
    let offset = 0;
    const limit = 100;

    while (hasMore) {
      console.log(`Fetching items with offset ${offset}...`);
      const response = await axios.get(url, {
        params: {
          offset,
          limit
        },
        headers: {
          'x-api-key': apiKey,
          'accept': 'application/json'
        }
      });

      console.log('PHPPOS RAW RESPONSE:', JSON.stringify(response.data));

      const items = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      if (items.length === 0) {
        hasMore = false;
        break;
      }

      itemsFetched += items.length;

      const batch = db.batch();
      
      for (const item of items) {
        const posItemId = item.item_id;
        if (!posItemId) continue;

        // Calculate total stock from all locations
        let totalStock = 0;
        if (item.locations && typeof item.locations === 'object') {
          Object.values(item.locations).forEach((loc: any) => {
            totalStock += Number(loc.quantity) || 0;
          });
        }

        // Map images array of objects to array of URL strings
        const imageUrls = Array.isArray(item.images) 
          ? item.images.map((img: any) => img.image_url).filter(Boolean)
          : [];

        const productData = {
          posItemId,
          name: item.name || 'Unknown Product',
          category: item.category || 'Uncategorized',
          price: Number(item.unit_price) || 0,
          stock: totalStock,
          images: imageUrls,
          updatedAt: FieldValue.serverTimestamp()
        };

        const productQuery = await db.collection('products')
          .where('posItemId', '==', posItemId)
          .limit(1)
          .get();

        if (!productQuery.empty) {
          const docRef = productQuery.docs[0].ref;
          batch.update(docRef, productData);
          updatedCount++;
        } else {
          const docRef = db.collection('products').doc();
          batch.set(docRef, {
            ...productData,
            createdAt: FieldValue.serverTimestamp(),
            status: 'active',
            description: '',
            salePrice: null,
            collections: [],
            featured: false
          });
          createdCount++;
        }
      }

      await batch.commit();

      if (items.length < limit) {
        hasMore = false;
      } else {
        offset += limit;
      }
    }

    await db.collection('syncLogs').add({
      timestamp: FieldValue.serverTimestamp(),
      itemsFetched,
      created: createdCount,
      updated: updatedCount,
      status: 'success'
    });

    return res.status(200).json({
      status: 'success',
      itemsFetched,
      created: createdCount,
      updated: updatedCount
    });

  } catch (error: any) {
    console.error('Sync error:', error);

    try {
      if (db) {
        await db.collection('syncLogs').add({
          timestamp: FieldValue.serverTimestamp(),
          status: 'error',
          error: error.message || 'Unknown error'
        });
      }
    } catch (logError) {
      console.error('Failed to log error to Firestore:', logError);
    }

    return res.status(500).json({
      status: 'error',
      message: error.message || 'Internal server error'
    });
  }
}
