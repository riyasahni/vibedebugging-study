# Sheet Simulator

Simulates an "Orders sheet" that accepts new orders, stores them, and emits events.

## Endpoints

### POST /orders
Submit a new order. Required fields depend on current schema:

**Common fields (always required):**
- `order_id` (string)
- `product_sku` (string)
- `qty` (integer)
- `order_ts_utc` (ISO 8601 string)
- `ship_method` ("standard" or "expedited")
- `street` (string)
- `city` (string)
- `state` (string)
- `postal` (string)

**Email field (schema-dependent):**
- `customer_email` (default schema)
- `email` (after schema drift toggle)

**Example:**
```bash
curl -X POST http://localhost:4101/orders \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": "A12345",
    "customer_email": "sam@example.com",
    "product_sku": "P-XL-RED",
    "qty": 2,
    "order_ts_utc": "2025-11-13T15:05:00Z",
    "ship_method": "standard",
    "street": "123 Broadway",
    "city": "New York",
    "state": "NY",
    "postal": "10027"
  }'
```

### GET /orders/latest
Returns the most recently submitted order.

```bash
curl http://localhost:4101/orders/latest
```

### GET /events/poll
Poll for new order events. Returns 204 if queue is empty, or an event object if available.

```bash
curl http://localhost:4101/events/poll
```

### POST /admin/toggle-schema
Toggle between `customer_email` and `email` field names for future orders.

```bash
curl -X POST http://localhost:4101/admin/toggle-schema
# Returns: {"schema":"email"} or {"schema":"customer_email"}
```

### POST /admin/duplicate-last
Push a duplicate of the last order into the event queue (simulates duplicate delivery).

```bash
curl -X POST http://localhost:4101/admin/duplicate-last
# Returns: {"ok":true}
```

### GET /health
Health check endpoint.

```bash
curl http://localhost:4101/health
# Returns: {"status":"ok","schema":"customer_email"}
```

## Logging

All orders are logged to `../../logs/orders.jsonl` in JSON Lines format.

## Webhook Support

Set `ORDER_WEBHOOK_URL` environment variable to have the service POST orders to your automation endpoint:

```bash
ORDER_WEBHOOK_URL=http://localhost:5000/webhook npm run svc:sheet
```
