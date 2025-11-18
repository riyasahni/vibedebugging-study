# Build Your Automation Here

This is your workspace! Create your automation code in this folder.

## Getting Started

1. Create a new file (e.g., `automation.js` or `index.js`)
2. Install any dependencies you need:
   ```bash
   npm install node-fetch  # or any other packages
   ```
3. Use CLINE to help you build!

## What to Build

Your automation should:
- Poll the email inbox for new orders
- Post notifications to Slack
- Update the order status dashboard

See `../TASK.md` for full requirements and API documentation.

## Example Structure

```javascript
// automation.js

const POLL_INTERVAL = 5000; // Poll every 5 seconds
const EMAIL_URL = 'http://localhost:4105/emails';
const SLACK_URL = 'http://localhost:4102/notify';
const FULFILLMENT_URL = 'http://localhost:4106/fulfillment';

// Your code here!
```

## Running Your Automation

```bash
node automation.js
```

Good luck! 🚀
