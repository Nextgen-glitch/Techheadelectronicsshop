import axios from 'axios';

export default async function handler(req: any, res: any) {
  // Protect the route
  const secret = req.query.secret || req.headers['x-sync-secret'];
  if (!secret || secret !== process.env.SYNC_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const baseUrl = process.env.PHPPOS_BASE_URL;
    const apiKey = process.env.PHPPOS_API_KEY;

    if (!baseUrl || !apiKey) {
      throw new Error('Missing PHPPOS_BASE_URL or PHPPOS_API_KEY');
    }

    const url = baseUrl.endsWith('/') ? `${baseUrl}customers` : `${baseUrl}/customers`;
    
    console.log('Fetching raw customers for debugging...');
    const response = await axios.get(url, {
      params: {
        offset: 0,
        limit: 10
      },
      headers: {
        'x-api-key': apiKey,
        'accept': 'application/json'
      }
    });

    // Return the COMPLETE raw JSON response from phpPOS directly
    return res.status(200).json(response.data);

  } catch (error: any) {
    console.error('Debug Customers error:', error);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Internal server error',
      details: error.response?.data || 'No additional details'
    });
  }
}
