import fetch from 'node-fetch';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const EMAIL_INBOX_URL = process.env.EMAIL_INBOX_URL || 'http://localhost:4105';
const SEND_INTERVAL = parseInt(process.env.SEND_INTERVAL || '60000'); // 60 seconds
const SEED_COUNT = parseInt(process.env.SEED_COUNT || '3');

// Order templates with realistic e-commerce products
const ORDER_TEMPLATES = [
  {
    customer_email: 'sarah.johnson@example.com',
    customer_name: 'Sarah Johnson',
    product_name: 'Red Sweater (M)',
    product_sku: 'SWEATER-RED-M',
    qty: 1,
    ship_method: 'express',
    street: '456 Oak Avenue',
    city: 'Boston',
    state: 'MA',
    postal: '02101'
  },
  {
    customer_email: 'mike.chen@example.com',
    customer_name: 'Mike Chen',
    product_name: 'iPhone Charger',
    product_sku: 'IPHONE-CHARGER',
    qty: 2,
    ship_method: 'standard',
    street: '789 Pine Street',
    city: 'Seattle',
    state: 'WA',
    postal: '98101'
  },
  {
    customer_email: 'emma.davis@example.com',
    customer_name: 'Emma Davis',
    product_name: 'Bluetooth Headphones',
    product_sku: 'HEADPHONES-BT',
    qty: 1,
    ship_method: 'overnight',
    street: '321 Maple Drive',
    city: 'Austin',
    state: 'TX',
    postal: '78701'
  },
  {
    customer_email: 'james.wilson@example.com',
    customer_name: 'James Wilson',
    product_name: 'Running Shoes (10)',
    product_sku: 'SHOES-RUN-10',
    qty: 1,
    ship_method: 'standard',
    street: '654 Elm Court',
    city: 'Denver',
    state: 'CO',
    postal: '80201'
  },
  {
    customer_email: 'lisa.martinez@example.com',
    customer_name: 'Lisa Martinez',
    product_name: 'Water Bottle (32oz)',
    product_sku: 'BOTTLE-32',
    qty: 3,
    ship_method: 'express',
    street: '987 Cedar Lane',
    city: 'Portland',
    state: 'OR',
    postal: '97201'
  },
  {
    customer_email: 'david.kim@example.com',
    customer_name: 'David Kim',
    product_name: 'Yoga Mat',
    product_sku: 'YOGA-MAT',
    qty: 1,
    ship_method: 'standard',
    street: '234 Birch Street',
    city: 'San Francisco',
    state: 'CA',
    postal: '94102'
  },
  {
    customer_email: 'rachel.brown@example.com',
    customer_name: 'Rachel Brown',
    product_name: 'Coffee Maker',
    product_sku: 'COFFEE-MAKER',
    qty: 1,
    ship_method: 'express',
    street: '567 Willow Lane',
    city: 'Chicago',
    state: 'IL',
    postal: '60601'
  },
  {
    customer_email: 'tom.anderson@example.com',
    customer_name: 'Tom Anderson',
    product_name: 'Desk Lamp',
    product_sku: 'DESK-LAMP',
    qty: 2,
    ship_method: 'standard',
    street: '890 Spruce Avenue',
    city: 'Miami',
    state: 'FL',
    postal: '33101'
  }
];

let orderCounter = 1001;
let emailsSent = 0;

// Generate order ID
function generateOrderId() {
  return `#${orderCounter++}`;
}

// Generate order timestamp
function generateTimestamp() {
  return new Date().toISOString();
}

// Create order from template
function createOrder(template, options = {}) {
  const orderId = generateOrderId();
  const timestamp = generateTimestamp();
  
  const order = {
    order_id: orderId,
    customer_email: template.customer_email,
    customer_name: template.customer_name,
    product_name: template.product_name,
    product_sku: template.product_sku,
    qty: template.qty,
    order_ts_utc: timestamp,
    ship_method: template.ship_method,
    street: template.street,
    city: template.city,
    state: template.state,
    postal: template.postal,
    ...options
  };
  
  return order;
}

// Format order as email body
function formatOrderEmail(order) {
  return `🛍️ Order Confirmation

Order #: ${order.order_id}
Customer: ${order.customer_name} (${order.customer_email})
Product: ${order.product_name}
Quantity: ${order.qty}
Order Date: ${new Date(order.order_ts_utc).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
Shipping: ${order.ship_method.charAt(0).toUpperCase() + order.ship_method.slice(1)}

📦 Shipping Address:
${order.street}
${order.city}, ${order.state} ${order.postal}

Please process this order and update the order status dashboard.`;
}

// Send email to inbox
async function sendEmail(order, options = {}) {
  try {
    const email = {
      from: 'orders@acme-corp.com',
      subject: `🛍️ Order Confirmation - ${order.product_name}`,
      body: formatOrderEmail(order),
      meta: {
        order_id: order.order_id,
        customer_email: order.customer_email,
        customer_name: order.customer_name,
        product_name: order.product_name,
        product_sku: order.product_sku,
        qty: order.qty,
        order_ts_utc: order.order_ts_utc,
        ship_method: order.ship_method,
        ...options.meta
      }
    };
    
    const response = await fetch(`${EMAIL_INBOX_URL}/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(email)
    });
    
    if (!response.ok) {
      throw new Error(`Failed to send email: ${response.statusText}`);
    }
    
    emailsSent++;
    console.log(`📧 Sent email #${emailsSent}: Order ${order.order_id}`);
    
    return await response.json();
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    throw error;
  }
}

// Send seed emails on startup
async function sendSeedEmails() {
  console.log(`\n🌱 Sending ${SEED_COUNT} seed emails...`);
  
  for (let i = 0; i < SEED_COUNT; i++) {
    const template = ORDER_TEMPLATES[i % ORDER_TEMPLATES.length];
    const order = createOrder(template);
    await sendEmail(order, { meta: { seed: true } });
    
    // Small delay between seed emails
    if (i < SEED_COUNT - 1) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
  
  console.log(`✅ Seed emails sent\n`);
}

// Send periodic emails
function startPeriodicSending() {
  console.log(`⏰ Starting periodic email sending (every ${SEND_INTERVAL / 1000}s)\n`);
  
  setInterval(async () => {
    try {
      // Pick random template
      const template = ORDER_TEMPLATES[Math.floor(Math.random() * ORDER_TEMPLATES.length)];
      
      // Occasionally introduce bugs (10% chance)
      const shouldIntroduceBug = Math.random() < 0.1;
      let order = createOrder(template);
      let bugMeta = {};
      
      if (shouldIntroduceBug) {
        const bugType = Math.random();
        
        if (bugType < 0.5) {
          // Duplicate order (same order_id sent twice)
          console.log(`🐛 Introducing duplicate order bug`);
          bugMeta.bug_type = 'duplicate';
          // Send same order twice
          await sendEmail(order, { meta: bugMeta });
          await new Promise(resolve => setTimeout(resolve, 100));
        } else {
          // Schema drift (missing field)
          console.log(`🐛 Introducing schema drift bug`);
          delete order.ship_method;
          bugMeta.bug_type = 'schema_drift';
          bugMeta.missing_field = 'ship_method';
        }
      }
      
      await sendEmail(order, { meta: bugMeta });
    } catch (error) {
      console.error('Error in periodic sending:', error.message);
    }
  }, SEND_INTERVAL);
}

// Main
async function main() {
  console.log('\n📬 Auto Email Sender starting...');
  console.log(`   Target: ${EMAIL_INBOX_URL}`);
  console.log(`   Interval: ${SEND_INTERVAL / 1000}s`);
  console.log(`   Seed count: ${SEED_COUNT}`);
  
  // Wait for email inbox to be ready
  console.log('\n⏳ Waiting for email inbox to be ready...');
  let retries = 0;
  while (retries < 30) {
    try {
      const response = await fetch(`${EMAIL_INBOX_URL}/health`);
      if (response.ok) {
        console.log('✅ Email inbox is ready\n');
        break;
      }
    } catch (error) {
      // Inbox not ready yet
    }
    retries++;
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  if (retries >= 30) {
    console.error('❌ Email inbox not available after 30 seconds');
    process.exit(1);
  }
  
  // Send seed emails
  await sendSeedEmails();
  
  // Start periodic sending
  startPeriodicSending();
  
  console.log('✅ Auto Email Sender running\n');
}

// Handle shutdown
process.on('SIGINT', () => {
  console.log('\n\n👋 Shutting down Auto Email Sender...');
  console.log(`   Total emails sent: ${emailsSent}`);
  process.exit(0);
});

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
