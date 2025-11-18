#!/usr/bin/env node
import { spawn } from 'child_process';
import { setTimeout } from 'timers/promises';

const SERVICES = [
  { name: 'Sheet Simulator', url: 'http://localhost:4101/health' },
  { name: 'Slack Mock', url: 'http://localhost:4102/health' },
  { name: 'Fulfillment Sink', url: 'http://localhost:4106/health' },
  { name: 'MailHog Web UI', url: 'http://localhost:8025/' }
];

let testsPassed = 0;
let testsFailed = 0;

function pass(msg) {
  console.log(`✅ ${msg}`);
  testsPassed++;
}

function fail(msg) {
  console.log(`❌ ${msg}`);
  testsFailed++;
}

console.log('🧪 B1 Kit Acceptance Tests\n');

// Test 1: Health checks
console.log('Test 1: Service health checks');
for (const service of SERVICES) {
  try {
    const response = await fetch(service.url);
    if (response.ok) {
      pass(`${service.name} is healthy`);
    } else {
      fail(`${service.name} returned HTTP ${response.status}`);
    }
  } catch (err) {
    fail(`${service.name} is not reachable: ${err.message}`);
  }
}

// Test 2: Submit an order
console.log('\nTest 2: Submit order via seed script');
const orderData = {
  order_id: 'TEST-001',
  customer_email: 'test@example.com',
  product_sku: 'TEST-SKU',
  qty: 1,
  order_ts_utc: new Date().toISOString(),
  ship_method: 'standard',
  street: '123 Test St',
  city: 'Testville',
  state: 'TS',
  postal: '12345'
};

try {
  const response = await fetch('http://localhost:4101/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData)
  });
  
  if (response.ok) {
    pass('Order submitted successfully');
  } else {
    fail('Order submission failed');
  }
} catch (err) {
  fail(`Order submission error: ${err.message}`);
}

// Test 3: Check order appears in /orders/latest
console.log('\nTest 3: Verify order in /orders/latest');
try {
  const response = await fetch('http://localhost:4101/orders/latest');
  const order = await response.json();
  
  if (order.order_id === 'TEST-001') {
    pass('Order retrieved from /orders/latest');
  } else {
    fail('Order not found in /orders/latest');
  }
} catch (err) {
  fail(`Failed to retrieve order: ${err.message}`);
}

// Test 4: Poll for event
console.log('\nTest 4: Poll for order event');
try {
  const response = await fetch('http://localhost:4101/events/poll');
  
  if (response.status === 200) {
    const event = await response.json();
    if (event.event === 'order_created' && event.data.order_id === 'TEST-001') {
      pass('Order event polled successfully');
    } else {
      fail('Unexpected event data');
    }
  } else {
    fail('Event polling failed');
  }
} catch (err) {
  fail(`Event polling error: ${err.message}`);
}

// Test 5: Send Slack notification
console.log('\nTest 5: Send Slack notification');
try {
  const response = await fetch('http://localhost:4102/notify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      user: 'test-bot',
      text: 'Test notification',
      meta: { test: true }
    })
  });
  
  if (response.ok) {
    pass('Slack notification sent');
  } else {
    fail('Slack notification failed');
  }
} catch (err) {
  fail(`Slack notification error: ${err.message}`);
}

// Test 6: Verify message appears in Slack
console.log('\nTest 6: Verify Slack message');
await setTimeout(500); // Brief delay
try {
  const response = await fetch('http://localhost:4102/messages');
  const messages = await response.json();
  
  if (messages.length > 0 && messages[0].user === 'test-bot') {
    pass('Slack message retrieved');
  } else {
    fail('Slack message not found');
  }
} catch (err) {
  fail(`Slack message retrieval error: ${err.message}`);
}

// Test 7: Submit fulfillment record
console.log('\nTest 7: Submit fulfillment record');
try {
  const response = await fetch('http://localhost:4106/fulfillment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      order_id: 'TEST-001',
      processed_ts_utc: new Date().toISOString(),
      ship_by_local: '2025-11-18 17:00 EST',
      dedup_key: 'TEST-001-' + Date.now(),
      notes: 'Test fulfillment'
    })
  });
  
  if (response.ok) {
    pass('Fulfillment record submitted');
  } else {
    fail('Fulfillment submission failed');
  }
} catch (err) {
  fail(`Fulfillment submission error: ${err.message}`);
}

// Test 8: Toggle schema drift
console.log('\nTest 8: Toggle schema drift');
try {
  const response = await fetch('http://localhost:4101/admin/toggle-schema', {
    method: 'POST'
  });
  
  const result = await response.json();
  if (response.ok && result.schema === 'email') {
    pass('Schema toggled to "email"');
  } else {
    fail('Schema toggle failed');
  }
} catch (err) {
  fail(`Schema toggle error: ${err.message}`);
}

// Test 9: Submit order with new schema
console.log('\nTest 9: Submit order with new schema');
const newSchemaOrder = {
  order_id: 'TEST-002',
  email: 'test2@example.com', // Changed field name
  product_sku: 'TEST-SKU-2',
  qty: 2,
  order_ts_utc: new Date().toISOString(),
  ship_method: 'expedited',
  street: '456 Test Ave',
  city: 'Testburg',
  state: 'TS',
  postal: '54321'
};

try {
  const response = await fetch('http://localhost:4101/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newSchemaOrder)
  });
  
  if (response.ok) {
    pass('Order with new schema submitted');
  } else {
    fail('New schema order submission failed');
  }
} catch (err) {
  fail(`New schema order error: ${err.message}`);
}

// Test 10: Trigger duplicate
console.log('\nTest 10: Trigger duplicate event');
try {
  const response = await fetch('http://localhost:4101/admin/duplicate-last', {
    method: 'POST'
  });
  
  if (response.ok) {
    pass('Duplicate event triggered');
  } else {
    fail('Duplicate trigger failed');
  }
} catch (err) {
  fail(`Duplicate trigger error: ${err.message}`);
}

// Summary
console.log('\n' + '='.repeat(50));
console.log(`Tests passed: ${testsPassed}`);
console.log(`Tests failed: ${testsFailed}`);

if (testsFailed === 0) {
  console.log('\n✅ ALL TESTS PASSED');
  process.exit(0);
} else {
  console.log('\n❌ SOME TESTS FAILED');
  process.exit(1);
}
