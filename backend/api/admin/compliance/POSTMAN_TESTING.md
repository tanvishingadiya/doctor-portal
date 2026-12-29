# Admin Compliance API testing

## Setup

Base URL: `http://localhost:5000/api/admin/compliance` (adjust host/port for the local server).

Every request requires `Authorization: Bearer <Admin access token>` and `Accept: application/json`. All APIs are Admin role guarded. JSON mutation requests use `Content-Type: application/json`.

The endpoints below never create consent records or edit audit history. Consent and audit examples require genuine records from the internal consent writer or actual Compliance actions. Never seed historical consent or audit events.

## Endpoints

| Method and path | Query/body | Success |
|---|---|---|
| `GET /summary` | — | `200` summary counts and previews |
| `GET /licenses` | `page`, `limit` (1–100), `search`, `verificationStatus` (`pending\|verified\|rejected`), `accountStatus` (`active\|pending\|rejected\|suspended\|inactive`), `expiryStatus` (`expired\|expiring_soon\|valid\|missing`) | `200` list and pagination |
| `GET /licenses/:id` | Positive provider `doc_id` | `200`, `404` if absent/deleted |
| `GET /consent-logs` | `page`, `limit`, `patientId`, `providerId`, `status` (`accepted\|declined\|withdrawn\|revoked`), `type` (`telemedicine\|terms\|privacy\|consultation`) | `200` list, including empty list |
| `GET /consent-logs/:id` | Positive consent record ID | `200`, `404` |
| `GET /expiry-tracking` | Same filters as `/licenses` | `200` list and pagination |
| `GET /expiry-tracking/:id` | Positive provider `doc_id` | `200`, `404` |
| `POST /licenses/:id/suspend` | Empty JSON body | `200` only for active provider with expired license; `404` absent/deleted; `409` already suspended/ineligible state or non-expired; `422` missing/invalid expiry |
| `POST /licenses/:id/reminder` | Empty JSON body | `201` reminder record created; `404` absent/deleted; `409` ineligible or reminder in previous rolling 30 days |
| `GET /audit-logs` | `page`, `limit` | `200` list, including empty list |
| `GET /audit-logs/:id` | Positive audit ID | `200`, `404` |

Example license response:

```json
{
  "success": true,
  "message": "License details fetched successfully",
  "data": {
    "doc_id": 7,
    "first_name": "Asha",
    "last_name": "Rao",
    "license_number": null,
    "license_type": null,
    "issuing_authority": null,
    "license_issue_date": null,
    "license_expiry_date": null,
    "medical_license_document_submitted_at": null,
    "verification_status": "pending",
    "account_status": "active",
    "expiry_classification": "missing",
    "days_remaining": null
  }
}
```

Example summary shape:

```json
{
  "success": true,
  "message": "Compliance summary fetched successfully",
  "data": {
    "counts": {
      "expiring_soon": 0,
      "verified_credentials": 0,
      "expired": 0,
      "pending_credentials": 0,
      "missing_expiry_date": 0
    },
    "count_definitions": {
      "categories_overlap": true,
      "credential_counts_use_doctor_verification_status": true,
      "expiry_counts_independent_of_credential_status": true,
      "deleted_providers_excluded": true
    },
    "recent_consents": [],
    "expiry_preview": [],
    "recent_audit_logs": []
  }
}
```

Example paginated response:

```json
{
  "success": true,
  "message": "Licenses fetched successfully",
  "data": [],
  "pagination": { "page": 1, "limit": 10, "total": 0, "totalPages": 1 }
}
```

Example successful reminder response:

```json
{
  "success": true,
  "message": "Renewal reminder recorded",
  "data": { "provider_id": 7, "notification_id": 21, "created_at": "2026-12-18T10:00:00.000Z", "delivered": false }
}
```

## Testing sequence and data requirements

1. On a disposable database, apply the full migration chain. Do not migrate or seed the development database.
2. Test missing token (`401`), a valid non-Admin token (`403`), and a valid Admin token.
3. Create isolated provider fixtures with expiry dates yesterday, today, 30 days ahead, 31 days ahead and null. Also test null license number/type/document, current and replaced medical license document references, and soft deletion.
4. Check summary totals, credential/expiry overlap, search, each filter, pagination and both details APIs. Verify submission timestamp uses only the `provider_documents` row whose file path matches the current `doctor.medical_license_document` reference.
5. Confirm consent and audit reads return empty lists before any genuine events are recorded. Exercise consent list/details only with an actual record written through `recordConsentEvent` in a transaction; withdrawal/revocation must be another event row.
6. Test expired provider suspension, credential verification preservation, ineligible/missing/non-expired provider rejection, repeat suspension and concurrent suspension requests. Verify a single actual audit event and that a callback failure rolls back status.
7. Test reminders for expired/expiring-soon, valid, missing and deleted providers. Verify notification and audit commit together, duplicate requests are serialized, and a failure rolls both back. A `notifications` row is recorded but delivery is not asserted.
8. Verify audit event snapshot fields remain unchanged if the provider's current license data changes; audit update/delete must fail.
9. Run existing Admin Provider and dashboard compatibility checks against the isolated environment. Remove test files and drop the disposable database.

## Rules and integration dependencies

- Expiry classification uses `backend/utils/licenseExpiry.js` and Asia/Kolkata calendar dates: expired before today, expiring soon today through day 30 inclusive, valid day 31 onward, missing for null/invalid. `days_remaining` uses calendar-day arithmetic.
- Credential counts use `doctor.verification_status`; account access is `users.status`. These classifications are independent.
- Consent records are append-only application events, not inferred from appointment/patient flags. The internal writer is exported by `compliance.service.js` for future Patient/Appointment integration; no Admin consent creation route exists.
- PostgreSQL also rejects consent event updates and deletes; withdrawals and revocations are represented by new events.
- Compliance reminder creation inserts into the existing `notifications` table and audit table in one transaction. It does not send email, SMS or push. Doctor Portal consumption of this table remains an integration dependency.
- Provider approval/rejection/upload HTTP operations are not automatically written to Compliance audit logs. Separate integration is required to invoke the reusable transactional audit writer from those existing workflows.
