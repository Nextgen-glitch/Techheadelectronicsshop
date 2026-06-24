import admin from 'firebase-admin';
import axios from 'axios';

// Initialize Firebase Admin only once
if (!admin.apps.length) {
  try {
    const serviceAccountB64 = process.env.FIREBASE_SERVICE_ACCOUNT_B64;
    if (!serviceAccountB64) {
      throw new Error('FIREBASE_SERVICE_ACCOUNT_B64 environment variable is missing');
    }
    const serviceAccount = JSON.parse(
      Buffer.from(serviceAccountB64, 'base64').toString('utf-8')
    );
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log('Firebase Admin initialized successfully');
  } catch (error) {
    console.error('Error initializing Firebase Admin:', error);
  }
}

const db = admin.firestore();

export default async function handler(req: any, res: any) {
  // Protect the route
  const secret = req.query.secret || req.headers['x-sync-secret'];
  if (!secret || secret !== process.env.SYNC_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const startedAt = admin.firestore.Timestamp.now();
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
    const limit = 100; // Typical page size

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

      const items = response.data?.data || [];
      if (items.length === 0) {
        hasMore = false;
        break;
      }

      itemsFetched += items.length;

      // Process items in batches for Firestore
      const batch = db.batch();
      
      for (const item of items) {
        const posItemId = item.item_id || item.id;
        if (!posItemId) continue;

        // Search for existing product by posItemId
        const productQuery = await db.collection('products')
          .where('posItemId', '==', posItemId)
          .limit(1)
          .get();

        const productData = {
          posItemId,
          name: item.name || 'Unknown Product',
          category: item.category || 'Uncategorized',
          price: Number(item.unit_price) || 0,
          stock: Number(item.quantity) || 0,
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        };

        if (!productQuery.empty) {
          // Update existing
          const docRef = productQuery.docs[0].ref;
          batch.update(docRef, productData);
          updatedCount++;
        } else {
          // Create new
          const docRef = db.collection('products').doc();
          batch.set(docRef, {
            ...productData,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            status: 'active',
            images: [],
            description: '',
            salePrice: null,
            collections: [],
            featured: false
          });
          createdCount++;
        }
      }

      await batch.commit();

      // Check if there are more pages
      // Usually the API returns 'total' or we can check items length
      if (items.length < limit) {
        hasMore = false;
      } else {
        offset += limit;
      }
    }

    // Log the sync
    await db.collection('syncLogs').add({
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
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

    // Log the error
    try {
      await db.collection('syncLogs').add({
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        status: 'error',
        error: error.message || 'Unknown error'
      });
    } catch (logError) {
      console.error('Failed to log error to Firestore:', logError);
    }

    return res.status(500).json({
      status: 'error',
      message: error.message || 'Internal server error'
    });
  }
}
