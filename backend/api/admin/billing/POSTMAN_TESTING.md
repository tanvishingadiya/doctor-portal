# Admin Billing API testing guide

Base URL: `http://localhost:<port>/api/admin/billing`. Every route requires `Authorization: Bearer <admin-access-token>` and role `Admin`. Missing or invalid tokens should return `401`; valid Patient or Doctor tokens should return `403`.

List routes accept `page` (default 1), `limit` (default 25, max 100), `search`, `status`, paired `from`/`to` dates, `sort_by`, and `sort_order`. Exports return the complete filtered set as CSV. Financial amounts are represented as integer minor units for mutation requests and currency major-unit strings in provider summaries.

| Method | Endpoint | Expected |
| --- | --- | --- |
| GET | `/transactions?page=1&limit=25` | 200 transaction list |
| GET | `/transactions/export?status=Paid` | 200 CSV attachment |
| GET | `/transactions/AP-1`, `/transactions/PAY-1`, or `/transactions/INV-1` | 200 transaction, or 404 |
| GET | `/transactions/INV-1/invoice-logs` | 200 persisted events in chronological order; empty if none exist |
| GET | `/payouts?page=1&limit=25&currency=INR` | 200 provider summary, including available and reserved amounts |
| GET | `/payouts/export?currency=INR` | 200 CSV attachment |
| GET | `/payouts/1-INR` | 200 provider/currency summary and payout history, or 404 |
| POST | `/payouts/1-INR/trigger` | 201 creates an internal pending request, or 200 for an idempotent replay |
| GET | `/payout-requests/1` | 200 request, invoice allocations and audit events |
| PATCH | `/payout-requests/1/status` | Move `pending` to `processing` or verified `failed` |
| POST | `/payout-requests/1/confirm-settlement` | Record a settlement independently verified by the Admin |
| GET | `/claims?page=1&limit=25` | 200 Admin-registered claims plus read-only legacy doctor invoice claim statuses |
| GET | `/claims/export` | 200 CSV attachment |
| POST | `/claims` | 201 explicitly registered claim based on insurer evidence |
| GET | `/claims/IC-1` | 200 Admin claim detail, settlement history and audit events |
| PATCH | `/claims/IC-1/status` | Review an Admin claim as `approved` or `rejected` |
| POST | `/claims/IC-1/trigger-payout` | 201 internal settlement request; no transfer is initiated |
| GET | `/insurance-settlements/1` | 200 settlement request and audit events |
| PATCH | `/insurance-settlements/1/status` | Move `pending` to `processing` or mark a verified failure |
| POST | `/insurance-settlements/1/confirm-settlement` | Record verified external settlement reference |

## Provider payout flow

The trigger endpoint creates an internal request only. It does not transfer money. `Idempotency-Key` is required and must be 8–120 characters. Use the provider row ID (provider ID and currency) and provide a positive `amount_minor` no greater than the available paid earnings.

Admin payout eligibility uses `doctor_invoices` rows with `status = paid`, `payment_source = online_payment`, a positive stored `net_earnings_minor`, and no settled payout fields. Insurance, `cash_offline`, and `self_pay` are excluded because this codebase does not prove those funds are held by the platform for disbursement. Earnings are never recalculated. Available pending earnings equal eligible net earnings less pending/processing reservations and settled allocation amounts. Provider and currency are always grouped separately.

```http
POST /api/admin/billing/payouts/1-INR/trigger
Authorization: Bearer <admin-access-token>
Idempotency-Key: provider-1-request-20261217
Content-Type: application/json
```

```json
{
  "currency": "INR",
  "amount_minor": 42000
}
```

For INR, `42000` means ₹420. The response has status `pending`, an allocation list keyed to `doctor_invoices.id`, and an audit event. Repeating the same key and payload returns the same request; reusing the key with different values returns `409`.

Mark a request as processing:

```http
PATCH /api/admin/billing/payout-requests/1/status
Authorization: Bearer <admin-access-token>
Content-Type: application/json
```

```json
{ "status": "processing" }
```

To release its reservation, use `{"status":"failed","failure_reason":"Transfer was confirmed not to have completed"}` only after verifying no transfer occurred or that funds were returned. Failed allocations no longer reduce available earnings; retry with a new idempotency key.

After independently confirming the actual bank/processor settlement, record it:

```http
POST /api/admin/billing/payout-requests/1/confirm-settlement
Authorization: Bearer <admin-access-token>
Content-Type: application/json
```

```json
{
  "settlement_reference": "BANK-TRANSFER-REFERENCE",
  "verification_note": "Matched against the bank settlement statement on 2026-12-17"
}
```

This records an Admin attestation; the API has no bank gateway and cannot independently verify the reference. It refuses duplicate references and invalid status transitions. It updates `doctor_invoices.payout_status` to `settled` only when settled allocations for an invoice exactly cover its `net_earnings_minor`. Partial allocations leave the invoice pending. A changed or no-longer-eligible invoice is not marked settled.

The Doctor Billing list and summary do not calculate reserved or available payouts. Its summary uses `total_minor`/`fee_minor`; invoice detail returns `doctor_invoices.*`, so it reads updated `payout_status`, `payout_at`, and `settlement_reference` after a fully settled Admin payout. No Doctor Portal change is needed for the Admin reservation ledger or full-settlement fields.

## Validation and concurrency scenarios

- Invalid provider/request IDs, malformed currency, non-integer or non-positive `amount_minor`, missing idempotency key, or invalid body fields should return `400`.
- Requested amounts greater than available earnings should return `409`; the request should not create partial allocations.
- Test same idempotency key/same payload (replay), same key/different payload (`409`), and concurrent different keys against the same provider/invoices. Row locks must keep total reserved plus settled allocations within each invoice's net earnings.
- Test `pending → processing`, `pending → failed`, `processing → failed`, and `processing → settled`; reject terminal-state changes and `pending → settled`.
- Duplicate settlement references and missing settlement reference/verification note should fail. Invoice payout status must remain pending after a partial allocation and change to settled only after full verified allocation coverage.
- Test failed payout release and a retry with a new idempotency key.
- Test pagination, search, currency filters, date ranges, CSV formula injection, and unauthorized Patient/Doctor access.

## Invoice event integration and migrations

Invoice event responses include `event`, `timestamp`, `status`, `invoice_id`, `transactionId`, and `actor_user_id`. Patient Billing and Appointment code can append an event using `recordInvoiceEvent({ invoice_id, event, status, related_transaction_id, actor_user_id }, trx)`, passing their current Knex transaction. No historical events are generated.

### Insurance claim flow

Legacy `/claims` rows come from `doctor_invoices` where `payment_source = insurance` and `claim_status` is populated. Those rows contain no claim amount, external claim number, insurance policy or patient invoice foreign key, so they are listed as read-only and cannot be settled. Admin-created claims are stored separately and appear with `IC-<id>` identifiers.

Register a claim only after independently reviewing insurer documentation. `patient_invoice_id` must point to an invoice with `insurance_applied`, the supplied `insurance_id` must be the same policy linked from that invoice and owned by the same user, and the policy must have been active on the invoice date. `claim_amount_minor` is the amount from the verified external claim record; it must be positive and within the linked invoice's `covered_amount`, and registered claims may not cumulatively exceed that amount. The `verification_reference` and note record the Admin's evidence check. The system does not create claims from policies or infer provider relationships. To designate a doctor as beneficiary, an Admin must explicitly link a matching-patient insurance `doctor_invoice`; this relationship is an attested mapping because no source FK connects it to the patient invoice.

```http
POST /api/admin/billing/claims
Authorization: Bearer <admin-access-token>
Content-Type: application/json
```

```json
{
  "claim_number": "INSURER-CLAIM-REFERENCE",
  "patient_invoice_id": 10,
  "insurance_id": 4,
  "doctor_invoice_id": null,
  "beneficiary_type": "patient",
  "claim_amount_minor": 125000,
  "verification_reference": "INSURER-PORTAL-CASE-REF",
  "verification_note": "Claim and beneficiary matched against insurer documentation"
}
```

Claims start `in_progress`. Use PATCH with an external verification reference and note to approve or reject. Only approved claims can have a settlement request. The trigger endpoint accepts optional positive `amount_minor` (defaults to the remaining claim amount) and requires an `Idempotency-Key`. Outstanding pending/processing requests reserve claim value; failed requests release it. Move a request to `processing` only when the real-world process has started. Confirm settlement only after independently verifying it, with a unique external settlement reference and note. Confirmation records the Admin attestation; it does not send money or update Doctor/Patient Portal data.

The `covered_amount` field is used as a ceiling and link check, but the existing Patient Billing workflow accepts it from the patient-side invoice request and there is no insurer adjudication record in the source schema. Therefore an Admin must verify the external claim evidence and amount before registration; a source invoice alone is not proof of an insurer-approved claim.

After review, apply the new migrations individually from the `backend` directory, in this order:

```text
npx knex migrate:up 20261218120000_create_admin_billing_invoice_events.js --knexfile knex_db/knexfile.js
npx knex migrate:up 20261218130000_create_admin_provider_payout_tables.js --knexfile knex_db/knexfile.js
npx knex migrate:up 20261218140000_create_admin_insurance_claims.js --knexfile knex_db/knexfile.js
```

No migrations, Postman requests, or financial mutations have been executed in this checkout. These scenarios are a manual test plan, not a claim of database-backed verification.
