# Excel Viewer Service

Google Sheets-like web UI for viewing fulfillment records in real-time.

## Features

- **Spreadsheet interface** with table view
- **Auto-refresh** every 2 seconds to show new rows
- **Live updates** with highlight animation for new rows
- **Read-only view** of fulfillment CSV data
- **Clean, modern UI** resembling Google Sheets

## How It Works

The service reads the fulfillment CSV file from the fulfillment-sink service and displays it as a live-updating table. No database required - it reads directly from the CSV file.

## API Endpoints

### GET /data
Get CSV data as JSON array.

**Response:**
```json
[
  {
    "order_id": "A12345",
    "processed_ts_utc": "2025-01-15T10:30:00.000Z",
    "ship_by_local": "2025-01-16 18:00",
    "dedup_key": "a12345-20250115",
    "notes": "Processed successfully"
  }
]
```

### GET /health
Health check with row count.

## Usage

```bash
# Install dependencies
npm install

# Start service
npm start

# Open web UI
open http://localhost:4103
```

## Environment Variables

- `PORT` - Server port (default: 4103)

## CSV Format

The service expects the fulfillment CSV to have these columns:
- `order_id` - Order identifier
- `processed_ts_utc` - Processing timestamp (UTC)
- `ship_by_local` - Ship-by deadline (local time)
- `dedup_key` - Deduplication key
- `notes` - Processing notes

## Integration

This service works with:
- **Fulfillment Sink** (port 4106) - Writes the CSV file
- **Participant's automation** - Writes fulfillment records
- **Study observation** - Researchers can watch progress in real-time

## UI Features

- **Auto-refresh toggle** - Enable/disable automatic updates
- **Row count** - Shows total number of records
- **Empty state** - Friendly message when no records exist
- **Highlight animation** - New rows briefly highlighted in blue
- **Responsive design** - Works on different screen sizes
