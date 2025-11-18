#!/bin/bash
set -e

# Generate timestamp
TIMESTAMP=$(date +"%Y-%m-%d-%H%M%S")
ARCHIVE_DIR="archives/session-${TIMESTAMP}"

echo "📦 Archiving session data..."
echo ""

# Create archive directory
mkdir -p "${ARCHIVE_DIR}"

# Archive logs
if [ -d "logs" ] && [ "$(ls -A logs/*.jsonl 2>/dev/null)" ]; then
  echo "📋 Copying logs..."
  mkdir -p "${ARCHIVE_DIR}/logs"
  cp logs/*.jsonl "${ARCHIVE_DIR}/logs/" 2>/dev/null || true
else
  echo "⚠️  No logs found to archive"
fi

# Archive fulfillment CSV
if [ -f "services/fulfillment-sink/data/fulfillment.csv" ]; then
  echo "📦 Copying fulfillment data..."
  mkdir -p "${ARCHIVE_DIR}/data"
  cp services/fulfillment-sink/data/fulfillment.csv "${ARCHIVE_DIR}/data/"
else
  echo "⚠️  No fulfillment data found"
fi

# Create session metadata
echo "📝 Creating session metadata..."
cat > "${ARCHIVE_DIR}/session-info.json" <<EOF
{
  "timestamp": "${TIMESTAMP}",
  "date": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "timezone": "${TZ:-UTC}",
  "archived_by": "$(whoami)",
  "hostname": "$(hostname)"
}
EOF

# Check for participant code (optional)
echo ""
echo "💾 Archive participant code?"
echo "   If the participant created automation code, you can copy it now."
echo "   Common locations: current directory, ~/Desktop, etc."
echo ""
read -p "Copy participant code? (y/n): " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
  echo "Enter path to participant code directory (or press Enter to skip):"
  read -r CODE_PATH
  if [ -n "$CODE_PATH" ] && [ -d "$CODE_PATH" ]; then
    echo "📁 Copying participant code..."
    mkdir -p "${ARCHIVE_DIR}/participant-code"
    cp -r "$CODE_PATH"/* "${ARCHIVE_DIR}/participant-code/" 2>/dev/null || true
    echo "✅ Code archived"
  else
    echo "⏭️  Skipped"
  fi
else
  echo "⏭️  Skipped participant code"
fi

# Create README for this session
cat > "${ARCHIVE_DIR}/README.txt" <<EOF
B1 Kit Session Archive
======================

Session: ${TIMESTAMP}
Archived: $(date)

Contents:
---------
- logs/              HTTP request logs (JSONL format)
- data/              Fulfillment CSV output
- session-info.json  Session metadata
- participant-code/  Participant's automation (if copied)

Analysis:
---------
Use these files to analyze participant behavior:
- Order processing patterns
- Error handling approaches
- Notification strategies
- Deduplication logic

To view JSONL logs:
  cat logs/orders.jsonl | jq .
  cat logs/slack.jsonl | jq .
  cat logs/fulfillment.jsonl | jq .
EOF

echo ""
echo "✅ Session archived to: ${ARCHIVE_DIR}"
echo ""
echo "Next steps:"
echo "  1. Review archived data if needed"
echo "  2. Reset for next session: npm run reset:dev"
echo "  3. Verify clean state: npm run check"
