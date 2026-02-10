# Matcha Hotspot Billing Platform (Monorepo)

A production-oriented starter for a commercial hotspot platform with:
- Captive portal and dashboards (`apps/portal`)
- Firebase API service (`services/firebase-functions`)
- RADIUS bridge service (`services/radius-bridge`)
- Shared domain contracts (`packages/shared`)
- Infrastructure bootstrap (`infra/terraform`)

## Workspace commands

```bash
npm install
npm run build
npm run lint
npm run test
```

## Service-level commands

```bash
npm run dev -w apps/portal
npm run build -w services/firebase-functions
npm run start -w services/firebase-functions
npm run build -w services/radius-bridge
npm run start -w services/radius-bridge
```

## Documentation
- `MATCHA_HOTSPOT_BILLING_SYSTEM_DESIGN.md`
- `docs/PROJECT_STRUCTURE.md`
- `docs/API_ROUTES.md`
- `docs/BACKEND_DOMAIN.md`
- `docs/LOCAL_DEVELOPMENT.md`

## Notes
- Current backend persistence is mock/in-memory to keep the scaffold runnable.
- Replace mock-store modules with Firestore repository adapters for production.
