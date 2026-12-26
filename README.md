# OrgPortal

Shared primary-account identity is enabled in the local deployment. Production
remains behind a disabled feature flag pending its separate cutover.
The plan uses `orgportal.cc` for the portal and `id.orgportal.cc` for isolated
identity pages, account settings and OAuth. The local deployment mirrors that
boundary at `https://localhost:8443` and `https://id.localhost:8443`. The production
configuration still requires a separate cutover. See the
[migration plan](../PIdP/docs/shared-orgportal-identity.md).


## Privacy, support and data lifecycle

Publisher: Julian Coy. Support and deletion requests: **julian@codecollective.us**.
OrgPortal is currently FOSS with no in-app purchases.

- [Retention and deletion policy](docs/privacy/RETENTION_AND_DELETION.md): user-facing rules and retention periods.
- [Operations for humans and agents](docs/privacy/OPERATIONS.md): verification, deletion, backups and known enforcement gaps.


OrgPortal is the shared organization and community application used by
CodeCollective and groups such as MedTech. `web/` owns the portal UI;
the organization, governance, and chat services own their domain workflows.
PIdP is a separate identity provider maintained in the sibling `../pidp`
checkout, not a vendored service in this repository.

OrgPortal is the neutral platform at https://orgportal.cc/. Its homepage and
community directory are independent of the Code Collective group. Communities
retain their own branding, memberships, roles, and Timebank ledgers. All groups use one OrgPortal login application and account identity. Hosting remains on the
`codecollective-site` Worker; Code Collective remains at `https://codecollective.us/p/`.
See [platform operations](docs/deployment/ORGPORTAL_PLATFORM.md).

See [group identity and custom domains](docs/requirements/GROUP_IDENTITY.md) for the access model and release requirements.

## Account and Service Boundaries

These are ownership rules, not a claim that all migration work is complete.

| Capability | Source of truth and implementation owner |
| --- | --- |
| Credentials, social sign-in, identity verification, recovery, authentication sessions, and account security | PIdP |
| Stable identity subjects, core identity profile/avatar, and linked login providers | PIdP |
| OAuth client registration, PKCE, connected-app consent, tokens, refresh, and grant revocation | PIdP |
| Organizations, membership, invitations, roles, and domain authorization | OrgPortal |
| Member directories, organization-specific profiles/preferences, governance, chat, and event administration | OrgPortal |
| Personal calendar and event workflows, including event galleries | OrgPortal, using existing PIdP provider-credential/calendar interfaces where applicable |
| Group homepage branding, custom domains, navigation, and post-login routing | OrgPortal |
| Medical datasets, taxonomy/strategy analysis, and public medical event presentation | MedTech |

Reusable account and security screens belong in PIdP. Portal account pages may
compose domain settings and link to PIdP-managed identity settings, but must not
implement another credential store, provider callback, recovery flow, or token
issuer. A branded portal sign-in entry point is appropriate; duplicating the
authentication implementation is not. Identity-profile edits use PIdP interfaces;
membership-profile edits stay in OrgPortal.

For MCP, the intended flow is: client -> PIdP authorization -> existing account
sign-in -> explicit PIdP consent -> client callback -> OrgPortal tools. Preserve
the requesting group homepage and the single OrgPortal account through sign-in. Never silently
substitute PIdP owner login for a portal website-user account. Portal sessions
and issuer sessions are not automatically interchangeable across domains; any
handoff must be validated and preserve OAuth state, exact redirects, and PKCE.

PIdP authenticates an identity and limits delegated scopes. OrgPortal independently
checks the mapped identity, current membership, domain permissions, and required
preview/apply receipts on each operation. OAuth consent does not create membership
or administrator access. Never infer privileged identity mappings from email.
Event gallery objects and metadata remain OrgPortal-owned, not identity assets.

The `/users/mcp-connect` route reuses the existing portal login and explicitly
confirms the account. PIdP exchanges its one-use, browser-bound handoff for a
resource-bound MCP browser session and then hosts consent. Configure the resource
mapping in PIdP; do not accept a client-supplied issuer or portal destination.
Move reusable account UI upstream incrementally while preserving existing
subjects and sessions, with integration tests before switching routes.

OrgPortal frontend and API releases are owned by this repository; see [release operations](docs/deployment/RELEASE.md). PIdP is released
separately, with equivalent account/OAuth behavior in Python and serverless.
MedTech deployment must not deploy either shared service.

See [architecture](ARCHITECTURE.md), [account authorization](../pidp/docs/account-oauth.md),
and [event uploads](docs/deployment/EVENT_UPLOADS.md).

## Historical Project Context

The ballot-sign material below records the original civic project context. Its
placeholder status statements do not describe the current OrgPortal platform.


## Intent Statement

This project exists to **build a production-grade, open-source platform** that improves how ballot initiatives are discovered, signed, and securely recorded in Washington, DC.

This repository is currently a placeholder only because the initial project team has not yet met. The intent is not exploratory tinkering or a speculative prototype. The intent is to do the serious legal, technical, and civic work required to design, validate, and implement a system that can operate within DC election law and earn public trust.

---

## Overview

This repository hosts an open-source civic technology project focused on modernizing the ballot initiative signing process in Washington, DC.

Today, ballot initiative campaigns rely heavily on door-to-door canvassing to collect signatures. While legally valid, this approach is inefficient, costly in volunteer time, and often uncomfortable for residents. Awareness of active ballot initiatives is also limited.

This project aims to address those challenges by creating a secure, accessible, and legally compliant digital platform that:

- Helps residents **discover active ballot initiatives**
- Enables eligible residents to **find and sign initiatives through a trusted digital workflow**
- **Securely records and maintains signature data** in alignment with DC election requirements

---

## Project Status

- The initial project team has **not yet convened**
- No architectural or technical decisions have been made
- Early work will begin at Civic Tech DC meetings in January
- Initial efforts will focus on:
  - Legal feasibility and requirements
  - System architecture and security considerations
  - Review of existing open-source ballot initiative platforms

This README will evolve as the project takes shape.

## Project docs

- Architecture contract: `ARCHITECTURE.md`
- Route contract: `ROUTES.md`
- Architecture recommendations: `docs/architecture/ARCHITECTURE_RECOMMENDATIONS.md`
- Frontend mockup recommendations: `docs/mockups/FRONTEND_MOCKUP_RECOMMENDATIONS.md`
- AWS deployment (static demo): `docs/deployment/AWS_DEPLOYMENT.md`
- Cloudflare + PIdP deployment: `docs/deployment/CLOUDFLARE_PIDP_DEPLOYMENT.md`
- Shared event providers and ChatGPT MCP setup: `docs/deployment/EVENTS_MCP.md`

---

## How to Get Involved

This is a multidisciplinary civic effort. We welcome contributors with backgrounds in:

- Software engineering (frontend, backend, security, infrastructure)
- UX and accessibility design
- Election law and public policy
- Civic engagement and campaign operations

**To get involved:**
- Join the `#ballot-sign` Slack channel in the Civic Tech DC Slack
- Introduce yourself and share what you’d like to contribute or learn

---

## Guiding Principles

- **Legitimacy first** — legal compliance is a core requirement
- **Security and auditability by design**
- **Accessibility for residents**
- **Transparency in process and governance**
- **Open source, open collaboration**

Ballot initiative signatures are not fully private by law. Any system built by this project will reflect that reality clearly and responsibly.

---

## Relationship to Civic Tech DC

This project is being developed within the Civic Tech DC community. It is not a closed startup and not a casual experiment. It is an open, serious attempt to build civic infrastructure that could meaningfully improve democratic participation in DC.

---

## Call to Action

If you’re interested in helping build this platform:

👉 Join the `#ballot-sign` Slack channel in Civic Tech DC and introduce yourself.


## Local browser validation

`run.py` also enables automatic local transactional-journal sync every minute
using your existing Cloudflare operator login. For setup without restarting,
run `python3 scripts/setup-journal-sync.py`. See
[journal operations](docs/deployment/CHANGE_JOURNAL.md) for requirements and status.

Local startup registers the configured portal application in the local PIdP
database automatically. Repeat starts preserve the existing registration and
accounts. This requires the sibling PIdP checkout's
`scripts/register_local_portal.py`; its registration owner is inactive and
grants no sign-in or organization privileges.

The development containers retain separate npm download-cache volumes across
restarts and install from their lockfiles with `--prefer-offline`. This avoids
downloading the Worker runtimes again on every restart. Service readiness allows
a 900-second polling window by default; set `ORGPORTAL_LOCAL_SERVICE_TIMEOUT`
to 30–3600 seconds for a different window. These caches are separate from
application databases and user-data volumes.

`run.py` starts the portal, org worker, chat worker, and sibling PIdP on the
local Docker network. Chat and org share local D1 storage for the contact
directory. The HTTPS gateway serves the app and API/WebSocket routes at
`https://localhost:8443`; local chat does not use the production chat worker.

With the local deployment running, execute desktop and mobile browser checks:

```bash
npm --prefix web run test:e2e:local
```

`ORGPORTAL_LOCAL_SITE_HOST` selects a tenant hostname from the local org
database (for example `lifetech.fyi`) while keeping browser and authentication
traffic on localhost. The default is the Code Collective tenant.

`PLAYWRIGHT_BASE_URL` can select another localhost gateway port.
`PLAYWRIGHT_CHROMIUM_EXECUTABLE` can select a Chromium executable (the default
is `/usr/bin/google-chrome`). The local configuration accepts the development
TLS certificate and does not launch another Vite server. Most browser scenarios
use API fixtures; real login and session checks use the local PIdP test account.

For the real onboarding click-through (registration, local email verification,
required steps, month availability, reload persistence, and mobile layout):

```bash
ORGPORTAL_LOCAL_SITE_HOST=lifetech.fyi python run.py bmoremedtech- bmoremedtech
docker exec bmoremedtech-org node_modules/.bin/wrangler d1 execute org --local --file test/fixtures/local-onboarding.sql
python web/scripts/test-local-onboarding.py
```

The SQL file seeds a local onboarding-enabled tenant without replacing existing
tenants. All onboarding reads and writes use the real local APIs.
The test requires Playwright for Python and Chrome. It uses PIdP's API to create
and authenticate a fresh test identity, then clicks through the onboarding UI.
Keep `PIDP_EMAIL_VERIFICATION_DELIVERY=log`; the test reads only the fresh
account's verification link from the local container log without printing it.
For a different stack prefix, set `ONBOARDING_PIDP_CONTAINER`; for a different
gateway port, set `PLAYWRIGHT_BASE_URL` to the same local origin used by the
launcher. The test checks trusted origins and the tenant's onboarding setting
before creating the account. Screenshots are saved in `.local/session-test/`.

## Organization support and the master transaction record

Every organization page includes descendants (direct recipients and organizations
reached through recipients), supporters, and public evidence records. Descendants
are derived from `organization_support_records`; relationships confer no
ownership, membership, or permissions. Cycles are supported without repeating the
starting organization. Program terms, portfolio/co-investment aggregates, and
institutional affiliation remain contextual records rather than proof of support
to a named recipient. Unknown endpoints remain labels, not invented organizations.

`master_transaction_records` unifies the internal payment ledger and documented
external monetary/nonmonetary support. Economic operations reads
`GET /api/transactions/master?limit=50&offset=0`; the legacy payment APIs and money
supply calculations continue to read the settlement ledger. Recording support
never sends money or changes account balances. Monetary amounts keep their
currency; nonmonetary contributions keep quantity and unit. Unknown amounts stay
null, and overlapping source reports are not totaled. The master view orders by
recording time and retains the original date or period separately.

`GET /api/network/orgs/public/:slug/support` exposes descendants, direct
supporters, and up to 500 evidence records. Management writes use
`POST /api/network/orgs/:organizationId/support/record` or `/support/void`.
Request a preview (`confirm: false`), inspect it, then resubmit the same changes
with `confirm: true` and its `previewId`. Both API and MCP recheck live organization
management permissions and require a matching, actor-bound, expiring, one-use
receipt. Voiding keeps the record, correction reason, and audit history.
MCP exposes list, preview/apply support, and preview/apply void tools under the
existing `org:portal.read` and `org:portal.write` scopes.

Migration `0057` adds the records and master view. Migration `0058` imports the
already-public October 1, 2026 LifeTech Associates snapshot from
`../bmoremedtech/assets/data/ecosystem.json`: 69 distinct organizations and 51
records, preserving matched financing/network evidence once, source rows, period,
amount semantics, and unresolved scopes. Funds and programs retain separate
identities. No raw spreadsheet contacts, account mappings, or memberships are
imported. The import generator is
`node org-worker/scripts/build-ecosystem-support.mjs [snapshot.json] [output.sql]`;
use a new migration file for later snapshots instead of rewriting an applied
migration. OrgPortal releases use its independent release workflow.

### Public evidence registration and event enrichment

Authenticated operators can register an **unclaimed** public directory record via
`POST /api/network/orgs/registry` with `name`, `description`, `sourceUrl`, optional
`website`/`city`, and `tags`. This differs from creating an organization owned by
the signed-in account: registration creates no ownership or membership.

`POST /api/network/events/:eventId/enrichment` accepts `sourceUrl` and a strict
`changes` object containing `description`, `ends_at`, `location`, `image_url`, or
`host_org_id`. It checks existing and proposed host management permission;
unclaimed events require an operator. Enrichment updates public metadata only.
Both endpoints require a reviewed `confirm: false` preview followed by the same
request with `confirm: true` and its actor-bound, expiring, one-use `previewId`.
Changes are audited; intervening event edits invalidate the preview. Unknown
organization locations and websites remain null.

### Superadmin ownership transfers

PIdP superadmins can transfer an organization's ownership to an existing active
member using `POST /api/network/orgs/:organizationId/ownership/transfer/preview`
and `/apply`, or the `preview_organization_ownership_transfer` and
`apply_organization_ownership_transfer` MCP tools. Supply the stable `userId` and
a reason; apply also requires `confirm: true` and the unchanged one-use
`previewId`. Authority is rechecked through live PIdP authentication. Organization
owners and administrators cannot use this override. The recipient becomes owner
with full organization management access; the previous owner becomes a member.
Other memberships and portal settings remain unchanged. The atomic transaction
retains ownership history, resolves reviewed open challenges, and records the
actor, recipient, previous owner, reason and receipt in the existing audit store.

### Onboarding identity and persistence

PIdP owns identity linking and the shared personal profile. Its authenticated
`GET /auth/me` response supplies `id = canonical_user_id`, `account_id`, and
`account_subject`; incomplete identity responses are rejected. Browser and MCP
organization authorization use the verified canonical person and live OrgPortal
memberships. OAuth subjects and website credential namespaces remain unchanged.

Onboarding completion and acknowledgements persist in `onboarding_enrollments`
by tenant and canonical person. Existing source-account progress is combined on
the next onboarding or task-queue read. Availability keeps the newest saved
observation for each slot. Duplicate memberships and tasks can be consolidated
through `/api/identity-membership/:organizationId/preview` and `/apply`, after
PIdP verifies the linked account and OrgPortal verifies management authority.
The one-use preview preserves completed work and records an audit event.

Apply PIdP migration 0010 and release PIdP first, then deploy the OrgPortal Worker
through the OrgPortal release workflow. Account linking requires authentication to both accounts;
email matching never establishes identity or authority.

Organization managers can configure onboarding through
`POST /api/onboarding/settings/preview` and `/apply` with `enabled`, followed by
the matching `previewId` and `confirm: true`. These operations preserve all other
tenant settings and write an audit event. Saving a slug portal retains attached
custom domains and existing onboarding preferences.

## Organization ecosystem network

The shared `/ecosystem/network` page includes sourced organization relationships, funding evidence, and event-history search. It is public and uses the common portal navigation. CodeCollective serves it at `/p/ecosystem/network`; tenant sites serve it at `/ecosystem/network`. LifeTech keeps its static directory and consumes these shared snapshots.

From `web`, run `npm run test:ecosystem` for evidence and layout checks, `npm run sync:ecosystem` to refresh public workbook/API evidence, and `npm run build:ecosystem-history` to rebuild the event archive from sibling CodeCollective (or `CODECOLLECTIVE_DIR`). See [the data guide](docs/ecosystem-network-data.md). These commands produce public read snapshots; organization writes continue through the authorized API preview/apply flow.

### Quick local sign-in

The workspace parent directory now has the main startup command:

```sh
./run.py                       # Start/restart the shared local Docker stack
./run.py --login admin          # Start it and open a local administrator session
```

Run these from `Organization/`. The launcher delegates to this repository's
`run.py`, reuses the existing LifeTech Docker network and volume namespace, and
preserves local accounts, newsletters, replica storage and developer-admin setup.
The default portal URL is `https://localhost:8443/`; `--port` selects another port.
For startup diagnostics, use `./run.py --help`.
The launcher registers its configured local gateway origins with PIdP SSO,
allowing `/auth/callback` returns without relying on production portal registrations.
Run `node web/scripts/test-local-sso-registration.mjs` to check the local handoff.
For actual password-form, profile, reload and logout checks with the established
local bot fixtures, run `node web/scripts/check-local-login-clickthrough.mjs`.
It provisions separate unprivileged local member fixtures and never links primary
identities automatically or injects authentication cookies.

Local Google sign-in needs real `PIDP_GOOGLE_CLIENT_ID` and
`PIDP_GOOGLE_CLIENT_SECRET` in the private sibling `PIdP/.env.pidp` file (or the
launcher's environment). The OAuth client must register
`https://localhost:8443/pidp/auth/google/callback` as an authorized redirect URI.
Restart the local identity service after changing environment credentials.
Example credentials from `pidp_editme.py` do not enable a provider.

With the local Docker deployment running, open restricted local features without
entering a password:

```sh
./local-portal                  # Resume the localhost stack; open the network as local admin
./local-login                   # Local portal member; opens research
./local-login --admin           # Local system administrator; opens /admin
./local-login --admin --next /ecosystem/network/3d
```

Stopped portal services resume automatically in dependency order without rebuilding
or replacing their data. `--no-start` instead requires a running stack. First-time
setup still uses `../run.py --login admin`.

The helper checks the local Docker socket, loopback-only published ports, gateway,
and its identity/database Docker containers,
creates a persistent synthetic account, and opens a short-lived, one-use localhost
link in your normal browser. The link installs a normal secure, HTTP-only session
cookie; session tokens are never placed in URLs or written to disk. The session
lasts up to eight hours. Use `--no-open` to copy the link into another browser.
An ordinary logout removes the session; rerun the command whenever needed.

Administrator setup explicitly allowlists the synthetic local admin ID in the
local PIdP container. The first admin use briefly restarts that identity container,
preserves its database, volumes, environment and signing keys, and retains the
stopped original for rollback. `.local/developer-admins.json` preserves this local
allowlist when `run.py` restarts the stack. Member mode retains a website-user
namespace; administrator mode uses the explicitly requested system-admin context.
Neither mode changes production authentication, membership or credentials. The
organization replica remains read-only; writable fixture testing still uses an
isolated deployment with `ORGPORTAL_ORGANIZATION_REPLICA_SOURCE=''`.

For another local stack, supply its matching origin and identity container:
`./local-login --base https://localhost:8444 --container deism-identity-api`.
The configured PIdP public origin must match that gateway. The gateway must use
`localhost` so the browser can receive its secure host-only cookie over the
loopback handoff. No production endpoint or login-bypass route is added.


For repeatable desktop and Pixel form tests in isolated local Docker, run
`npm --prefix OrgPortal/web run test:forms:docker` from the Organization checkout.
See [common form clickthroughs](docs/FORM_CLICKTHROUGH.md) for setup, coverage and
saved reports.

## OrgPortal CLI and MCP account tools

Run `./orgportal --help` or see [account connections and diagnostics](docs/cli/ACCOUNTS.md)
for `whoami`, `auth status --live`, named connection selection and `doctor`.
The CLI uses the same hosted MCP tools and authorization as other clients.


## Experimental QCash testnet

The finance overview and Send/Receive pages also support a separate experimental
QCash blockchain wallet. Dena keeps its existing ledger. Browser signing, encrypted
backups, network-bound payment QR links and the native gateway are documented in
[the testnet setup guide](docs/finance/QCASH_TESTNET.md). The adapter is disabled
until its gateway URL and exact chain ID are configured; no production deployment
or balance conversion is performed.

### Public profiles and contact sharing

Basic profiles and active organization Personnel memberships are public, including
people who have not created a contact page. Names, saved profile photos, headlines
and biographies do not depend on the contact-sharing switch. Public profile
links resolve by saved slug or stable account ID. Pending invitations still
hide recipient identity, and inactive memberships are omitted. Board entries
continue to require their existing title/description criteria.

The legacy `user_contact_pages.enabled` flag controls contact sharing, not
profile existence. When off, anonymous visitors and other accounts receive no
email, phone, social/website links, additional contact links or imported contact
source metadata. The exact account owner can still edit their saved details.
Explicit field selections, favorite-company sharing, availability and registered
event attendance retain their separate sharing checks. Profile responses use
`Cache-Control: no-store` so owner-only details cannot be cached as public data.

Organization related-event lists include public featured event links whose HTTPS URL exactly matches the organization’s registered source URL (ignoring case and trailing slashes). This includes prize providers and sponsors without assigning host status. Names alone do not establish an association; hosted-only feeds remain restricted to the event host.

Managers can publish an invitation display name in Personnel with the status **Invited**, including after the acceptance link expires. Recipient emails and proposed roles remain private; listing grants no membership, organizer or owner access. Invitation acceptance lasts seven days; history and optional public names expire 90 days after link expiry. Exact system mail archives referenced by live presentations can restore an expired roster entry without sending mail or renewing its link.
