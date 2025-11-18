import express from 'express';
import cors from 'cors';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4102;

// State
let messages = [];

// Ensure logs directory exists
const logsDir = join(__dirname, '../../logs');
if (!existsSync(logsDir)) {
  mkdirSync(logsDir, { recursive: true });
}

const logFile = join(logsDir, 'slack.jsonl');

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
app.use(express.static(join(__dirname, 'public')));

// POST /notify - Accept notification
app.post('/notify', (req, res) => {
  const { user, text, meta } = req.body;
  
  if (!user || !text) {
    return res.status(400).json({ error: 'user and text are required' });
  }
  
  const message = {
    id: messages.length,
    user,
    text,
    preview: text.substring(0, 120),
    meta: meta || {},
    timestamp: new Date().toISOString()
  };
  
  messages.push(message);
  appendLog(message);
  
  console.log(`📬 Message from ${user}: ${message.preview}${text.length > 120 ? '...' : ''}`);
  
  res.status(201).json({ ok: true, id: message.id });
});

// GET /messages - Return all messages (newest first)
app.get('/messages', (req, res) => {
  res.json([...messages].reverse());
});

// GET /health - Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', count: messages.length });
});

// Start server
app.listen(PORT, () => {
  console.log('\n💬 Slack Mock running');
  console.log(`   Base URL: http://localhost:${PORT}`);
  console.log('   Endpoints:');
  console.log(`     POST   /notify    - Send notification`);
  console.log(`     GET    /messages  - List all messages`);
  console.log(`     GET    /health    - Health check`);
  console.log(`     GET    /          - Web UI`);
  console.log(`   Logs: ${logFile}\n`);
});
