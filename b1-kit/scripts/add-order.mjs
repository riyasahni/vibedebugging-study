#!/usr/bin/env node
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Parse arguments
const args = process.argv.slice(2);
const isStandard = args.includes('--standard');
const isExpedited = args.includes('--expedited');

if (!isStandard && !isExpedited) {
  console.error('Usage: node add-order.mjs --standard | --expedited');
  process.exit(1);
}

const shipMethod = isStandard ? 'standard' : 'expedited';

// Read seed CSV
const seedFile = join(__dirname, '../data/orders_seed.csv');
const csvContent = readFileSync(seedFile, 'utf-8');
const lines = csvContent.trim().split('\n');

if (lines.length < 2) {
  console.error('Seed CSV must have header and at least one data row');
  process.exit(1);
}

const headers = lines[0].split(',');
const values = lines[1].split(',');

// Build order object
const order = {};
headers.forEach((header, i) => {
  order[header] = values[i];
});

// Override ship_method and order_ts_utc
order.ship_method = shipMethod;
order.order_ts_utc = new Date().toISOString();
order.qty = parseInt(order.qty, 10);

// POST to sheet-sim
const url = 'http://localhost:4101/orders';

console.log(`📤 Sending ${shipMethod} order to ${url}...`);

try {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order)
  });
  
  const result = await response.json();
  
  if (response.ok) {
    console.log('✅ Order submitted successfully');
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.error('❌ Failed to submit order');
    console.error(JSON.stringify(result, null, 2));
    process.exit(1);
  }
} catch (err) {
  console.error('❌ Error:', err.message);
  console.error('Make sure sheet-sim is running on port 4101');
  process.exit(1);
}
