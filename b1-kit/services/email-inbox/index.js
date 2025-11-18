import express from 'express';
import cors from 'cors';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4105;

// State - emails stored in memory
let emails = [];
let emailIdCounter = 1;

// Ensure logs directory exists
const logsDir = join(__dirname, '../../logs');
if (!existsSync(logsDir)) {
  mkdirSync(logsDir, { recursive: true });
}

const logFile = join(logsDir, 'emails.jsonl');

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

// POST /send - Send an email (used by auto-sender)
app.post('/send', (req, res) => {
  const { from, subject, body, meta } = req.body;
  
  if (!from || !subject || !body) {
    return res.status(400).json({ error: 'from, subject, and body are required' });
  }
  
  const email = {
    id: emailIdCounter++,
    from,
    subject,
    body,
    preview: body.substring(0, 100),
    meta: meta || {},
    timestamp: new Date().toISOString(),
    read: false
  };
  
  emails.push(email);
  appendLog(email);
  
  console.log(`📧 New email from ${from}: ${subject}`);
  
  res.status(201).json({ ok: true, id: email.id });
});

// GET /emails - Return all emails (newest first)
app.get('/emails', (req, res) => {
  res.json([...emails].reverse());
});

// GET /emails/:id - Get specific email
app.get('/emails/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const email = emails.find(e => e.id === id);
  
  if (!email) {
    return res.status(404).json({ error: 'Email not found' });
  }
  
  // Mark as read
  email.read = true;
  
  res.json(email);
});

// DELETE /emails/:id - Delete email
app.delete('/emails/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = emails.findIndex(e => e.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Email not found' });
  }
  
  emails.splice(index, 1);
  console.log(`🗑️  Deleted email ${id}`);
  
  res.json({ ok: true });
});

// GET /health - Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    count: emails.length,
    unread: emails.filter(e => !e.read).length
  });
});

// Start server
app.listen(PORT, () => {
  console.log('\n📬 Email Inbox running');
  console.log(`   Base URL: http://localhost:${PORT}`);
  console.log('   Endpoints:');
  console.log(`     POST   /send         - Send email`);
  console.log(`     GET    /emails       - List all emails`);
  console.log(`     GET    /emails/:id   - Get specific email`);
  console.log(`     DELETE /emails/:id   - Delete email`);
  console.log(`     GET    /health       - Health check`);
  console.log(`     GET    /            - Web UI`);
  console.log(`   Logs: ${logFile}\n`);
});
