#!/bin/bash
set -e

echo "🧹 Resetting B1 kit for next session..."
echo ""

# Stop services
echo "⏹️  Stopping services..."
npm run stop 2>/dev/null || true
pkill -f "node services/" 2>/dev/null || true

# Clear logs
echo "🗑️  Clearing logs..."
rm -rf logs/*.jsonl
mkdir -p logs

# Clear fulfillment data
echo "📦 Clearing fulfillment data..."
rm -f services/fulfillment-sink/data/fulfillment.csv

# Reset Docker
echo "🐳 Resetting MailHog..."
docker compose down -v 2>/dev/null || true

echo ""
echo "✅ Reset complete!"
echo ""
echo "Next steps:"
echo "  1. Run: npm run dev"
echo "  2. Run: npm run check"
echo "  3. Start your session"
