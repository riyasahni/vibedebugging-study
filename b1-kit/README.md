# B1 User Study Kit

A local testing environment for vibe-coding experiments. Simulates an end-to-end order fulfillment workflow with realistic inputs, outputs, and failure scenarios.

## Overview

This kit provides four services for participants to wire together using an AI coding agent (CLINE):

- **Sheet Simulator** (port 4101) - Orders "sheet" with event polling and webhooks
- **Slack Mock** (port 4102) - Notification endpoint with web UI
- **Fulfillment Sink** (port 4106) - CSV/JSON storage for fulfillment records
- **MailHog** (ports 1025/8025) - SMTP server and email viewer

All services log HTTP requests to JSONL files for later analysis.

## Quick Start

### 1. Install Dependencies
```bash
cd b1-kit
npm install
```

### 2. Start All Services
```bash
npm run services
```

This starts:
- Sheet simulator at http://localhost:4101
- Slack mock UI at http://localhost:4102
- Fulfillment sink at http://localhost:4106

**Note:** MailHog (email viewer) requires Docker. If you have Docker installed, run `npm run compose:up` to start it.

### 3. Verify Health
```bash
npm run check
```

### 4. (Optional) Show Demo to Participants

Before starting a session, show participants the working demo:

```bash
cd ../demo
node automation.js
```

Then seed an order to show it working:
```bash
cd ../b1-kit
npm run seed:order:standard
```

See `demo/README.md` for full demo instructions.

### 5. Start a Session
```bash
npm run session:start P001
```

Give participant the task card (`TASK_CARD.md`) and let them build with CLINE!

## Service URLs

| Service | URL | Purpose |
|---------|-----|---------|
| Sheet Simulator | http://localhost:4101 | Submit orders, poll events |
| Slack Mock UI | http://localhost:4102 | View notifications |
| Fulfillment Sink | http://localhost:4106 | Submit fulfillment records |
| MailHog UI | http://localhost:8025 | View sent emails |
| MailHog SMTP | localhost:1025 | Send emails via SMTP |

## Participant Workflow

During the study, participants use CLINE to build automation that:

1. **Receives orders** - Poll `GET /events/poll` or set `ORDER_WEBHOOK_URL` env var
2. **Processes orders** - Extract data, calculate ship-by dates, etc.
3. **Sends notifications** - POST to `http://localhost:4102/notify`
4. **Writes fulfillment** - POST to `http://localhost:4106/fulfillment`
5. **Sends emails** - Use SMTP `localhost:1025` (view at http://localhost:8025)

## Seeding Scenarios

### Standard Order
```bash
npm run seed:order:standard
```

### Expedited Order
```bash
npm run seed:order:expedited
```

### Schema Drift
Toggles between `customer_email` ↔ `email` field names:
```bash
npm run seed:schema-drift
```

### Duplicate Event
Injects a duplicate of the last order into the event queue:
```bash
npm run seed:duplicate
```

## Running a Study Session

### Session Management (Recommended)

**Before Session:**
```bash
npm run session:start P001    # Replace P001 with participant ID
```
This creates a participant folder and resets all state.

**During Session:**
- Give participant the task card: `TASK_CARD.md`
- Open Slack UI for them: http://localhost:4102
- Start screen recording (OBS, QuickTime, etc.)
- Seed orders as needed:
  ```bash
  npm run seed:order:standard
  npm run seed:order:expedited
  ```
- Optionally trigger scenarios:
  ```bash
  npm run seed:schema-drift    # Changes email field name
  npm run seed:duplicate       # Sends duplicate order
  ```

**After Session:**
```bash
npm run session:end
```
This archives all data to `participant_data/participant_P001/` and resets for the next session.

### Manual Session Management (Alternative)

If you prefer manual control:

**Before Session:**
```bash
npm run reset:dev    # Clean slate
npm run check        # Verify health
```

**After Session:**
```bash
npm run archive      # Save logs and data
npm run reset:dev    # Prepare for next participant
```

## Session Management

### Archive Session Data
```bash
npm run archive
```

Creates timestamped archive in `archives/session-YYYY-MM-DD-HHmmss/` with:
- HTTP logs (JSONL)
- Fulfillment CSV
- Session metadata
- Optional: participant code

### Reset Between Sessions
```bash
npm run reset        # Stop services and clear data
npm run reset:dev    # Reset + restart services
```

Clears:
- All JSONL logs
- Fulfillment CSV
- MailHog inbox
- In-memory state

### Pre-Session Health Check
```bash
npm run check
```

Verifies:
- All services are running
- Logs are empty
- No stale data

## Data Collection

### Automated (Tier 1)
- ✅ **HTTP logs** - All requests/responses in `logs/*.jsonl`
- ✅ **Fulfillment CSV** - `services/fulfillment-sink/data/fulfillment.csv`
- ✅ **Session metadata** - Timestamps, participant info

### Manual (Recommended)
- 🎥 **Screen recording** - Captures prompts, debugging, and UI interactions
- 📝 **Participant code** - Archive script prompts to save automation code

## Logs

All services write to `logs/` directory:

- `logs/orders.jsonl` - Orders submitted to sheet-sim
- `logs/slack.jsonl` - Notifications sent to Slack mock
- `logs/fulfillment.jsonl` - Fulfillment records

View logs:
```bash
cat logs/orders.jsonl | jq .
cat logs/slack.jsonl | jq .
cat logs/fulfillment.jsonl | jq .
```

## Testing

### Acceptance Tests
```bash
npm test
```

Runs automated tests covering:
- Service health checks
- Order submission and retrieval
- Event polling
- Slack notifications
- Fulfillment records
- Schema drift
- Duplicate handling

## Troubleshooting

### Ports Already in Use
```bash
lsof -ti:4101,4102,4106,1025,8025 | xargs kill -9
npm run dev
```

### Services Not Starting
```bash
npm run stop
docker compose down -v
npm run dev
```

### Reset Not Working
Manually clear:
```bash
rm -rf logs/*.jsonl
rm -f services/fulfillment-sink/data/fulfillment.csv
docker compose down -v
```

### MailHog Not Accessible
```bash
docker compose down -v
docker compose up -d
```

## Architecture

```
┌─────────────────┐
│  Sheet Sim      │  Orders "sheet" with schema drift
│  :4101          │  
└────────┬────────┘
         │ events/poll or webhook
         ▼
┌─────────────────┐
│  Participant's  │  Built with CLINE during session
│  Automation     │
└────┬───────┬────┘
     │       │
     │       ├──────► Slack Mock :4102 (notifications)
     │       │
     │       ├──────► Fulfillment Sink :4106 (records)
     │       │
     │       └──────► MailHog :1025 (emails)
     │
     └──────────────► Logs (JSONL)
```

## File Structure

```
b1-kit/
├── README.md
├── package.json
├── docker-compose.yml
├── .env.example
├── services/
│   ├── sheet-sim/         # Orders simulator
│   ├── slack-mock/        # Notification UI
│   └── fulfillment-sink/  # CSV storage
├── scripts/
│   ├── add-order.mjs      # Seed orders
│   ├── rename-column.mjs  # Schema drift
│   ├── trigger-duplicate.mjs
│   ├── pre-session-check.mjs
│   ├── reset.sh
│   └── archive-session.sh
├── data/
│   └── orders_seed.csv    # Seed data
├── logs/                  # JSONL logs (created on first use)
├── archives/              # Session archives (created by archive script)
└── tests/
    └── acceptance.spec.mjs
```

## Requirements

- Node.js 20+
- Docker (for MailHog)
- macOS/Linux (bash scripts)

## Distribution

To package for distribution:

```bash
cd ..
tar -czf b1-kit.tar.gz b1-kit/
# or
zip -r b1-kit.zip b1-kit/
```

Exclude from archive:
- `node_modules/`
- `logs/`
- `archives/`
- `services/*/data/`

## License

For research use in vibe-coding user studies.
