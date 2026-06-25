import express from 'express';
import dotenv from 'dotenv';
import syncHandler from './api/sync-pos'; 
import debugHandler from './api/debug-pos';

dotenv.config();

const app = express();
const port = 3000;

app.use(express.json());

// Register the sync route
app.all('/api/sync-pos', (req, res) => {
  // Pass req and res to the handler
  // We need to wrap it because the handler is async and takes (req, res)
  syncHandler(req, res);
});

// Register the debug route
app.all('/api/debug-pos', (req, res) => {
  debugHandler(req, res);
});

app.get('/', (req, res) => {
  res.send('Inventory Sync API is running.');
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Server is running on http://0.0.0.0:${port}`);
});
