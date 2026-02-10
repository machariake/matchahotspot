# Backend Domain Modules

## `domain/policy.ts`
- Validates access requests.
- Applies concurrent session limits.
- Applies campaign bonus data and returns final accept/reject decision.

## `domain/billing.ts`
- Computes interim billing charges from data/time usage.
- Applies wallet debits and returns low-balance disconnect signal.

## `domain/campaigns.ts`
- Previews campaign stack/exclusive impact for admin analytics endpoints.

## `data/mock-store.ts`
- Temporary in-memory seed data for plan, wallets, campaigns, and session count.
- Replace with Firestore repositories in production.
