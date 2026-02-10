# Project Structure

## apps/portal
- Captive portal and admin UI (Next.js).
- Contains public login page, user dashboard, and admin dashboard shell.

## services/firebase-functions
- Express API ready for Firebase HTTP functions.
- Organized into:
  - `domain/`: policy, billing, campaign decision logic
  - `routes/`: auth, AAA, admin endpoints
  - `data/`: temporary mock store (replace with Firestore)
  - `lib/`: HTTP helpers

## services/radius-bridge
- Cloud Run service that receives RADIUS-mapped payloads and forwards policy/accounting actions.

## packages/shared
- Shared request/response contracts and domain interfaces.

## infra/terraform
- Infrastructure bootstrap for Pub/Sub and future resources.

## docs
- Architecture, API routes, backend domain notes, and local development guide.
