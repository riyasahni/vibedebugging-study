#!/usr/bin/env node
import { existsSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const SERVICES = [
  { name: 'Sheet Simulator', url: 'http://localhost:4101/health' },
  { name: 'Slack Mock', url: 'http://localhost:4102/health' },
  { name: 'Fulfillment Sink', url: 'http://localhost:4106/health' },
  { name: 'MailHog Web UI', url: 'http://localhost:8025/' }
];

let allPassed = true;

console.log('🔍 Pre-Session Health Check\n');

// Check service health
console.log('📡 Checking services...');
for (const service of SERVICES) {
  try {
    const response = await fetch(service.url);
    if (response.ok) {
      console.log(`  ✅ ${service.name}`);
    } else {
      console.log(`  ❌ ${service.name} - HTTP ${response.status}`);
      allPassed = false;
    }
  } catch (err) {
    console.log(`  ❌ ${service.name} - ${err.message}`);
    allPassed = false;
  }
}

// Check logs directory is empty
console.log('\n📂 Checking logs directory...');
const logsDir = join(__dirname, '../logs');
if (!existsSync(logsDir)) {
  console.log('  ✅ Logs directory does not exist (will be created on first use)');
} else {
  const files = readdirSync(logsDir).filter(f => f.endsWith('.jsonl'));
  if (files.length === 0) {
    console.log('  ✅ Logs directory is empty');
  } else {
    console.log(`  ⚠️  Logs directory contains ${files.length} file(s): ${files.join(', ')}`);
    console.log('     Run "npm run reset" to clear logs');
    allPassed = false;
  }
}

// Check fulfillment CSV
console.log('\n📦 Checking fulfillment data...');
const csvFile = join(__dirname, '../services/fulfillment-sink/data/fulfillment.csv');
if (!existsSync(csvFile)) {
  console.log('  ✅ Fulfillment CSV does not exist (will be created on first use)');
} else {
  const { readFileSync } = await import('fs');
  const content = readFileSync(csvFile, 'utf-8');
  const lines = content.trim().split('\n');
  if (lines.length === 1) {
    console.log('  ✅ Fulfillment CSV contains only header');
  } else {
    console.log(`  ⚠️  Fulfillment CSV contains ${lines.length - 1} record(s)`);
    console.log('     Run "npm run reset" to clear data');
    allPassed = false;
  }
}

// Check Slack messages
console.log('\n💬 Checking Slack messages...');
try {
  const response = await fetch('http://localhost:4102/messages');
  const messages = await response.json();
  if (messages.length === 0) {
    console.log('  ✅ No messages in Slack mock');
  } else {
    console.log(`  ⚠️  Slack mock contains ${messages.length} message(s)`);
    console.log('     Run "npm run reset" to clear messages');
    allPassed = false;
  }
} catch (err) {
  console.log(`  ❌ Could not check Slack messages: ${err.message}`);
  allPassed = false;
}

// Final result
console.log('\n' + '='.repeat(50));
if (allPassed) {
  console.log('✅ ALL CHECKS PASSED - Ready for session');
  console.log('\nNext steps:');
  console.log('  1. Start screen recording');
  console.log('  2. Begin participant session');
  console.log('  3. After session: npm run archive');
  process.exit(0);
} else {
  console.log('❌ SOME CHECKS FAILED - Not ready for session');
  console.log('\nTo fix:');
  console.log('  1. Ensure all services are running: npm run dev');
  console.log('  2. Clear state if needed: npm run reset');
  console.log('  3. Run this check again: npm run check');
  process.exit(1);
}
