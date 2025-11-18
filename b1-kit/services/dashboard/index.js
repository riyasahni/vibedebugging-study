import express from 'express';
import cors from 'cors';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4100;

// Middleware
app.use(cors());
app.use(express.static(join(__dirname, 'public')));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'dashboard' });
});

// Start server
app.listen(PORT, () => {
  console.log('\n🎛️  Dashboard running');
  console.log(`   URL: http://localhost:${PORT}`);
  console.log('   Unified interface for:');
  console.log('     📬 Email Inbox (4105)');
  console.log('     💬 Slack (4102)');
  console.log('     📊 Excel Tracker (4103)\n');
});
