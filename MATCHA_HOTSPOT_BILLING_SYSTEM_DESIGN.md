# Matcha Hotspot Billing System — Production Architecture & UX Blueprint

## 1) Solution Overview
A production-grade **Matcha Hotspot Billing System** should be split into:
- **Captive Portal & Customer Experience** (mobile-first web app)
- **Hotspot AAA & Session Control** (RADIUS-compatible auth/accounting)
- **Billing & Wallet Engine** (plans, renewals, balances, pay-as-you-go)
- **Campaign Engine** (eligibility, stacking, redemption tracking)
- **Admin Operations Console** (RBAC, voucher ops, analytics, audits)
- **Real-time Event Pipeline** (usage ingestion, alerts, dashboards)

Recommended architecture style:
- **Firebase-first backend** (as requested):
  - Firestore for operational data
  - Cloud Functions for business logic + async workers
  - Firebase Auth for identities
  - Cloud Storage for exports/documents
  - Cloud Scheduler + Pub/Sub for timed jobs and renewals
  - BigQuery for analytics and campaign/revenue reporting
- **RADIUS integration layer** as a dedicated microservice (Cloud Run) for tight compatibility with Matcha and other NAS devices.

---

## 2) Core Features

### 2.1 End-user features
- Login by **voucher code**, **phone number/OTP**, or **username/password**.
- Buy, renew, or upgrade plan.
- Wallet top-up and pay-as-you-go charging.
- View remaining time/data/speed profile.
- See active campaigns/rewards and applied discounts.
- View session history (device, duration, bytes, cost).
- Manage trusted devices / logout other devices.

### 2.2 Admin features
- Real-time active sessions panel (by NAS/AP/site/plan).
- Voucher batch generation (single-use/multi-use), CSV/PDF export.
- User/device/session lifecycle management.
- Campaign designer (rule builder + simulation mode).
- Revenue and usage analytics by time/site/plan/campaign.
- Plan & bandwidth profile management.
- RBAC (admin/agent/cashier) + scoped permissions.
- Full audit trail for all privileged actions.

---

## 3) Hotspot & Billing Logic (Detailed)

### 3.1 Supported access models
1. **Voucher-based access**
   - Pre-generated tokens with package assignment.
   - One-time or reusable depending on campaign/policy.
2. **Account-based access**
   - Persistent account with wallet, subscriptions, and history.

### 3.2 Plan types
- **Time-based**: e.g., 2h / 24h / 7d passes.
- **Data-based**: e.g., 1GB / 5GB / 20GB.
- **Speed-based**: assigned bandwidth profile (down/up cap).
- **Unlimited**: time-validity with no byte cap (still shaped by profile).
- **Hybrid plans** (recommended): combine validity + data cap + speed cap.

### 3.3 Session lifecycle
1. User authenticates via portal or NAS redirect.
2. Auth service evaluates credentials + campaign adjustments + wallet eligibility.
3. System returns Accept/Reject and policy attributes (bandwidth, session timeout, quotas).
4. Accounting start/updates ingest bytes/time/device/IP.
5. Real-time policy monitor enforces quota expiration and disconnects.
6. Accounting stop closes session and posts usage charges.

### 3.4 Enforcement controls
- Auto disconnect triggers:
  - Data quota exhausted
  - Validity expired
  - Wallet balance below minimum threshold
- Concurrent session policy:
  - Max sessions per user/plan/site
  - Option to terminate oldest session or deny new login
- Anti-abuse checks:
  - Rapid MAC hopping detection
  - Voucher brute-force throttling
  - Device fingerprint mismatch alerts

### 3.5 Wallet and pay-as-you-go
- Wallet ledger is append-only (credit/debit/refund/adjustment).
- Rating engine charges per MB/minute based on site/plan tariff.
- Configurable grace balance and low-balance notifications.
- Auto-renew option when wallet >= renewal threshold.

### 3.6 Usage logging
- Per-session records: start/stop, NAS, AP, bytes up/down, IP, MAC, device fingerprint.
- Per-user aggregates: daily/monthly bytes, active days, ARPU, churn signals.
- Immutable logs retained in cold storage for compliance.

---

## 4) Campaign System Design

### 4.1 Campaign types
- **First login free trial** (e.g., 15 minutes once per MSISDN/device).
- **Referral rewards** (referrer/referee both get bonus).
- **Time-window promos** (happy hour/night plan multipliers).
- **Bonus data/speed boost** (temporary add-on).
- **Discount voucher campaigns** (percentage/fixed discount).

### 4.2 Rule model
Each campaign has:
- Validity: start/end datetime, timezone-aware.
- Audience targeting: new users, returning users, location/site, plan class.
- Limits: per user, per device, per voucher, global cap.
- Trigger events: first login, top-up success, renewal, referral confirmation.
- Priority/stacking mode:
  - Exclusive (no stacking)
  - Stackable additive
  - Stackable capped (max benefit ceiling)

### 4.3 Conflict handling algorithm
1. Filter eligible campaigns by time + audience + limits.
2. Sort by priority score (higher wins).
3. Apply exclusives first; lock incompatible rules.
4. Apply stackable campaigns under ceiling constraints.
5. Persist campaign decision snapshot into session/order for auditability.

### 4.4 Campaign analytics KPIs
- Redemption rate and unique redeemers.
- Incremental revenue vs control window.
- CAC proxy (discount cost per activated user).
- Retention uplift (D7/D30).
- Bandwidth cost impact per campaign.

---

## 5) Technical Architecture (Firebase + RADIUS)

### 5.1 Recommended stack
- **Frontend**: Next.js (React), Tailwind CSS, PWA-ready.
- **Backend**:
  - Firebase Auth (email/password, phone OTP)
  - Firestore (OLTP data)
  - Cloud Functions (HTTP + event-driven business logic)
  - Cloud Run (RADIUS adapter + high-throughput accounting parser)
  - Pub/Sub (event bus)
  - BigQuery (OLAP analytics)
  - Cloud Storage (voucher PDF/CSV, reports)
- **Observability**: Cloud Logging, Error Reporting, OpenTelemetry.

### 5.2 Logical components
1. **Portal Service** — captive portal pages, account self-care.
2. **Auth Gateway** — token validation, rate limits, anti-fraud.
3. **Policy Engine** — quota computation + campaign application.
4. **Billing Engine** — wallet ledger, invoice/receipt, renewals.
5. **RADIUS Bridge** — Access-Request, Accounting-Start/Interim/Stop mapping.
6. **Admin API** — privileged operations with RBAC.
7. **Analytics Pipeline** — stream operational data into BigQuery marts.

### 5.3 Matcha / RADIUS integration approach
- Use Cloud Run RADIUS bridge (or integrate existing FreeRADIUS backend) with:
  - Access-Request -> call Auth/Policy API -> return Accept/Reject + vendor attributes.
  - Accounting packets -> publish normalized events to Pub/Sub.
  - CoA/Disconnect messaging for quota/time expiry enforcement.
- Support vendor-specific attributes for MikroTik/Coova/other NAS where needed.
- Keep AAA path low-latency with in-memory cache for active policies.

### 5.4 Security controls
- TLS everywhere; mTLS between critical internal services.
- Encrypt PII/secrets at rest (Cloud KMS-managed keys).
- Password hashing (Argon2/bcrypt where applicable) + OTP hardening.
- API rate limits + WAF + IP reputation filters.
- Idempotent payment and accounting handlers.
- Fraud controls:
  - Velocity limits (failed voucher attempts)
  - Suspicious concurrent geolocation/device patterns
  - Referral abuse graph checks
- Audit logging for every admin mutation.

---

## 6) Data Model (Firestore Collections / SQL-equivalent tables)

> Below is a table-style schema that can be implemented in Firestore (documents/subcollections) or SQL.

### 6.1 `users`
- `id` (PK)
- `auth_uid`
- `full_name`
- `phone`
- `email`
- `status` (active/suspended/deleted)
- `created_at`, `updated_at`
- `last_login_at`
- `default_site_id`

### 6.2 `devices`
- `id` (PK)
- `user_id` (FK users)
- `mac_address`
- `device_fingerprint`
- `first_seen_at`, `last_seen_at`
- `status`

### 6.3 `plans`
- `id` (PK)
- `name`
- `plan_type` (time/data/speed/unlimited/hybrid)
- `validity_minutes`
- `data_quota_mb`
- `speed_down_kbps`, `speed_up_kbps`
- `price`
- `is_recurring`
- `concurrent_session_limit`
- `created_at`, `updated_at`

### 6.4 `subscriptions`
- `id` (PK)
- `user_id` (FK)
- `plan_id` (FK)
- `status` (active/expired/cancelled)
- `start_at`, `end_at`
- `remaining_data_mb`
- `remaining_time_seconds`
- `auto_renew`

### 6.5 `vouchers`
- `id` (PK)
- `code` (unique)
- `batch_id`
- `plan_id`
- `face_value`
- `status` (new/redeemed/expired/blocked)
- `max_redemptions`
- `redeemed_count`
- `expires_at`
- `created_by`, `created_at`

### 6.6 `voucher_batches`
- `id` (PK)
- `name`
- `prefix`
- `quantity`
- `plan_id`
- `campaign_id` (nullable)
- `export_csv_url`, `export_pdf_url`
- `created_by`, `created_at`

### 6.7 `sessions`
- `id` (PK)
- `user_id` (nullable for pre-auth trial)
- `voucher_id` (nullable)
- `device_id`
- `nas_id`, `ap_id`, `site_id`
- `ip_address`
- `mac_address`
- `start_at`, `last_interim_at`, `stop_at`
- `session_status` (active/closed/terminated)
- `bytes_up`, `bytes_down`
- `duration_seconds`
- `termination_reason`

### 6.8 `wallets`
- `id` (PK)
- `user_id` (unique FK)
- `balance`
- `currency`
- `updated_at`

### 6.9 `wallet_ledger`
- `id` (PK)
- `wallet_id` (FK)
- `entry_type` (credit/debit/refund/adjustment)
- `amount`
- `reference_type` (payment/session/renewal/admin)
- `reference_id`
- `description`
- `created_at`
- `created_by`

### 6.10 `payments`
- `id` (PK)
- `user_id`
- `amount`
- `currency`
- `method` (cash/mobilemoney/card/gateway)
- `provider_reference`
- `status` (pending/success/failed/reversed)
- `paid_at`
- `recorded_by`

### 6.11 `campaigns`
- `id` (PK)
- `name`
- `type` (trial/referral/timepromo/bonus/discount)
- `priority`
- `stack_mode`
- `rule_json`
- `start_at`, `end_at`
- `status`
- `budget_cap` (optional)
- `created_by`, `created_at`

### 6.12 `campaign_redemptions`
- `id` (PK)
- `campaign_id`
- `user_id`
- `session_id` / `order_id`
- `benefit_value`
- `redeemed_at`
- `context_json`

### 6.13 `admin_users`
- `id` (PK)
- `auth_uid`
- `name`
- `email`
- `role` (admin/agent/cashier)
- `site_scope`
- `status`

### 6.14 `audit_logs`
- `id` (PK)
- `admin_user_id`
- `action`
- `entity_type`
- `entity_id`
- `before_json`, `after_json`
- `ip_address`
- `created_at`

### 6.15 `nas_nodes`
- `id` (PK)
- `name`
- `vendor`
- `site_id`
- `shared_secret_ref`
- `status`

---

## 7) API Endpoint Outline

### 7.1 Public/Auth endpoints
- `POST /api/v1/auth/login` (account credentials)
- `POST /api/v1/auth/login-voucher`
- `POST /api/v1/auth/request-otp`
- `POST /api/v1/auth/verify-otp`
- `POST /api/v1/auth/logout`

### 7.2 Hotspot AAA endpoints (internal / RADIUS bridge)
- `POST /api/v1/aaa/access-request`
- `POST /api/v1/aaa/accounting-start`
- `POST /api/v1/aaa/accounting-interim`
- `POST /api/v1/aaa/accounting-stop`
- `POST /api/v1/aaa/disconnect` (CoA trigger)

### 7.3 Billing & wallet endpoints
- `GET /api/v1/plans`
- `POST /api/v1/orders/preview` (apply campaigns, show final price)
- `POST /api/v1/orders/confirm`
- `POST /api/v1/wallet/topup`
- `GET /api/v1/wallet/balance`
- `GET /api/v1/wallet/ledger`
- `POST /api/v1/subscriptions/renew`
- `PATCH /api/v1/subscriptions/{id}/auto-renew`

### 7.4 User self-service endpoints
- `GET /api/v1/me`
- `GET /api/v1/me/usage`
- `GET /api/v1/me/sessions`
- `GET /api/v1/me/campaigns`
- `GET /api/v1/me/devices`
- `DELETE /api/v1/me/devices/{id}`

### 7.5 Admin endpoints
- `GET /api/v1/admin/sessions/active`
- `POST /api/v1/admin/vouchers/batches`
- `GET /api/v1/admin/vouchers/batches/{id}/export.csv`
- `GET /api/v1/admin/vouchers/batches/{id}/export.pdf`
- `CRUD /api/v1/admin/campaigns`
- `CRUD /api/v1/admin/plans`
- `GET /api/v1/admin/analytics/revenue`
- `GET /api/v1/admin/analytics/usage`
- `GET /api/v1/admin/analytics/growth`
- `GET /api/v1/admin/audit-logs`

---

## 8) UI/UX Design Blueprint

### 8.1 Captive portal (mobile-first)
1. **Welcome/Login screen**
   - Tabs: Voucher | Phone OTP | Account.
   - Visible trust signals: operator brand, secure badge, support link.
   - Fast form validation and retry guidance.

2. **Plan selection & purchase**
   - Card-based plan list with: price, speed, data, duration.
   - “Best value” highlighting and transparent fees.
   - Promo code/campaign badge preview.

3. **Payment/confirmation**
   - Wallet default; optional mobile money/card.
   - Inline success/failure states with recovery actions.

4. **User dashboard**
   - Remaining time/data progress rings.
   - Current session card with live counters.
   - Campaign rewards section.
   - Session history list and download receipt button.

### 8.2 Admin dashboard screens
1. **Operations overview**
   - Active sessions, online users, current revenue ticker.
   - Alerts: AP down, disconnect spikes, auth failures.

2. **Voucher center**
   - Batch generator wizard.
   - Print-ready views and export actions.

3. **Campaign studio**
   - Rule builder with conflict warnings.
   - Forecast panel (estimated cost/revenue impact).

4. **Analytics**
   - Revenue by plan/site/channel.
   - Usage heatmaps (hour/day).
   - Cohorts and retention trends.

5. **Security & audit**
   - Admin activity timeline.
   - Sensitive action approvals (optional dual-control).

### 8.3 UX principles
- Design for low-bandwidth and low-end devices.
- Keep conversion path in ≤3 steps for top-up/renewal.
- Use clear quota language (“2.4 GB left”, “54 min left”).
- Accessibility: AA contrast, larger touch targets, language localization.

---

## 9) Deployment, Reliability, and Scaling

### 9.1 Environments
- Separate `dev`, `staging`, and `prod` Firebase projects.
- Infrastructure as Code (Terraform) for repeatability.

### 9.2 Scalability strategy
- Cloud Run autoscaling for RADIUS bridge and heavy APIs.
- Pub/Sub decoupling for accounting bursts.
- Firestore composite indexes and hot-partition mitigation.
- BigQuery scheduled materialized views for dashboard speed.

### 9.3 Reliability strategy
- Multi-zone deployment for stateless services.
- Dead-letter queues for failed accounting events.
- Idempotency keys for payment/accounting ingestion.
- SLA targets:
  - Auth decision p95 < 150ms (cached path)
  - Accounting ingestion success > 99.99%

### 9.4 Monitoring & alerting
- Metrics: auth accept/reject, disconnect rate, revenue/minute, queue lag.
- SLO-based alerts to on-call.
- Synthetic probes for captive portal and AAA endpoints.

### 9.5 Backup, retention, and compliance
- Daily export snapshots (Firestore to GCS).
- Configurable retention:
  - Session detail (12–24 months)
  - Financial records (per local regulation)
- GDPR/local privacy support: consent, data access, deletion workflows.

---

## 10) Recommended Implementation Phases

### Phase 1 (MVP, 6–8 weeks)
- Voucher + account login
- Basic plans, session accounting, disconnect on expiry
- Wallet + manual renew
- Admin sessions view + voucher batches + basic analytics

### Phase 2 (Growth, 6 weeks)
- Campaign engine + referral flows
- Auto-renew and pay-as-you-go rating
- Advanced RBAC and audit logs

### Phase 3 (Optimization, ongoing)
- Predictive churn/recharge prompts
- Dynamic pricing/campaign A/B tests
- Multi-tenant/franchise support

---

## 11) Production Readiness Checklist
- [ ] End-to-end load test for concurrent logins and accounting bursts
- [ ] Security hardening review (OWASP ASVS + API abuse tests)
- [ ] Disaster recovery drill (RPO/RTO validated)
- [ ] Financial reconciliation checks with payment providers
- [ ] Monitoring dashboards + on-call runbooks complete
- [ ] Data retention/compliance policies approved


---

## 12) Critical Runtime Flows (Sequence Level)

### 12.1 Captive portal login + RADIUS authorization
```mermaid
sequenceDiagram
  participant C as Client Device
  participant N as NAS/Hotspot Gateway
  participant P as Captive Portal
  participant A as Auth/Policy API
  participant R as RADIUS Bridge
  participant D as Firestore/Cache

  C->>N: Open internet URL
  N-->>C: Redirect to portal URL
  C->>P: Submit voucher/account/OTP
  P->>A: Validate credential + device context
  A->>D: Fetch user/plan/wallet/campaign rules
  A-->>P: Auth token + decision context
  N->>R: Access-Request
  R->>A: /aaa/access-request
  A-->>R: Accept + bandwidth + timeout + quota attrs
  R-->>N: Access-Accept
  N-->>C: Internet access granted
```

### 12.2 Accounting + enforcement + disconnect
```mermaid
sequenceDiagram
  participant N as NAS
  participant R as RADIUS Bridge
  participant E as Event Bus (Pub/Sub)
  participant B as Billing/Policy Worker
  participant D as Firestore

  N->>R: Accounting-Start
  R->>E: Publish normalized start event
  E->>B: Consume event
  B->>D: Create active session

  loop Every interim interval
    N->>R: Accounting-Interim (bytes/time)
    R->>E: Publish interim event
    E->>B: Consume event
    B->>D: Update usage counters
    B->>B: Check quota/time/wallet threshold
    alt Quota exceeded
      B->>R: Trigger CoA-Disconnect
      R->>N: Disconnect-Request
    end
  end

  N->>R: Accounting-Stop
  R->>E: Publish stop event
  E->>B: Finalize charges + close session
  B->>D: Session closed + ledger debit
```

---

## 13) Billing and Campaign Evaluation Pseudocode

### 13.1 Authorization policy evaluation
```pseudo
function evaluateAccess(userOrVoucher, device, nas, now):
  subject = resolveSubject(userOrVoucher)
  assert subject.status == ACTIVE

  enforceConcurrentPolicy(subject.id, device.mac)

  entitlements = loadEntitlements(subject.id)
  campaigns = findEligibleCampaigns(subject, device, nas.siteId, now)
  appliedCampaigns = resolveCampaignConflicts(campaigns)

  quota = computeEffectiveQuota(entitlements, appliedCampaigns)
  speed = computeEffectiveSpeed(entitlements, appliedCampaigns)
  timeout = computeSessionTimeout(entitlements, now)

  if quota.exhausted or timeout <= 0:
    return REJECT("PLAN_EXPIRED")

  if requiresWallet(entitlements) and walletBalance(subject.id) < minimumStartBalance:
    return REJECT("INSUFFICIENT_BALANCE")

  return ACCEPT({quota, speed, timeout, appliedCampaigns})
```

### 13.2 Real-time charge computation (pay-as-you-go)
```pseudo
function applyInterimCharge(session, interimDelta):
  tariff = loadTariff(session.siteId, session.planId, currentTime)
  dataCost = (interimDelta.mb * tariff.pricePerMb)
  timeCost = (interimDelta.minutes * tariff.pricePerMinute)
  cost = roundCurrency(dataCost + timeCost)

  wallet = lockWallet(session.userId)
  if wallet.balance < cost:
    debit(wallet, wallet.balance)
    markSessionForDisconnect("LOW_BALANCE")
  else:
    debit(wallet, cost)

  appendLedger(session.userId, "debit", cost, ref=session.id)
```

---

## 14) Firestore Design Notes (Operational)

### 14.1 Suggested collection layout
- `/users/{userId}`
- `/users/{userId}/devices/{deviceId}`
- `/users/{userId}/subscriptions/{subscriptionId}`
- `/users/{userId}/wallet/summary`
- `/users/{userId}/wallet/ledger/{entryId}`
- `/sessions/{sessionId}`
- `/sessions_active/{sessionId}` (hot path projection)
- `/vouchers/{voucherId}`
- `/voucher_batches/{batchId}`
- `/campaigns/{campaignId}`
- `/campaign_redemptions/{redemptionId}`
- `/admin_users/{adminId}`
- `/audit_logs/{auditId}`

### 14.2 Key indexes (Firestore composite)
- `sessions_active`: `(site_id ASC, start_at DESC)`
- `sessions`: `(user_id ASC, start_at DESC)`
- `vouchers`: `(code ASC, status ASC)`
- `campaigns`: `(status ASC, start_at ASC, end_at ASC, priority DESC)`
- `campaign_redemptions`: `(campaign_id ASC, redeemed_at DESC)`
- `wallet_ledger`: `(user_id ASC, created_at DESC)`

### 14.3 Hot/cold partition strategy
- Keep active sessions in dedicated `sessions_active` for low-latency dashboards.
- Move closed sessions older than N days to `sessions_archive_YYYYMM` export tables in BigQuery.
- Store immutable raw RADIUS packets in Cloud Storage for forensic replay.

---

## 15) RBAC Permission Matrix

| Capability | Admin | Agent | Cashier |
|---|---:|---:|---:|
| Manage plans/speeds | ✅ | ❌ | ❌ |
| Create voucher batches | ✅ | ✅ (scoped) | ✅ (scoped) |
| Void voucher batch | ✅ | ✅ (own scope) | ❌ |
| Manage campaigns | ✅ | ✅ (draft only optional) | ❌ |
| View active sessions | ✅ | ✅ (site scope) | ✅ (site scope) |
| Force disconnect user | ✅ | ✅ (site scope) | ❌ |
| Record top-up/payment | ✅ | ✅ | ✅ |
| Refund/adjust wallet | ✅ | ✅ (with reason) | ❌ |
| Access audit log | ✅ | Read-only scoped | ❌ |
| Manage admin users/roles | ✅ | ❌ | ❌ |

Control recommendations:
- Enforce least privilege with site scoping.
- Require MFA for Admin and Agent roles.
- Optional dual-approval on refunds above threshold.

---

## 16) API Contracts (Examples)

### 16.1 `POST /api/v1/aaa/access-request`
Request:
```json
{
  "username": "VCH-4GX9-22AB",
  "password": "optional",
  "mac": "7C:2A:31:11:AA:09",
  "ip": "10.15.3.44",
  "nasId": "nas-lobby-01",
  "apId": "ap-lobby-3",
  "calledStationId": "AA-BB-CC-DD-EE-FF",
  "timestamp": "2026-02-10T10:11:12Z"
}
```

Success response:
```json
{
  "decision": "ACCEPT",
  "sessionTimeoutSec": 3600,
  "idleTimeoutSec": 300,
  "rateLimit": { "downKbps": 5120, "upKbps": 2048 },
  "quota": { "remainingMb": 1024 },
  "disconnectOnExhaust": true,
  "contextId": "ctx_01JABC..."
}
```

Reject response:
```json
{
  "decision": "REJECT",
  "reasonCode": "PLAN_EXPIRED",
  "message": "Plan validity has ended"
}
```

### 16.2 `POST /api/v1/orders/preview`
- Returns line items (`base_price`, `discounts`, `bonus_data`, `tax`, `final_total`) and campaign IDs applied.

### 16.3 `GET /api/v1/admin/sessions/active`
- Supports filters: `siteId`, `planId`, `search`, `page`, `limit`.
- Returns deterministic sort by latest activity for stable dashboards.

---

## 17) Security and Fraud Playbook

### 17.1 Abuse scenarios and controls
1. **Voucher brute force**
   - Per-IP + per-device attempt limits
   - Progressive backoff + CAPTCHA after threshold
2. **Credential sharing / oversubscription**
   - Strict concurrent session limits
   - Device binding options by plan tier
3. **Referral farming**
   - Delay reward release until minimum paid usage met
   - Graph anomaly detection on shared devices/payment methods
4. **Admin abuse**
   - Immutable audit logs
   - Alert on sensitive actions outside business hours

### 17.2 Operational guardrails
- Every financial mutation must have `request_id` (idempotency).
- All timestamps stored as UTC.
- All quotas handled in integer units (seconds, bytes, cents).
- Never rely on client clocks for billing decisions.

---

## 18) Go-live Acceptance Criteria (Expanded)
- Auth success rate >= 99.95% under peak test.
- Realtime dashboard delay <= 10 seconds for active sessions.
- CoA disconnect success >= 99% for supported NAS vendors.
- Zero negative wallet balances (unless explicit controlled credit mode).
- Campaign engine deterministic replay test passes for 1000+ scenarios.
- Audit trail coverage: 100% of admin mutation endpoints.

