import express from 'express';
import cors from 'cors';
import { readFileSync, existsSync, watchFile } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4103;

// Path to fulfillment CSV
const csvFile = join(__dirname, '../fulfillment-sink/data/fulfillment.csv');

// Parse CSV to JSON
function parseCsv(csvContent) {
  const lines = csvContent.trim().split('\n');
  if (lines.length === 0) return [];
  
  const headers = lines[0].split(',').map(h => h.trim());
  const rows = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    rows.push(row);
  }
  
  return rows;
}

// Read CSV file
function readCsvData() {
  try {
    if (!existsSync(csvFile)) {
      return [];
    }
    const content = readFileSync(csvFile, 'utf-8');
    return parseCsv(content);
  } catch (error) {
    console.error('Error reading CSV:', error.message);
    return [];
  }
}

// Middleware
app.use(cors());
app.use(express.static(join(__dirname, 'public')));

// GET /data - Return CSV data as JSON
app.get('/data', (req, res) => {
  const data = readCsvData();
  res.json(data);
});

// GET /health - Health check
app.get('/health', (req, res) => {
  const data = readCsvData();
  res.json({ 
    status: 'ok', 
    rows: data.length,
    csvFile: csvFile,
    exists: existsSync(csvFile)
  });
});

// Start server
app.listen(PORT, () => {
  console.log('\n📊 Excel Viewer running');
  console.log(`   Base URL: http://localhost:${PORT}`);
  console.log('   Endpoints:');
  console.log(`     GET    /data    - Get CSV data as JSON`);
  console.log(`     GET    /health  - Health check`);
  console.log(`     GET    /        - Web UI`);
  console.log(`   CSV file: ${csvFile}\n`);
});
