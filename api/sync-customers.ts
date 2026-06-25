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
        params: {
          offset,
          limit
        },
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

      const batch = db.batch();
      
      for (const customer of customers) {
        const posCustomerId = customer.person_id;
        if (!posCustomerId) continue;

        const name = `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || 'Unknown Customer';
        
        // Combine address fields
        const addressParts = [customer.address_1, customer.address_2].filter(Boolean);
        const address = addressParts.join(', ');

        const customerData = {
          posCustomerId,
          name,
          firstName: customer.first_name || '',
          lastName: customer.last_name || '',
          email: customer.email || '',
          phone: customer.phone_number || '',
          address: address || '',
          city: customer.city || '',
          state: customer.state || '',
          zip: customer.zip || '',
          country: customer.country || '',
          companyName: customer.company_name || '',
          notes: customer.comments || '',
          updatedAt: FieldValue.serverTimestamp()
        };

        const customerQuery = await db.collection('customers')
          .where('posCustomerId', '==', posCustomerId)
          .limit(1)
          .get();

        if (!customerQuery.empty) {
          const docRef = customerQuery.docs[0].ref;
          batch.update(docRef, customerData);
          updatedCount++;
        } else {
          const docRef = db.collection('customers').doc();
          batch.set(docRef, {
            ...customerData,
            createdAt: FieldValue.serverTimestamp()
          });
          createdCount++;
        }
      }

      await batch.commit();

      if (customers.length < limit) {
        hasMore = false;
      } else {
        offset += limit;
      }
    }

    await db.collection('syncLogs').add({
      timestamp: FieldValue.serverTimestamp(),
      type: 'customers',
      itemsFetched,
      created: createdCount,
      updated: updatedCount,
      status: 'success'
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

    try {
      if (db) {
        await db.collection('syncLogs').add({
          timestamp: FieldValue.serverTimestamp(),
          type: 'customers',
          status: 'error',
          error: error.message || 'Unknown error'
        });
      }
    } catch (logError) {
      console.error('Failed to log customer sync error to Firestore:', logError);
    }

    return res.status(500).json({
      status: 'error',
      type: 'customers',
      message: error.message || 'Internal server error'
    });
  }
}
