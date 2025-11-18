# Slack Mock

A simple Slack-like notification service with a web UI to view messages.

## Endpoints

### POST /notify
Send a notification message.

**Required fields:**
- `user` (string) - Username
- `text` (string) - Message text

**Optional fields:**
- `meta` (object) - Additional metadata

**Example:**
```bash
curl -X POST http://localhost:4102/notify \
  -H "Content-Type: application/json" \
  -d '{
    "user": "automation-bot",
    "text": "Order A12345 processed successfully",
    "meta": {
      "order_id": "A12345",
      "status": "fulfilled"
    }
  }'
```

### GET /messages
Returns all messages (newest first).

```bash
curl http://localhost:4102/messages
```

### GET /health
Health check endpoint.

```bash
curl http://localhost:4102/health
# Returns: {"status":"ok","count":5}
```

### GET /
Web UI to view messages in real-time. Open in browser:

```
http://localhost:4102/
```

The UI auto-refreshes every 2 seconds and allows you to expand metadata for each message.

## Logging

All messages are logged to `../../logs/slack.jsonl` in JSON Lines format.

## Usage in Study

Participants can send notifications to this endpoint to simulate Slack DMs. The web UI provides immediate visual feedback that their automation is working.
