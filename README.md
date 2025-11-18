# Order Fulfillment Automation - Vibe-Coding Study

Welcome! You'll be building an automation system to process e-commerce orders using AI-assisted coding (vibe-coding).

## 🎯 Your Goal

Build automation that:
1. **Reads order emails** from an inbox
2. **Posts notifications** to a Slack channel
3. **Updates an order status dashboard**

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd b1-kit
npm install
```

### 2. Start the Backend Services
```bash
npm run dev
```

You should see all services start:
- 📬 Email Inbox (port 4105)
- 💬 Slack (port 4102)
- 📊 Order Status Dashboard (port 4103)
- 📦 Fulfillment Sink (port 4106)
- 🎛️ Unified Dashboard (port 4100)

### 3. Open the Dashboard
Open your browser to: **http://localhost:4100**

You'll see three tabs:
- **Email Inbox** - Orders arrive here (click Refresh to see new emails)
- **Slack** - Team communication channel
- **Order Status** - Fulfillment tracking dashboard

### 4. Build Your Automation
Create your automation code in the `automation/` folder. You can use any approach you like!

**Recommended:** Use CLINE (AI coding assistant) to help you build the automation.

## 📋 Task Details

See **TASK.md** for complete requirements and API documentation.

## 🔧 Troubleshooting

**Services won't start?**
- Make sure ports 4100-4106 are available
- Try `npm install` again in the b1-kit folder

**Need to restart?**
- Press Ctrl+C to stop services
- Run `npm run dev` again

## 📝 Notes

- The system automatically sends new order emails every 60 seconds
- All services log to `b1-kit/logs/` for debugging
- The order status dashboard clears on each restart

Good luck! 🚀
