# ServiceMetrik Backend — Mobile Architecture

## 1. Tech Stack

| Category | Technology | Version |
|----------|-----------|---------|
| Runtime | Node.js | LTS |
| Framework | Express | v4 |
| Language | TypeScript | Strict mode |
| ORM | TypeORM | Latest |
| Database | PostgreSQL | Via TypeORM |
| Auth | Firebase Admin SDK | JWT verification |
| File Storage | DigitalOcean Spaces (S3-compatible) | blr1 region |
| Monitoring | Sentry | Production only |
| Logging | Custom Winston logger | With request logging middleware |
| API Docs | Swagger | Dev only |
| Server URL | https://servicemetrik.popularconsult.com | Production |

## 2. High-Level Overview

The backend is a Node.js/Express REST API serving both a web dashboard and the SA mobile app. It handles vehicle lookups, lead generation from external RC data, lead lifecycle management, dent image uploads, leaderboard calculations, and user profile management.

**Request flow:** Mobile App → Express → CORS → Body Parsers → Request Logger → verifyFirebaseUser (JWT) → validateUserScope → validateUserPermissions → requirePlatform(MOBILE) → Route Handler → Controller → Service → TypeORM → PostgreSQL → Response.

**Key responsibilities:** Authenticate mobile users via Firebase JWT, resolve user's organization scope, generate leads automatically from RC API data, manage lead lifecycle, store and serve dent images via DigitalOcean Spaces, compute leaderboard rankings and stats.

## 3. Project Structure

- `src/app.ts` — Express server setup
- `src/config/typeorm.config.ts` — Database connection (PostgreSQL)
- `src/config/env.config.ts` — Environment variables
- `src/config/swagger/` — Swagger API docs setup
- `src/config/sentry/` — Sentry error tracking setup
- `src/routes/index.ts` — Root router (mounts all sub-routers)
- `src/routes/mobile/index.ts` — Mobile router
- `src/routes/mobile/lead.ts` — Lead CRUD + dent upload
- `src/routes/mobile/vehicle.ts` — Vehicle search + odometer
- `src/routes/mobile/profile.ts` — User profile
- `src/routes/mobile/leaderboard.ts` — Leaderboard
- `src/routes/mobile/branch-stats.ts` — Branch stats
- `src/routes/mobile/user-stats.ts` — User stats
- `src/routes/lead.ts` — Web dashboard lead routes
- `src/routes/user.ts` — Web user management
- `src/routes/context.ts` — Web context
- `src/routes/onboarding.ts` — Web onboarding
- `src/routes/external/` — External webhook routes (no auth)
- `src/controllers/mobile/vehicle-leads.ts` — getLeadsByVehicle, getLeadHistory, generateLeadsManually
- `src/controllers/mobile/lead-creation.ts` — createLeads
- `src/controllers/mobile/lead-update.ts` — updateLead
- `src/controllers/mobile/manual-dent-upload.ts` — createManualDentLead, addImagesToLead
- `src/controllers/mobile/vehicle.ts` — search, updateOdometer
- `src/controllers/mobile/profile.ts` — getProfile
- `src/controllers/mobile/leaderboard.ts` — getLeaderboard
- `src/controllers/mobile/branch-stats.ts` — getBranchStats
- `src/controllers/mobile/user-stats.ts` — getUserStats
- `src/services/leads/vehicle-leads.service.ts` — getVehicleLeads, generateLeadsForVehicle
- `src/services/leads/lead-mutation.service.ts` — updateLeadById, updateDentDetailById, createDentDetail
- `src/services/leads/lead-query.service.ts` — Lead queries for web dashboard
- `src/services/leads/lead-creation.service.ts` — createLeads (SA manual creation)
- `src/services/leads/leadHistory.service.ts` — Lead audit trail
- `src/services/leads/leaderboard.service.ts` — Leaderboard CTE SQL
- `src/services/leads/branch-stats.service.ts` — Branch aggregate stats
- `src/services/leads/user-stats.service.ts` — User daily stats
- `src/services/leads/lead.assign.service.ts` — Lead assignment logic
- `src/services/lead-generation/mobile-lead-generator.ts` — Mobile-specific lead generation orchestrator
- `src/services/lead-generation/lead-orchestrator.ts` — General lead orchestration
- `src/services/lead-generation/enrich-vehicle.ts` — Vehicle enrichment from RC data
- `src/services/lead-generation/fetch-vehicle-data.ts` — External RC API calls
- `src/services/lead-generation/get-or-create-vehicle.ts` — Vehicle upsert logic
- `src/services/lead-generation/base/submodule-lead-pipeline.ts` — BaseLeadPipeline (shared creation flow)
- `src/services/lead-generation/sub-modules/create-insurance-lead.ts`
- `src/services/lead-generation/sub-modules/create-emission-lead.ts`
- `src/services/lead-generation/sub-modules/create-fc-lead.ts`
- `src/services/lead-generation/sub-modules/create-battery-lead.ts`
- `src/services/lead-generation/sub-modules/create-extended-warranty-lead.ts`
- `src/services/lead-generation/sub-modules/create-dent-lead.ts`
- `src/services/lead-generation/sub-modules/create-manual-dent-lead.ts`
- `src/services/lead-generation/sub-modules/append-dent-images-to-lead.ts`
- `src/services/vehicles/search.service.ts` — Vehicle search (ILIKE + cursor)
- `src/services/vehicles/vehicle.service.ts` — Vehicle CRUD + odometer
- `src/services/profile.service.ts`
- `src/services/user.service.ts`
- `src/services/webhook.service.ts`
- `src/services/mailer.service.ts`
- `src/services/notifications/` — WhatsApp notifications
- `src/entities/` — TypeORM entities (39 total: Lead, Dent, DentImage, DentDetail, Insurance, Emission, FC, Battery, ExtendedWarranty, Vehicle, Branch, Organization, User, Module, SubModule, LeadHistory, LeadPic, Owner, etc.)
- `src/middlewares/verifyFirebaseUser.ts` — JWT verification + user lookup
- `src/middlewares/userScopeValidation.ts` — Entity scope resolution
- `src/middlewares/validateUserPermissions.ts` — RBAC permission check
- `src/middlewares/requirePlatform.ts` — Platform guard (WEB/MOBILE)
- `src/middlewares/uploadMiddleware.ts` — Multer config (memory, images only, max 16)
- `src/middlewares/requestValidation.ts` — Zod schema validation wrapper
- `src/enums.ts` — LeadStatus, LeadType, EntityType, Platform, etc.
- `src/factories/entity/` — EntityFactory pattern for scope-based access
- `src/validation-schemas/mobile/lead-creation.ts` — createLeadsSchema
- `src/validation-schemas/mobile/lead-update.ts` — updateMobileLeadSchema
- `src/jobs/` — Background job event listeners
- `src/cron/leadStatusOrchestrator.ts` — Auto lead status updates
- `src/cron/batteryStatusOrchestrator.ts` — Battery yearly checks
- `src/utils/spaces-upload.ts` — DigitalOcean Spaces upload service
- `src/utils/error-handler.ts` — AppError class + global error handler
- `src/utils/logger.ts` — Winston logger
- `src/utils/get-service.ts` — Service factory (dependency injection)

## 4. Server Setup (`src/app.ts`)

The server initializes Express with CORS, body parsers (JSON + URL-encoded with rawBody for webhooks), and request logging middleware. It mounts Swagger docs at `/api-docs` (dev only), health check at `/health`, protected API routes at `/api` (behind verifyFirebaseUser), and external webhook routes at `/external` (no auth). On startup, it initializes the TypeORM PostgreSQL connection, starts cron jobs (production only), and starts the background job event emitter.

## 5. Route Mounting

**Root router** (`routes/index.ts`): Mounts web routes at `/api/leads`, `/api/users`, `/api/context`, `/api/onboarding` (all with scope + permissions + platform=WEB). Mounts mobile routes at `/api/mobile` (with scope + permissions, no platform guard — platform check is per-route via mobile router).

**Mobile router** (`routes/mobile/index.ts`): Mounts `/leads` (with platform=MOBILE guard), `/vehicles`, `/profile`, `/leaderboard`, `/branch-stats`, `/user-stats`.

## 6. Middleware Chain (Mobile Requests)

Every `/api/mobile/*` request passes through:

1. **verifyFirebaseUser** — Extracts Bearer token from Authorization header, verifies via Firebase Admin SDK, looks up user by email/phone in database, attaches req.user = { id, email }. Returns 401 for missing/invalid token, 404 if user not in system.

2. **validateUserScope** — Reads user's entity_mappers entry. Sets req.user.entity_type (BRANCH/DEALERSHIP/ZONE/ORGANIZATION), req.user.entity_id, req.user.organization_id.

3. **validateUserPermissions** — Loads RBAC role permissions from user_roles → role → role_permissions. Attaches req.user.permissions = { allowed_modules, allowed_submodules, allowed_platforms }.

4. **requirePlatform(MOBILE)** — Checks allowed_platforms includes MOBILE. Admin roles bypass this check.

5. **Route-specific:** Zod schema validation (validateRequestBody/validateRequestQuery) and Multer file upload (uploadMiddleware for dent image endpoints).

## 7. Mobile API Endpoints

All prefixed with `/api/mobile`. Auth required (Firebase JWT + scope + permissions).

### 7.1 Vehicle & Lead Lookup

**GET /leads/by-vehicle/:registration_number** — Fetch vehicle details + current leads with all submodule data. Service: VehicleLeadsService.getVehicleLeads. Finds vehicle by registration, queries leads with entity-scope filter, loads most recent date batch, eagerly loads submodule entities (Insurance, Emission, FC, Dent→DentImage→DentDetail, Battery, ExtendedWarranty), updates opened_by to current user, computes display_badge (recommended/not_recommended/confirmed).

**GET /leads/by-vehicle/:registration_number/history** — Same as above but fetches the previous (second-most-recent) date batch.

**POST /leads/by-vehicle/manual/:registration_number** — Auto-generate leads for a vehicle. Service: VehicleLeadsService.generateLeadsForVehicle → generateMobileLeads → orchestrateLeadGeneration. Flow: find/create vehicle, resolve branch from entity scope, call external RC API (3 retries, exponential backoff), enrich vehicle data, create leads in parallel batches of 2 (Insurance if subscribed with 30-day window, Emission if subscribed with 30-day window, FC if subscribed with 60-day window for vehicles ≥15yr, Battery if years%3===0, ExtendedWarranty if ≤5yr). Each uses BaseLeadPipeline.executeLeadCreation with external dup check, domain guards, branch/module resolution, entity creation, and WhatsApp notification.

### 7.2 Lead CRUD

**POST /leads** — Create leads manually. Validated by createLeadsSchema. Service: LeadCreationService.createLeads. For each lead input: find/create vehicle, resolve branch, look up Module/SubModule, create Lead + submodule entity via raw SQL INSERT. Returns 201 (all success), 207 (partial), 400 (all failed).

**PUT /leads/:id** — Update lead status, notes, follow-up date. Validated by updateMobileLeadSchema. Service: LeadMutationService.updateLeadById. Guards: blocks updates to Converted leads, enforces revenue-only-with-conversion rule. Creates LeadHistory audit record. Sets confirmed_by_sa on Confirmed/Converted.

### 7.3 Dent Image Upload

**POST /leads/manual-dent-upload/:registration_number** — Create new manual dent lead with images. Multer: array("images", 16). Body: directions (JSON string array), notes. Service: createManualDentLead. Flow (in transaction): find/create vehicle, resolve branch, find ClickDent Module + Dent SubModule, create Lead (status=Cold, type=Internal), create Dent (subtype=manual_upload), upload images to Spaces (parallel, /manual_upload/ folder), create DentImage records (has_damage=true). Image naming: {reg}_{direction}_{index}_{timestamp}.jpg.

**POST /leads/:id/dent-images** — Append images to existing dent lead. Multer: array("images", 16). Body: directions (JSON array), hasDamage (optional JSON boolean array, defaults all true). Service: appendDentImagesToLead. Flow: find Lead+Dent+Vehicle+Branch, 404 if not found, 400 if no dent, verify branch access, upload images to Spaces, create DentImage records.

### 7.4 Vehicle Search & Data

**GET /vehicles/search?q=** — License plate autocomplete. Validated by vehicleSearchQuerySchema (q min 3 chars, cursor optional, limit 1-20 default 5). Service: VehicleSearchService.search. ILIKE '%query%' on registration_number, cursor-based pagination, fetches limit+1 to determine hasMore.

**POST /vehicles/odometer** — Store odometer reading. Validated by vehicleOdometerSchema. Service: VehicleService.updateOdometer.

### 7.5 Profile & Stats

**GET /profile** — Service: ProfileService.getProfile(userId). Returns user with organization, userRoles, role relations.

**GET /leaderboard?period=daily|weekly|monthly** — Guard: 403 if entity_type !== BRANCH. Service: LeaderboardService.getLeaderboard. CTE-based SQL computing confirmed_stats (confirmed leads + revenue per SA), qualified_stats, created_stats, opened_stats. LEFT JOINs to all branch SAs, ranks by actual revenue DESC.

**GET /branch-stats?period=daily|weekly|monthly** — Service: BranchStatsService.getBranchStats. Aggregate SQL: ai_captured_leads (source=webhook), sa_captured_leads (source=manual), total_qualified, total_converted, qualified_revenue, converted_revenue.

**GET /user-stats** — Service: UserStatsService.getUserStats(userId). Daily stats: leads_captured, leads_confirmed, leads_opened, leads_qualified, revenue_generated.

## 8. Entity Relationships (Mobile-Relevant)

**Core chain:** Organization → Branch → Lead → Module + SubModule + Vehicle → Owner

**Lead submodule entities (1:1 with Lead):** Insurance (provider, FP/TP dates, policy_no), Emission (expiry_date), FC (expiry_date), Battery (health_status, voltage), ExtendedWarranty (expiry_date, status), Dent (subtype) → DentImage (1:N: image_url, image_direction, has_damage) → DentDetail (1:N: damage_type, severity, location, citation)

**Lead relations:** LeadHistory (1:N, status change audit), LeadPic (1:N, visibility tracking), opened_by → User, confirmed_by_sa → User, assigned_to → User, created_by → User.

**Lead statuses:** Hot, Target, Warm, Cold, Converted, Qualified, Reconnect, Out of Reach, Follow Up, Confirmed, Closed, Lead Lost.

**Display badge logic:** Hot/Qualified/Follow_Up/any damage image → recommended. Confirmed → confirmed. Cold/Warm/others → not_recommended.

## 9. External Service Integrations

| Service | Where | Purpose |
|---------|-------|---------|
| Firebase Admin SDK | verifyFirebaseUser middleware | JWT token verification. Service account credentials in backend .env |
| RC API | services/lead-generation/fetch-vehicle-data.ts | Vehicle registration data (make, model, owner, chassis, engine). 3 retries with exponential backoff |
| DigitalOcean Spaces | utils/spaces-upload.ts | S3-compatible image storage. Bucket: servicemetrik, region: blr1 |
| Sentry | config/sentry/sentry.config.ts | Error monitoring (production only) |
| WhatsApp API | services/notifications/ | Notification on lead creation (if damage detected) |

## 10. Background Jobs & Cron (Production Only)

| Job | Trigger | Purpose |
|-----|---------|---------|
| scheduleLeadStatusUpdate() | Cron | Auto-updates lead statuses based on time rules |
| scheduleBatteryYearlyUpdate() | Cron | Checks battery expiry based on vehicle registration date |
| Inspection processing | Event-driven (eventEmitter) | Processes external inspection webhook data → creates leads |

## 11. Access Control

### Entity Hierarchy

Organization (top level) → Zone (optional) → Dealership (optional) → Branch (leaf — where users and leads live).

Users are mapped to one entity level via entity_mappers table. entity_type + entity_id determine scope: BRANCH → direct branch access, DEALERSHIP → all branches under dealership, ZONE → all branches under zone, ORGANIZATION → all branches in org.

### Factory Pattern

EntityFactory.create(entityType) returns an entity service with appendAccess (adds WHERE clause to scope queries) and verifyUpdateAccess (throws 403 if user cannot modify target branch data).

### RBAC

Roles define allowed_modules, allowed_submodules, allowed_platforms. validateUserPermissions loads these from role_permissions table. requirePlatform(MOBILE) checks allowed_platforms includes MOBILE (admin bypass).

## 12. Improvement Scope

### 12.1 Testing

- **No automated tests exist.** The project has `__tests__/` directory and Jest configured but zero test files. No unit, integration, or API tests.
- **Priority targets:** BaseLeadPipeline (the most complex business logic), VehicleLeadsService.getVehicleLeads (core mobile flow), verifyFirebaseUser middleware (security-critical), EntityFactory.appendAccess (data isolation), SpacesUploadService (external dependency).
- **Recommended approach:** Jest for unit tests, Supertest for API integration tests, TestContainers for PostgreSQL integration tests. Mock Firebase Admin SDK and Spaces in unit tests.
- **Contract testing:** Consider Pact or similar for verifying mobile-backend API contract compatibility.

### 12.2 API Design

- **No rate limiting.** No rate limiter on any endpoint. Mobile apps can hammer the server. Should add express-rate-limit or a gateway-level limiter.
- **No request ID tracing.** No correlation ID across requests. Makes debugging multi-request flows difficult. Should add a request ID middleware (e.g., uuid or cls-rtracer).
- **No pagination on lead list endpoints.** getVehicleLeads returns all leads for a vehicle. For vehicles with long histories, this could be slow. Should add pagination.

### 12.3 Database & Performance

- **No connection pooling configuration.** TypeORM default pool size may not be optimal for production load. Should tune based on traffic patterns.
- **Raw SQL in LeadCreationService.createLeads.** The createSingleLead function uses raw SQL INSERT for submodule entities instead of TypeORM entity manager. This bypasses TypeORM's entity lifecycle hooks and makes the code inconsistent with the rest of the codebase.
- **No database migrations strategy.** TypeORM synchronize may be used in development. Should use proper migrations for production schema changes.

### 12.4 Security

- **No input sanitization beyond Zod.** Request bodies are validated by Zod schemas but not sanitized for SQL injection (TypeORM handles this) or XSS (not relevant for API-only backend). Should add sanitization middleware.
- **No audit logging.** LeadHistory tracks status changes but there's no general audit log for who accessed what data. For compliance, should log all data access.
- **Webhook routes have no authentication.** External routes at `/external` have no auth. If the webhook secret/token is compromised, anyone can create leads. Should add webhook signature verification.
- **No CORS origin validation for mobile.** CORS is configured but mobile apps don't send Origin headers. The cors middleware may be overly permissive.

### 12.5 Observability

- **No structured logging.** Winston logger exists but logs may not be structured (JSON) for easy querying in log aggregators. Should use JSON log format in production.
- **No metrics/monitoring.** No Prometheus metrics, no response time tracking, no error rate monitoring. Should add basic metrics (request count, latency percentiles, error rate).
- **No health check depth.** The /health endpoint returns a simple response. Should check database connectivity, Spaces connectivity, and Firebase connectivity.

### 12.6 Deployment & Operations

- **No blue-green or canary deployments.** Backend deploys are direct replacements. Should implement rolling updates or canary deployments for safer releases.
- **No database backup automation documented.** Should have automated PostgreSQL backups with point-in-time recovery.
- **No secrets management.** Environment variables are in .env files. Should use a secrets manager (AWS Secrets Manager, HashiCorp Vault, or K8s secrets).
- **No feature flags.** New endpoints are deployed immediately. Should use feature flags to gate new functionality.
