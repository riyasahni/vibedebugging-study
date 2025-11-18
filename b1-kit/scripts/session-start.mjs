#!/usr/bin/env node
import { mkdirSync, existsSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Get participant ID from command line
const participantId = process.argv[2];

if (!participantId) {
  console.error('❌ Error: Participant ID required');
  console.error('Usage: npm run session:start <participant_id>');
  console.error('Example: npm run session:start P001');
  process.exit(1);
}

const participantDir = join(__dirname, '../participant_data', `participant_${participantId}`);

// Check if participant folder already exists
if (existsSync(participantDir)) {
  console.error(`❌ Error: Participant folder already exists: ${participantDir}`);
  console.error('   Use a different participant ID or delete the existing folder');
  process.exit(1);
}

console.log(`🚀 Starting session for participant: ${participantId}\n`);

// Create participant directory structure
console.log('📁 Creating participant folder...');
mkdirSync(join(participantDir, 'logs'), { recursive: true });
mkdirSync(join(participantDir, 'participant_code'), { recursive: true });

// Create session info
const sessionInfo = {
  participant_id: participantId,
  start_time: new Date().toISOString(),
  timezone: process.env.TZ || 'UTC',
  status: 'active'
};

writeFileSync(
  join(participantDir, 'session_info.json'),
  JSON.stringify(sessionInfo, null, 2)
);

// Reset services (clear logs and data)
console.log('🧹 Resetting services...');
try {
  // Clear logs
  execSync('rm -rf logs/*.jsonl', { cwd: join(__dirname, '..'), stdio: 'ignore' });
  execSync('mkdir -p logs', { cwd: join(__dirname, '..'), stdio: 'ignore' });
  
  // Clear fulfillment data
  execSync('rm -f services/fulfillment-sink/data/fulfillment.csv', { 
    cwd: join(__dirname, '..'), 
    stdio: 'ignore' 
  });
  
  console.log('✅ Services reset');
} catch (err) {
  console.error('⚠️  Warning: Could not fully reset services');
}

// Save current participant ID for session:end
writeFileSync(
  join(__dirname, '../.current_participant'),
  participantId
);

console.log('\n' + '='.repeat(50));
console.log(`✅ Session ready for participant: ${participantId}`);
console.log('='.repeat(50));
console.log('\nParticipant folder:', participantDir);
console.log('\nNext steps:');
console.log('  1. Ensure services are running: npm run services');
console.log('  2. Open Slack UI: http://localhost:4102');
console.log('  3. Give participant the task card');
console.log('  4. Start screen recording');
console.log('  5. Begin session!');
console.log('\nDuring session:');
console.log('  - Seed orders: npm run seed:order:standard');
console.log('  - Toggle schema: npm run seed:schema-drift');
console.log('  - Trigger duplicate: npm run seed:duplicate');
console.log('\nAfter session:');
console.log('  - End session: npm run session:end');
