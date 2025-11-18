# Auto Email Sender Service

Background service that automatically sends order emails to the email inbox.

## Features

- **Automatic seeding** - Sends 2-3 emails on startup
- **Periodic sending** - Sends new order email every 60 seconds
- **Realistic orders** - Uses variety of customer data and products
- **Bug injection** - Occasionally introduces duplicates and schema drift (10% chance)
- **No researcher intervention** - Fully automated for realistic study experience

## Bug Types

The service randomly introduces bugs to simulate real-world data quality issues:

1. **Duplicate Orders** (5% chance)
   - Same order_id sent twice
   - Tests participant's deduplication logic

2. **Schema Drift** (5% chance)
   - Missing `ship_method` field
   - Tests participant's error handling

## Environment Variables

- `EMAIL_INBOX_URL` - Email inbox service URL (default: http://localhost:4105)
- `SEND_INTERVAL` - Milliseconds between emails (default: 60000 = 60s)
- `SEED_COUNT` - Number of seed emails on startup (default: 3)

## Usage

```bash
# Install dependencies
npm install

# Start service (default settings)
npm start

# Custom settings
EMAIL_INBOX_URL=http://localhost:4105 SEND_INTERVAL=30000 SEED_COUNT=5 npm start
```

## Order Templates

The service uses 5 realistic order templates with variety in:
- Customer emails
- Product SKUs (sizes and colors)
- Quantities (1-4)
- Shipping methods (standard, express, overnight)
- Addresses (different US cities)

## Integration

This service works with:
- **Email Inbox** (port 4105) - Receives the emails
- **Session management** - Starts/stops with study sessions
- **Participant automation** - Provides realistic data stream to process

## Startup Sequence

1. Wait for email inbox to be ready (up to 30 seconds)
2. Send seed emails (with small delays between)
3. Start periodic sending every 60 seconds
4. Continue until stopped with Ctrl+C

## Logs

Console output shows:
- Each email sent with order ID
- Bug injections when they occur
- Total emails sent on shutdown
