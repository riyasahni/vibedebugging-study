import express from 'express';
import cors from 'cors';
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4106;

// State
let rows = [];

// Ensure directories exist
const dataDir = join(__dirname, 'data');
const logsDir = join(__dirname, '../../logs');

if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
}
if (!existsSync(logsDir)) {
  mkdirSync(logsDir, { recursive: true });
}

const csvFile = join(dataDir, 'fulfillment.csv');
const logFile = join(logsDir, 'fulfillment.jsonl');

// Clear CSV file on startup (fresh start each time)
const CSV_HEADER = 'order_id,processed_ts_utc,ship_by_local,dedup_key,notes\n';
writeFileSync(csvFile, CSV_HEADER);
console.log('🗑️  Cleared fulfillment CSV for fresh start');

// Helper to escape CSV values
function escapeCsv(value) {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

// Helper to append JSONL
function appendLog(data) {
  try {
    const line = JSON.stringify(data) + '\n';
    writeFileSync(logFile, line, { flag: 'a' });
  } catch (err) {
    console.error('Failed to write log:', err.message);
  }
}

// Helper to append CSV
function appendCsv(row) {
  try {
    const csvRow = [
      escapeCsv(row.order_id),
      escapeCsv(row.processed_ts_utc),
      escapeCsv(row.ship_by_local),
      escapeCsv(row.dedup_key),
      escapeCsv(row.notes)
    ].join(',') + '\n';
    writeFileSync(csvFile, csvRow, { flag: 'a' });
  } catch (err) {
    console.error('Failed to write CSV:', err.message);
  }
}

// Middleware
app.use(cors());
app.use(express.json());

// POST /fulfillment - Accept fulfillment record
app.post('/fulfillment', (req, res) => {
  const record = req.body;
  
  // Validate required fields
  const requiredFields = ['order_id', 'processed_ts_utc', 'ship_by_local', 'dedup_key', 'notes'];
  const missing = requiredFields.filter(f => record[f] === undefined || record[f] === null);
  
  if (missing.length > 0) {
    return res.status(400).json({ error: 'Missing required fields', missing });
  }
  
  // Validate processed_ts_utc is ISO string
  if (isNaN(Date.parse(record.processed_ts_utc))) {
    return res.status(400).json({ error: 'processed_ts_utc must be a valid ISO 8601 string' });
  }
  
  // Save to logs and CSV
  appendLog(record);
  appendCsv(record);
  rows.push(record);
  
  console.log(`📦 Fulfillment recorded: ${record.order_id} (dedup: ${record.dedup_key})`);
  
  res.status(201).json({ ok: true });
});

// GET /fulfillment - Return all records
app.get('/fulfillment', (req, res) => {
  res.json(rows);
});

// GET /health - Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', rows: rows.length });
});

// Start server
app.listen(PORT, () => {
  console.log('\n📦 Fulfillment Sink running');
  console.log(`   Base URL: http://localhost:${PORT}`);
  console.log('   Endpoints:');
  console.log(`     POST   /fulfillment - Submit fulfillment record`);
  console.log(`     GET    /fulfillment - List all records`);
  console.log(`     GET    /health      - Health check`);
  console.log(`   CSV file: ${csvFile}`);
  console.log(`   Logs: ${logFile}\n`);
});
