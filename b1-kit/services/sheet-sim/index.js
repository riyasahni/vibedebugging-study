import express from 'express';
import cors from 'cors';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4101;

// State
let useEmailField = true; // true => 'customer_email', false => 'email'
let lastOrder = null;
let eventQueue = [];

// Ensure logs directory exists
const logsDir = join(__dirname, '../../logs');
if (!existsSync(logsDir)) {
  mkdirSync(logsDir, { recursive: true });
}

const logFile = join(logsDir, 'orders.jsonl');

// Helper to append JSONL
function appendLog(data) {
  try {
    const line = JSON.stringify(data) + '\n';
    writeFileSync(logFile, line, { flag: 'a' });
  } catch (err) {
    console.error('Failed to write log:', err.message);
  }
}

// Middleware
app.use(cors());
app.use(express.json());

// POST /orders - Accept new order
app.post('/orders', async (req, res) => {
  const order = req.body;
  
  // Validate required fields
  const requiredCommon = ['order_id', 'product_sku', 'qty', 'order_ts_utc', 'ship_method', 'street', 'city', 'state', 'postal'];
  const emailField = useEmailField ? 'customer_email' : 'email';
  const requiredFields = [...requiredCommon, emailField];
  
  const missing = requiredFields.filter(f => !order[f]);
  if (missing.length > 0) {
    return res.status(400).json({ error: 'Missing required fields', missing });
  }
  
  // Validate ship_method
  if (!['standard', 'expedited'].includes(order.ship_method)) {
    return res.status(400).json({ error: 'ship_method must be "standard" or "expedited"' });
  }
  
  // Validate qty is integer
  if (!Number.isInteger(order.qty)) {
    return res.status(400).json({ error: 'qty must be an integer' });
  }
  
  // Validate order_ts_utc is ISO string
  if (isNaN(Date.parse(order.order_ts_utc))) {
    return res.status(400).json({ error: 'order_ts_utc must be a valid ISO 8601 string' });
  }
  
  // Save to log
  appendLog(order);
  lastOrder = order;
  eventQueue.push(order);
  
  // Webhook if configured
  if (process.env.ORDER_WEBHOOK_URL) {
    try {
      const response = await fetch(process.env.ORDER_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
      console.log(`Webhook POST to ${process.env.ORDER_WEBHOOK_URL}: ${response.status}`);
    } catch (err) {
      console.error('Webhook failed:', err.message);
    }
  }
  
  res.status(201).json({ ok: true });
});

// GET /orders/latest - Return last order
app.get('/orders/latest', (req, res) => {
  res.json(lastOrder || {});
});

// GET /events/poll - Poll for events
app.get('/events/poll', (req, res) => {
  if (eventQueue.length > 0) {
    const event = eventQueue.shift();
    res.json({ event: 'order_created', data: event });
  } else {
    res.status(204).send();
  }
});

// POST /admin/toggle-schema - Toggle email field name
app.post('/admin/toggle-schema', (req, res) => {
  useEmailField = !useEmailField;
  const schema = useEmailField ? 'customer_email' : 'email';
  console.log(`Schema toggled to: ${schema}`);
  res.json({ schema });
});

// POST /admin/duplicate-last - Duplicate last order event
app.post('/admin/duplicate-last', (req, res) => {
  if (!lastOrder) {
    return res.status(400).json({ error: 'No order to duplicate' });
  }
  eventQueue.push(lastOrder);
  console.log('Duplicate event added to queue');
  res.json({ ok: true });
});

// GET /health - Health check
app.get('/health', (req, res) => {
  const schema = useEmailField ? 'customer_email' : 'email';
  res.json({ status: 'ok', schema });
});

// Start server
app.listen(PORT, () => {
  console.log('\n🟢 Sheet Simulator running');
  console.log(`   Base URL: http://localhost:${PORT}`);
  console.log('   Endpoints:');
  console.log(`     POST   /orders              - Submit new order`);
  console.log(`     GET    /orders/latest       - Get last order`);
  console.log(`     GET    /events/poll         - Poll for events`);
  console.log(`     POST   /admin/toggle-schema - Toggle email field`);
  console.log(`     POST   /admin/duplicate-last - Duplicate last order`);
  console.log(`     GET    /health              - Health check`);
  console.log(`   Current schema: ${useEmailField ? 'customer_email' : 'email'}`);
  console.log(`   Logs: ${logFile}\n`);
});
