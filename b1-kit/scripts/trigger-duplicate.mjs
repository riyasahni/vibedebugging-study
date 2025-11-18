#!/usr/bin/env node

// Trigger duplicate order event
const url = 'http://localhost:4101/admin/duplicate-last';

console.log('🔁 Triggering duplicate order event...');

try {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  
  const result = await response.json();
  
  if (response.ok) {
    console.log('✅ Duplicate event triggered successfully');
    console.log('   The last order has been added to the event queue again');
    console.log('   Participants should detect and handle this duplicate');
  } else {
    console.error('❌ Failed to trigger duplicate');
    console.error(JSON.stringify(result, null, 2));
    if (response.status === 400) {
      console.error('   (No order exists yet - submit an order first)');
    }
    process.exit(1);
  }
} catch (err) {
  console.error('❌ Error:', err.message);
  console.error('Make sure sheet-sim is running on port 4101');
  process.exit(1);
}
