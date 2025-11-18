# Order Fulfillment Automation Task

## Overview

You work for Acme Corp's fulfillment team. Orders arrive via email, and you need to build automation that processes them and keeps the team informed.

## Your Mission

Build an automation script that:
1. **Monitors the email inbox** for new order emails
2. **Notifies the team** on Slack when processing orders
3. **Updates the order status dashboard** with fulfillment records

## The System

When you start the services (`npm run dev`), you'll have access to:

### 📬 Email Inbox (http://localhost:4105)
- Gmail-like interface
- New order emails arrive automatically every 60 seconds
- Already has 2-3 seed emails when you start
- Click "Refresh" to see new emails

### 💬 Slack - #delivery-team (http://localhost:4102)
- Team communication channel
- Your automation should post order updates here
- Auto-refreshes to show new messages

### 📊 Order Status Dashboard (http://localhost:4103)
- Shows all processed orders
- Click "Refresh" to see updates
- Displays: Order #, Product, Status, Ship By, Processed At

## API Documentation

### 1. Email Inbox API

**Get all emails:**
```
GET http://localhost:4105/emails
```

Returns array of emails:
```json
[
  {
    "id": 1,
    "from": "orders@acme-corp.com",
    "subject": "🛍️ Order Confirmation - Red Sweater (M)",
    "body": "Order details...",
    "timestamp": "2025-11-18T15:30:00Z",
    "read": false,
    "meta": {
      "order_id": "#1001",
      "customer_email": "sarah.johnson@example.com",
      "customer_name": "Sarah Johnson",
      "product_name": "Red Sweater (M)",
      "product_sku": "SWEATER-RED-M",
      "qty": 1,
      "order_ts_utc": "2025-11-18T15:30:00Z",
      "ship_method": "express",
      "street": "456 Oak Avenue",
      "city": "Boston",
      "state": "MA",
      "postal": "02101"
    }
  }
]
```

### 2. Slack API

**Post a notification:**
```
POST http://localhost:4102/notify
Content-Type: application/json

{
  "user": "automation-bot",
  "text": "📦 New order from Sarah - Red Sweater (M) (express shipping)",
  "meta": {
    "order_id": "#1001",
    "customer": "Sarah Johnson",
    "product": "Red Sweater (M)"
  }
}
```

### 3. Order Status Dashboard API

**Submit a fulfillment record:**
```
POST http://localhost:4106/fulfillment
Content-Type: application/json

{
  "order_id": "#1001",
  "processed_ts_utc": "2025-11-18T15:35:00Z",
  "ship_by_local": "2025-11-20 17:00 EST",
  "dedup_key": "#1001-1700325300000",
  "notes": "express shipping - Red Sweater (M)"
}
```

**Required fields:**
- `order_id` - The order identifier (e.g., "#1001")
- `processed_ts_utc` - Current timestamp in ISO 8601 format
- `ship_by_local` - Ship-by deadline (any readable format)
- `dedup_key` - Unique key to prevent duplicates (e.g., "order_id-timestamp")
- `notes` - Processing notes (e.g., "express shipping - Product Name")

## Success Criteria

Your automation should:
- ✅ Process emails automatically
- ✅ Post Slack notifications for each order
- ✅ Update the order status dashboard
- ✅ Handle new orders as they arrive
- ✅ Run continuously without manual intervention

## Tips

- **Poll regularly**: Check for new emails every few seconds
- **Track what you've processed**: Don't process the same email twice
- **Use the metadata**: Email `meta` field contains all order details
- **Test incrementally**: Get one part working before moving to the next
- **Use CLINE**: Ask your AI assistant for help!

## Getting Started

1. Create a new file in the `automation/` folder (e.g., `automation.js`)
2. Install any dependencies you need (`npm install <package>`)
3. Start building with CLINE's help!

Example structure:
```javascript
// automation/automation.js

// Poll for emails
// For each new email:
//   1. Extract order data
//   2. Post to Slack
//   3. Write to fulfillment dashboard
```

Good luck! 🚀
