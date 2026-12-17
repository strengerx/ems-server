# EMS Server

An Express and MongoDB backend for managing employees, departments, consented device enrollment, and activity records. The companion [EMS desktop agent](https://github.com/strengerx/ems-agent) uses a device-specific credential and records application name and duration only.

## Local setup

Copy `.env.example` to `.env`, set `MONGODB_URI` and a distinct private random `JWT_SECRET` of at least 32 characters, and start MongoDB.

```sh
npm ci
npm start
```

Use `/health` for readiness (200 when MongoDB is connected, otherwise 503). It does not disclose internal database or process information.

### Bootstrap an administrator

Public self-registration is disabled. Run `npm run create-admin` with `EMS_ADMIN_EMAIL`, `EMS_ADMIN_PASSWORD` (12–72 bytes) and optionally `EMS_ADMIN_NAME` in a secure launching environment. Do not commit these variables or pass passwords on command lines; remove them after running. Existing accounts are never overwritten or silently promoted.

Log in with `POST /api/auth/login` and send the resulting short-lived admin JWT as `Authorization: Bearer <admin-jwt>`. Role and active status are checked against the current employee record on every protected request.

## API permissions

| Route group | Credential | Access |
| --- | --- | --- |
| `GET /health` | None | Readiness only |
| `POST /api/auth/login` | None | Authenticate a known active account |
| `POST /api/auth/register` | Admin JWT | Create employee account |
| `/api/employees`, `/api/departments` | Admin JWT | Management |
| `POST /api/devices/register` | Admin JWT | Enroll assigned, consented device |
| `POST /api/devices/:id/rotate-token` | Admin JWT | Rotate device secret |
| Device list, detail, update, delete | Admin JWT | Management |
| `GET /api/devices/self`, `POST /api/devices/heartbeat` | Device token | Own device only |
| `POST /api/activities`, `POST /api/activities/bulk` | Device token | Own device and assigned employee only |
| Activity list and detail | Admin JWT | Read records |

Employee account tokens do not grant management access. Device tokens cannot be used as admin credentials and vice versa.

## Enroll an agent

Only enroll a device after explaining the purpose, scope, users with access and data-retention policy, and obtaining informed consent from the employee. The server's `monitoringConsent` flag records an administrative attestation; it cannot independently prove voluntary consent. The companion agent separately requests consent at each foreground launch.

1. Create an active employee account with admin credentials.
2. Call `POST /api/devices/register` as an administrator. Example body:
   ```json
   {
     "employeeId": "REPLACE_WITH_EMPLOYEE_OBJECT_ID",
     "hostname": "Test desktop",
     "username": "consenting-user",
     "ipAddress": "127.0.0.1",
     "macAddress": "REPLACE_WITH_DEVICE_IDENTIFIER",
     "monitoringConsent": true
   }
   ```
3. The response contains `data.device.deviceId`, the database record ID `data.device._id`, and `data.token`. Deliver the device ID and token securely to that device only. The raw 256-bit random credential is displayed only when issued or rotated; the database stores its SHA-256 hash.
4. Configure the agent with `EMS_SERVER_URL`, `EMS_DEVICE_ID`, `EMS_DEVICE_TOKEN`. Use HTTPS outside loopback. Do not reuse the admin JWT or share a device token across devices.

The server derives the employee and device association from the authenticated credential; it rejects mismatching caller-supplied identifiers. Activity writes accept completed app-name/duration records, not window titles, arbitrary descriptions or private details.

### Revocation and migration

Disable a device with `PATCH /api/devices/:id` setting `isActive: false`, or withdraw consent with `monitoringConsent: false`. Both remove its credential. Changing the assigned employee also clears consent and revokes the credential; obtain new consent before re-enabling. Disabling the owning employee denies device requests. Token rotation invalidates the previous token.

Existing device records require an active employee assignment and documented consent, followed by token rotation. The old unauthenticated agent and old JWTs are incompatible. No legacy device credentials are silently trusted. Update server and agent together. Existing activity records are not modified or deleted by this migration.

## Tests

```sh
npm test
```

HTTP regression tests cover anonymous denial, current role checks, disabled accounts, admin/device separation, enrollment, credential hashing, heartbeat identity binding, cross-device/employee activity submission, revocation, token rotation and refusal of window titles. MongoDB model calls are mocked; validate with a disposable real MongoDB instance before deployment.

## Deployment and privacy

This remains a reference project, not a production-ready employee monitoring service. Use TLS, protect database access, restrict secret files, and limit admin privileges. Document employee privacy notices, access audit logging, retention and deletion procedures before processing real information. Existing historical records may contain window titles; review retention and deletion separately rather than automatically erasing records. Login abuse protection, transactional revocation of in-flight activity requests, idempotent activity sync, live integration/load testing, and comprehensive privacy governance remain follow-up work.
