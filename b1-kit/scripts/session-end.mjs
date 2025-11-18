#!/usr/bin/env node
import { readFileSync, existsSync, copyFileSync, readdirSync, writeFileSync, unlinkSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import * as readline from 'readline';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read current participant ID
const currentParticipantFile = join(__dirname, '../.current_participant');

if (!existsSync(currentParticipantFile)) {
  console.error('❌ Error: No active session found');
  console.error('   Start a session first: npm run session:start <participant_id>');
  process.exit(1);
}

const participantId = readFileSync(currentParticipantFile, 'utf-8').trim();
const participantDir = join(__dirname, '../participant_data', `participant_${participantId}`);

console.log(`📦 Ending session for participant: ${participantId}\n`);

// Archive logs
console.log('📋 Archiving logs...');
const logsDir = join(__dirname, '../logs');
if (existsSync(logsDir)) {
  const logFiles = readdirSync(logsDir).filter(f => f.endsWith('.jsonl'));
  
  if (logFiles.length > 0) {
    for (const file of logFiles) {
      copyFileSync(
        join(logsDir, file),
        join(participantDir, 'logs', file)
      );
    }
    console.log(`✅ Archived ${logFiles.length} log file(s)`);
  } else {
    console.log('⚠️  No log files found');
  }
}

// Archive fulfillment CSV
console.log('\n📦 Archiving fulfillment data...');
const csvFile = join(__dirname, '../services/fulfillment-sink/data/fulfillment.csv');
if (existsSync(csvFile)) {
  copyFileSync(csvFile, join(participantDir, 'fulfillment.csv'));
  console.log('✅ Archived fulfillment.csv');
} else {
  console.log('⚠️  No fulfillment data found');
}

// Update session info
const sessionInfoFile = join(participantDir, 'session_info.json');
if (existsSync(sessionInfoFile)) {
  const sessionInfo = JSON.parse(readFileSync(sessionInfoFile, 'utf-8'));
  sessionInfo.end_time = new Date().toISOString();
  sessionInfo.status = 'completed';
  writeFileSync(sessionInfoFile, JSON.stringify(sessionInfo, null, 2));
}

// Prompt for participant code
console.log('\n💾 Archive participant code?');
console.log('   If the participant created automation code, copy it now.');
console.log('   You can manually copy files to:');
console.log(`   ${join(participantDir, 'participant_code')}`);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('\nPress Enter to continue...', () => {
  rl.close();
  
  // Create session README
  const readmeContent = `# Participant ${participantId} Session

## Session Info
- Start: ${JSON.parse(readFileSync(sessionInfoFile, 'utf-8')).start_time}
- End: ${JSON.parse(readFileSync(sessionInfoFile, 'utf-8')).end_time}

## Contents
- \`logs/\` - HTTP request logs (JSONL format)
- \`fulfillment.csv\` - Fulfillment records
- \`participant_code/\` - Participant's automation code (if copied)
- \`session_info.json\` - Session metadata

## Analysis
Use these files to analyze:
- Order processing patterns
- Error handling approaches
- Notification strategies
- Deduplication logic
- Vibe-coding and vibe-debugging behaviors

## View Logs
\`\`\`bash
cat logs/orders.jsonl | jq .
cat logs/slack.jsonl | jq .
cat logs/fulfillment.jsonl | jq .
\`\`\`
`;

  writeFileSync(join(participantDir, 'README.md'), readmeContent);
  
  // Clean up
  unlinkSync(currentParticipantFile);
  
  console.log('\n' + '='.repeat(50));
  console.log(`✅ Session archived: ${participantDir}`);
  console.log('='.repeat(50));
  console.log('\nNext steps:');
  console.log('  1. Review archived data if needed');
  console.log('  2. Start next session: npm run session:start <next_participant_id>');
  console.log('\nServices are still running. To stop:');
  console.log('  - Press Ctrl+C in the services terminal');
  console.log('  - Or run: npm run stop');
});
