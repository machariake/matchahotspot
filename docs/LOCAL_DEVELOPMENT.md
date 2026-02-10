# Local Development

## Prerequisites
- Node.js 20+
- npm 10+

## Start Firebase Functions API (local)
```bash
npm run build -w services/firebase-functions
npm run start -w services/firebase-functions
```

## Start RADIUS bridge (local)
```bash
npm run build -w services/radius-bridge
npm run start -w services/radius-bridge
```

## Start portal
```bash
npm run dev -w apps/portal
```

## Example AAA request
```bash
curl -s -X POST http://localhost:5001/api/v1/aaa/access-request \
  -H 'content-type: application/json' \
  -H 'x-user-id: user-1' \
  -d '{
    "username":"user-1",
    "mac":"AA:BB:CC:DD:EE:FF",
    "ip":"10.1.2.3",
    "nasId":"nas-1",
    "timestamp":"2026-02-10T00:00:00Z"
  }'
```
