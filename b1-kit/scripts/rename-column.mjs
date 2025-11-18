#!/usr/bin/env node

// Toggle schema drift in sheet-sim
const url = 'http://localhost:4101/admin/toggle-schema';

console.log('🔄 Toggling schema drift...');

try {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  
  const result = await response.json();
  
  if (response.ok) {
    console.log('✅ Schema toggled successfully');
    console.log(`   New schema: ${result.schema}`);
    console.log(`   Future orders will require "${result.schema}" field instead`);
  } else {
    console.error('❌ Failed to toggle schema');
    console.error(JSON.stringify(result, null, 2));
    process.exit(1);
  }
} catch (err) {
  console.error('❌ Error:', err.message);
  console.error('Make sure sheet-sim is running on port 4101');
  process.exit(1);
}
