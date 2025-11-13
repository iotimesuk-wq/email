# ZapCrest TempMail API Documentation

Complete API reference for the ZapCrest temporary email service.

## Base URL

```
http://localhost:3000/api
```

Production: `https://zapcrest.cab/api`

## Authentication

No authentication required. All endpoints are publicly accessible with rate limiting.

## Rate Limiting

- **Limit:** 100 requests per minute per IP
- **Response when exceeded:**
  ```json
  {
    "error": "Too many requests, please try again later"
  }
  ```

## Endpoints

### Health Check

Check if the API is running.

**Endpoint:** `GET /health`

**Response:**
```json
{
  "status": "healthy",
  "domain": "zapcrest.cab",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "uptime": 3600.5
}
```

---

### Generate Random Email

Generate a random temporary email address.

**Endpoint:** `GET /email/generate`

**Response:**
```json
{
  "email": "happypanda9876@zapcrest.cab",
  "expiresAt": "2024-01-15T13:00:00.000Z",
  "createdAt": "2024-01-15T12:00:00.000Z"
}
```

**Example:**
```bash
curl http://localhost:3000/api/email/generate
```

```javascript
// JavaScript
const response = await fetch('http://localhost:3000/api/email/generate');
const data = await response.json();
console.log(data.email); // happypanda9876@zapcrest.cab
```

```python
# Python
import requests
response = requests.get('http://localhost:3000/api/email/generate')
email = response.json()['email']
print(email)
```

---

### Create Custom Email

Create a custom email address with your chosen username.

**Endpoint:** `POST /email/create`

**Request Body:**
```json
{
  "username": "myname"
}
```

**Username Requirements:**
- Minimum 3 characters
- Maximum 64 characters
- Only lowercase letters, numbers, dots, dashes, and underscores
- Pattern: `^[a-z0-9._-]+$`

**Response:**
```json
{
  "email": "myname@zapcrest.cab",
  "expiresAt": "2024-01-15T13:00:00.000Z",
  "createdAt": "2024-01-15T12:00:00.000Z"
}
```

**Error Response (400):**
```json
{
  "error": "Invalid username",
  "details": "\"username\" must be at least 3 characters long"
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/api/email/create \
  -H "Content-Type: application/json" \
  -d '{"username":"myalias"}'
```

```javascript
// JavaScript
const response = await fetch('http://localhost:3000/api/email/create', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username: 'myalias' })
});
const data = await response.json();
```

---

### Get All Emails

Retrieve all emails for a specific address.

**Endpoint:** `GET /email/:address`

**Parameters:**
- `address` - Full email address (e.g., `test@zapcrest.cab`)

**Response:**
```json
{
  "email": "test@zapcrest.cab",
  "count": 2,
  "emails": [
    {
      "id": "1705320000000-abc123",
      "to": "test@zapcrest.cab",
      "from": "sender@example.com",
      "subject": "Welcome Email",
      "text": "Plain text content...",
      "html": "<html>...</html>",
      "date": "2024-01-15T12:00:00.000Z",
      "receivedAt": "2024-01-15T12:00:05.000Z",
      "attachments": [],
      "headers": {}
    }
  ]
}
```

**Email Object Fields:**
- `id` (string) - Unique email identifier
- `to` (string) - Recipient address
- `from` (string) - Sender address
- `subject` (string) - Email subject
- `text` (string) - Plain text content
- `html` (string) - HTML content (sanitized)
- `date` (string) - Email date from headers
- `receivedAt` (string) - When server received the email
- `attachments` (array) - List of attachments
- `headers` (object) - Email headers

**Example:**
```bash
curl http://localhost:3000/api/email/test@zapcrest.cab
```

```javascript
// JavaScript
const email = 'test@zapcrest.cab';
const response = await fetch(`http://localhost:3000/api/email/${encodeURIComponent(email)}`);
const data = await response.json();
console.log(data.emails);
```

---

### Get Single Email

Get a specific email by ID.

**Endpoint:** `GET /email/:address/:id`

**Parameters:**
- `address` - Full email address
- `id` - Email ID

**Response:**
```json
{
  "id": "1705320000000-abc123",
  "to": "test@zapcrest.cab",
  "from": "sender@example.com",
  "subject": "Welcome Email",
  "text": "Plain text content",
  "html": "<html>...</html>",
  "date": "2024-01-15T12:00:00.000Z",
  "receivedAt": "2024-01-15T12:00:05.000Z",
  "attachments": [
    {
      "filename": "document.pdf",
      "contentType": "application/pdf",
      "size": 102400,
      "content": "base64_encoded_content..."
    }
  ],
  "headers": {
    "message-id": "<abc123@example.com>",
    "content-type": "text/html; charset=utf-8"
  }
}
```

**Error Response (404):**
```json
{
  "error": "Email not found"
}
```

**Example:**
```bash
curl http://localhost:3000/api/email/test@zapcrest.cab/1705320000000-abc123
```

---

### Delete Email

Delete a specific email.

**Endpoint:** `DELETE /email/:address/:id`

**Parameters:**
- `address` - Full email address
- `id` - Email ID to delete

**Response:**
```json
{
  "success": true,
  "message": "Email deleted"
}
```

**Example:**
```bash
curl -X DELETE http://localhost:3000/api/email/test@zapcrest.cab/1705320000000-abc123
```

```javascript
// JavaScript
await fetch(`http://localhost:3000/api/email/${address}/${emailId}`, {
  method: 'DELETE'
});
```

---

### Check Mailbox Exists

Check if a mailbox exists and is active.

**Endpoint:** `GET /email/:address/exists`

**Response:**
```json
{
  "exists": true
}
```

**Example:**
```bash
curl http://localhost:3000/api/email/test@zapcrest.cab/exists
```

---

### Get Statistics

Get system statistics and metrics.

**Endpoint:** `GET /stats`

**Response:**
```json
{
  "timestamp": "2024-01-15T12:00:00.000Z",
  "uptime": 3600.5,
  "domain": "zapcrest.cab",
  "redis": {
    "activeMailboxes": 150,
    "totalEmails": 523,
    "emailKeys": 150
  },
  "websocket": {
    "connectedClients": 42,
    "subscribedEmails": 38,
    "totalSubscriptions": 38
  },
  "database": {
    "totalEmails": 15234,
    "uniqueRecipients": 8765,
    "lastHour": 234,
    "last24Hours": 5678,
    "withAttachments": 1234
  },
  "system": {
    "nodeVersion": "v18.17.0",
    "platform": "linux",
    "memory": {
      "used": 156,
      "total": 512,
      "unit": "MB"
    }
  }
}
```

**Example:**
```bash
curl http://localhost:3000/api/stats
```

---

## WebSocket API

Real-time email notifications via WebSocket.

### Connection

**URL:** `ws://localhost:3001`

Production: `wss://zapcrest.cab:3001`

### Client Messages

#### Subscribe to Email

```json
{
  "type": "subscribe",
  "email": "test@zapcrest.cab"
}
```

#### Unsubscribe

```json
{
  "type": "unsubscribe"
}
```

#### Ping

```json
{
  "type": "ping"
}
```

### Server Messages

#### Connected

```json
{
  "type": "connected",
  "message": "Connected to ZapCrest TempMail WebSocket",
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

#### Subscribed

```json
{
  "type": "subscribed",
  "email": "test@zapcrest.cab",
  "message": "Subscribed to test@zapcrest.cab",
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

#### New Email Notification

```json
{
  "type": "new_email",
  "email": "test@zapcrest.cab",
  "data": {
    "id": "1705320000000-abc123",
    "from": "sender@example.com",
    "subject": "New Message",
    "date": "2024-01-15T12:00:00.000Z",
    "receivedAt": "2024-01-15T12:00:05.000Z",
    "hasAttachments": false
  },
  "timestamp": "2024-01-15T12:00:05.000Z"
}
```

#### Pong

```json
{
  "type": "pong",
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

### Example WebSocket Client

#### JavaScript (Browser)

```javascript
const ws = new WebSocket('ws://localhost:3001');

ws.onopen = () => {
  console.log('Connected');
  ws.send(JSON.stringify({
    type: 'subscribe',
    email: 'test@zapcrest.cab'
  }));
};

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);

  if (data.type === 'new_email') {
    console.log('New email received!', data.data);
    // Fetch full email content
    fetchEmail(data.email, data.data.id);
  }
};

ws.onerror = (error) => {
  console.error('WebSocket error:', error);
};

ws.onclose = () => {
  console.log('Disconnected');
};
```

#### Python

```python
import websocket
import json

def on_message(ws, message):
    data = json.loads(message)
    if data['type'] == 'new_email':
        print(f"New email: {data['data']['subject']}")

def on_open(ws):
    ws.send(json.dumps({
        'type': 'subscribe',
        'email': 'test@zapcrest.cab'
    }))

ws = websocket.WebSocketApp(
    'ws://localhost:3001',
    on_open=on_open,
    on_message=on_message
)

ws.run_forever()
```

#### Node.js

```javascript
const WebSocket = require('ws');

const ws = new WebSocket('ws://localhost:3001');

ws.on('open', () => {
  ws.send(JSON.stringify({
    type: 'subscribe',
    email: 'test@zapcrest.cab'
  }));
});

ws.on('message', (data) => {
  const message = JSON.parse(data);
  if (message.type === 'new_email') {
    console.log('New email:', message.data);
  }
});
```

---

## Error Responses

### 400 Bad Request

```json
{
  "error": "Invalid email domain"
}
```

### 404 Not Found

```json
{
  "error": "Email not found"
}
```

### 429 Too Many Requests

```json
{
  "error": "Too many requests, please try again later"
}
```

### 500 Internal Server Error

```json
{
  "error": "Failed to generate email address"
}
```

---

## Code Examples

### Complete Workflow Example

```javascript
// 1. Generate email
const genResponse = await fetch('http://localhost:3000/api/email/generate');
const { email } = await genResponse.json();
console.log('Generated email:', email);

// 2. Connect to WebSocket for real-time updates
const ws = new WebSocket('ws://localhost:3001');
ws.onopen = () => {
  ws.send(JSON.stringify({ type: 'subscribe', email }));
};

ws.onmessage = async (event) => {
  const data = JSON.parse(event.data);
  if (data.type === 'new_email') {
    // 3. Fetch full email when notified
    const emailResponse = await fetch(
      `http://localhost:3000/api/email/${email}/${data.data.id}`
    );
    const fullEmail = await emailResponse.json();
    console.log('Full email:', fullEmail);
  }
};

// 4. Poll for emails (alternative to WebSocket)
setInterval(async () => {
  const response = await fetch(`http://localhost:3000/api/email/${email}`);
  const { emails } = await response.json();
  console.log(`You have ${emails.length} emails`);
}, 5000); // Check every 5 seconds
```

### Python Example

```python
import requests
import time

# Generate email
response = requests.get('http://localhost:3000/api/email/generate')
email = response.json()['email']
print(f'Generated: {email}')

# Poll for emails
while True:
    response = requests.get(f'http://localhost:3000/api/email/{email}')
    data = response.json()

    if data['count'] > 0:
        for email_item in data['emails']:
            print(f"From: {email_item['from']}")
            print(f"Subject: {email_item['subject']}")
            print(f"Content: {email_item['text']}")
            print('---')

    time.sleep(5)  # Check every 5 seconds
```

---

## Best Practices

1. **Use WebSocket** for real-time updates instead of polling
2. **Cache email addresses** - They expire after 1 hour
3. **Handle rate limits** - Implement exponential backoff
4. **Encode email addresses** in URLs using `encodeURIComponent()`
5. **Sanitize HTML** if displaying email content (already done by API)
6. **Check `hasAttachments`** before trying to download attachments

---

## Support

For issues and questions:
- GitHub: https://github.com/zapcrest/tempmail
- Email: support@zapcrest.cab

---

**Built with ❤️ for zapcrest.cab**
