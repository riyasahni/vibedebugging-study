# Order Fulfillment Automation Task

## Your Goal

Build an automation script using CLINE that processes order emails and updates the team.

## The Scenario

You work for Acme Corp's fulfillment team. Orders arrive via email, and you need to:
1. Monitor the email inbox for new orders
2. Notify the team on Slack when processing orders
3. Update the fulfillment tracker spreadsheet

## What You'll See

When you start the system, open **one browser tab**:

**🎛️ Dashboard** (http://localhost:4100)

The dashboard has 3 tabs you can switch between:

1. **📬 Email Inbox** (Press 1)
   - Gmail-like interface
   - New order emails arrive automatically every 60 seconds
   - Already has 2-3 seed emails when you start

2. **💬 Slack - #delivery-team** (Press 2)
   - Team communication channel
   - Your automation posts order updates here
   - Auto-refreshes to show new messages

3. **📊 Order Status** (Press 3)
   - Order status dashboard
   - Shows all processed orders with product names
   - Auto-refreshes to show new orders

## What Your Automation Should Do

### 1. Read Emails
- Endpoint: `GET http://localhost:4105/emails`
- Returns array of emails with order data in the `meta` field
- Each email contains: order_id, customer_email, product_sku, qty, order_ts_utc, ship_method, address

### 2. Post to Slack
- Endpoint: `POST http://localhost:4102/notify`
- Required fields: `user`, `text`
- Optional: `meta` (order details)
- Example:
  ```json
  {
    "user": "automation-bot",
    "text": "Processing order A12345 - P-XL-RED (express)",
    "meta": { "order_id": "A12345" }
  }
  ```

### 3. Update Order Status Dashboard
- Endpoint: `POST http://localhost:4106/fulfillment`
- Required fields:
  - `order_id` - The order identifier
  - `processed_ts_utc` - Current timestamp (ISO 8601 format)
  - `ship_by_local` - Ship-by deadline (any format)
  - `dedup_key` - Unique key to prevent duplicates
  - `notes` - Processing notes
- Example:
  ```json
  {
    "order_id": "A12345",
    "processed_ts_utc": "2025-11-17T15:30:00Z",
    "ship_by_local": "2025-11-19 17:00 EST",
    "dedup_key": "a12345-20251117",
    "notes": "Express shipping for P-XL-RED"
  }
  ```

## Challenges You'll Encounter

⚠️ **The system has bugs!** (Just like real production systems)

1. **Duplicate Orders** (~5% chance)
   - Same order_id sent twice
   - Your automation should handle this gracefully
   - Hint: Use the `dedup_key` field wisely

2. **Schema Drift** (~5% chance)
   - Some emails missing the `ship_method` field
   - Your automation should handle missing data
   - Hint: Provide defaults or skip invalid orders

## Tips for Success

- **Poll regularly**: Check for new emails every few seconds
- **Track what you've processed**: Don't process the same email twice
- **Handle errors**: APIs might fail, data might be incomplete
- **Test your deduplication**: The system will send duplicates!
- **Watch all 3 tabs**: See your automation in action

## Getting Started with CLINE

Ask CLINE to help you:
1. "Read the email inbox API and show me what order data looks like"
2. "Create a script that polls for new emails every 5 seconds"
3. "For each new email, post to Slack and update the fulfillment tracker"
4. "Add deduplication logic to prevent processing the same order twice"
5. "Handle missing ship_method field gracefully"

## How to Run

```bash
# Terminal 1: Start all services
cd b1-kit
npm run dev

# Terminal 2: Run your automation
cd demo
node automation.js
```

Then open http://localhost:4100 and watch your automation work! 🚀

**Tip:** Use keyboard shortcuts (1, 2, 3) to quickly switch between tabs.

## Success Criteria

✅ Emails are processed automatically  
✅ Slack shows order notifications with product names  
✅ Order status dashboard shows all orders  
✅ No duplicate rows in the dashboard  
✅ Handles missing ship_method gracefully  

Good luck! This is a realistic simulation of production automation challenges.
