# Fulfillment Sink

Accepts fulfillment records and stores them in both CSV and JSON formats.

## Endpoints

### POST /fulfillment
Submit a fulfillment record. All 5 fields are required.

**Required fields:**
- `order_id` (string) - Order identifier
- `processed_ts_utc` (ISO 8601 string) - Processing timestamp
- `ship_by_local` (string) - Local ship-by date/time
- `dedup_key` (string) - Deduplication key
- `notes` (string) - Additional notes

**Example:**
```bash
curl -X POST http://localhost:4106/fulfillment \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": "A12345",
    "processed_ts_utc": "2025-11-17T16:30:00Z",
    "ship_by_local": "2025-11-18 17:00 EST",
    "dedup_key": "A12345-1731862200",
    "notes": "Standard shipping"
  }'
```

### GET /fulfillment
Returns all fulfillment records.

```bash
curl http://localhost:4106/fulfillment
```

### GET /health
Health check endpoint.

```bash
curl http://localhost:4106/health
# Returns: {"status":"ok","rows":3}
```

## Storage

Records are stored in two formats:

1. **CSV file**: `./data/fulfillment.csv`
   - Header: `order_id,processed_ts_utc,ship_by_local,dedup_key,notes`
   - Properly escaped for commas, quotes, and newlines

2. **JSONL log**: `../../logs/fulfillment.jsonl`
   - One JSON object per line

## Usage in Study

Participants write fulfillment records to this endpoint after processing orders. The CSV file can be inspected to verify their automation is working correctly.
