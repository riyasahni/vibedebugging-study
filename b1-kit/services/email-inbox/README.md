# Email Inbox Service

Gmail-like web UI for receiving order emails in the B1 user study.

## Features

- **Gmail-like interface** with inbox view and email detail modal
- **Auto-refresh** every 2 seconds to show new emails
- **Unread indicators** with visual highlighting
- **Email metadata** for debugging (order details, timestamps, etc.)
- **JSONL logging** for analysis

## API Endpoints

### POST /send
Send an email to the inbox (used by auto-sender service).

**Request:**
```json
{
  "from": "orders@acme.com",
  "subject": "New Order #12345",
  "body": "Order details...",
  "meta": {
    "order_id": "12345",
    "customer": "John Doe"
  }
}
```

**Response:**
```json
{
  "ok": true,
  "id": 1
}
```

### GET /emails
List all emails (newest first).

**Response:**
```json
[
  {
    "id": 1,
    "from": "orders@acme.com",
    "subject": "New Order #12345",
    "body": "Order details...",
    "preview": "Order details...",
    "meta": { "order_id": "12345" },
    "timestamp": "2025-01-15T10:30:00.000Z",
    "read": false
  }
]
```

### GET /emails/:id
Get specific email (marks as read).

### DELETE /emails/:id
Delete an email.

### GET /health
Health check with email counts.

## Usage

```bash
# Install dependencies
npm install

# Start service
npm start

# Open web UI
open http://localhost:4105
```

## Environment Variables

- `PORT` - Server port (default: 4105)

## Logs

All emails are logged to `../../logs/emails.jsonl` for analysis.

## Integration

This service is designed to work with:
- **Auto Email Sender** - Sends emails automatically every 60 seconds
- **Participant's automation** - Reads emails programmatically via API
- **Session management** - Logs are archived per participant session
