import {federalStores} from './federalStorage';
import { loadDirectoryIdentities } from './directoryIdentity';
import {publicEcosystemRecords,publicEcosystemNativeRecords} from './ecosystemPublic';
import { directoryExcludedAccountIds } from './peopleDirectoryExclusions';
import { eventRecommendationRoutes } from './eventRecommendations';
import { qcashWalletRoutes } from './qcashWalletLinks';
import { qcashRoutes } from './qcash';
import { requestMembership, hasMembershipRequest, membershipRequests, removeMembershipRequest } from './membershipRequests';
import { organizationCandidates } from './organizationCandidates';
import { parseOrganizationThemes } from '../../shared/organizationThemes';
import { supportRoutes } from './supportTickets';
import { organizationPeersRoutes } from './organizationPeers';
import { databaseCostMetrics } from './databaseCost';
import { mcpLiveStatisticsRoutes } from './mcpLiveStatistics';
import { publicMediaObject } from './publicMediaObject';
import { organizationPosterEvents, organizationPosterPages } from './organizationPoster';
import {organizationMemberTitleRoutes} from './organizationMemberTitles';
import {organizationPortalLinks} from './organizationPortalUrls';
import {canonicalOrganizationHref,organizationPagePath,organizationRoutingBase} from '../../shared/organizationUrls';
import {organizationPageStatisticsRoutes} from './organizationPageStatistics';
import { organizationBrandingRoutes } from './organizationBranding';
import {organizationEvidenceGrouping,changeOrganizationEvidenceGrouping,evidenceGroupingHistory} from './organizationEvidenceGroups';
import { organizationRecognitionRoutes } from './organizationRecognition';
import { z } from 'zod'
import { lookupPortalPeople } from './portalPeople'
import { organizationInvitationRoutes, runOrganizationInvitations } from './organizationInvitations';
import { organizationPersonnelRoutes } from './organizationPersonnel'
import { presentationRoutes } from './eventPresentations';
import { runOrganizationDirectoryOperation } from './organizationDirectoryOperations';
import { runOrganizationOperation as runOwnedOrganizationOperation } from './organizationMcp';
import { normalizeOrganizationLinks, readOrganizationLinks } from '../../shared/organizationLinks';
import { publicDataResponse } from './publicDataResponse';
import { websiteObservatoryRoutes, pruneWebsiteObservatory } from './websiteObservatory';
import { visitorStatisticsRoutes } from './visitorStatistics';
import { EventIntegrationError } from './eventPlatforms';
import { bodyLimit } from 'hono/body-limit';
import {publicInitiatives,initiativeAccess,saveInitiative,initiativeHistory} from './interventions';
import { insertOwnedOrganization } from './organizationCreation';
import { posterGallery } from './posterGallery';
import { organizationFollowRoutes, dispatchFollowEventNotifications } from './organizationFollows';
import { compareOrganizationActivity } from './organizationSearchActivity';
import { personalizeSearch, type SearchResults } from './personalSearch';
import { createSearchScorer, rankSearchResults } from './fuzzySearch';

import { profileEvents } from './profileEvents';
import policyPages from './generated/policyPages.json';
import { runRetention } from './retention';
import { listPublicCommunities } from './portalCommunities';
import { profileAvailability } from './profileAvailability';
import { localNewsletterRoutes } from './localNewsletters';
import { newsletterSyncRoutes } from './newsletterSync';
import { replicateChangeJournal } from './changeJournal';
import {onboardingSettingsRoutes} from './onboardingSettings';
import { importFinancing, financingAgencyReport, financingRecipientReport } from './financingRecords';
import { provisionOrganizationChat, provisionPendingOrganizationChats } from './organizationChat';
import { runOrganizationOperation } from './organizationMcp';
import { notificationPreferenceRoutes } from './notificationPreferences';
import { dispatchOrganizationStatusPush, runOrganizationStatusEmail } from './organizationStatusNotifications';
import { runPresentationHostEmail } from './presentationHostNotifications';
import { importOrganizationEvidence } from './organizationEvidenceImport';
import { nextEventSlug, runEventSlugOperation } from './eventSlugs';
import {linkEventSupportRecords} from './eventSupportLinks';
import { organizationSnapshot, replicaStatus, replicateOrganizations, snapshotEtagMatches } from './organizationReplication';
import { memberMeetingRoutes } from './memberMeetings';
import { runEventEnrichmentOperation } from './eventEnrichment';
import { nametagRoutes } from './nametags';
import { calendarCollectionOptions, addCalendarCollections } from './calendarCollections';
import { organizationSupport, publicRelationshipRecords, runSupportOperation } from './organizationSupport';
import { governanceDocumentRoutes, executeDocumentMotion, documentMotionDetail } from './governanceDocuments';
import { photoTagRoutes } from './photoTags';
import { venueVoteRoutes } from './venueVotes';
import { companyVoteRoutes } from './companyVotes';
import { profileFavoriteCompanies, setFavoriteCompaniesSharing } from './profileFavoriteCompanies';
import { venueRankingRoutes } from './venueRankings';
import { venueRoutes, eventVenues, setEventVenues, pastVenueEvents } from './venues';
import { driveCarouselRoutes } from './driveCarousel';
import { userTaskRoutes } from './userTasks';
import { identityMembershipRoutes } from "./identityMembership";
import { onboardingRoutes } from './onboarding';
import { availabilityRoutes } from './availability';
import { timebankNotifications, markTimebankNotificationsRead, dispatchTimebankPush } from './timebankNotifications';
import { importedListings, importedListingImage, importClaimDirectory, requestImportClaim, withdrawImportClaim, reviewImportClaims, resolveImportClaim, claimedImportRecords } from './timebankImports';
import { Hono } from "hono";
import { posterLinkTarget, parsePosterElements, renderEventPoster, posterBackgroundImage, posterGalleryImage, posterLogo, type PosterBackground, type PosterTheme } from "./eventPoster";
import { buildMetadata } from "./generated/buildMetadata";
import { HTTPException } from "hono/http-exception";
import { handleEventMcp, protectedResourceMetadata, eventErrorResponse } from "./eventMcp";
import { syncEverythingRoutes } from './syncEverything';
import { handleEventMediaUpload } from "./eventMediaUpload";
import { handleOrganizationMediaUpload } from "./organizationMediaUpload";
import { checkEventConfiguration } from "./eventConfiguration";
import {
  getTimebankListing, setTimebankUptake, setTimebankListingVote, timebankAnalytics, resolveGroupSite, resolveGroupSiteBySlug, resolveTimebankCommunity, saveTimebankCommunity, setTimebankPhoto, getTimebankPhoto,
  TimebankError, timebankDashboard, publicTimebankOffers, createTimebankListing, updateTimebankListing,
  proposeTimebankExchange, resolveTimebankExchange,
} from "./timebank";
import { consumePushBatch, endpointHash, enqueueUserPush, matrixJobs, normalizeSubscription } from "./push";
import { dispatchPushOutbox } from './pushOutbox';
import {
  LifeInsuranceError,
  insuranceDashboard,
  reportMemberDeath,
  saveInsuranceEnrollment,
} from "./lifeInsurance";
import {
  HealthInsuranceError,
  cancelHealthInsuranceAppointment,
  healthInsuranceDiagnosisBoard,
  healthInsuranceDashboard,
  healthInsuranceProviderDashboard,
  publishHealthInsuranceService,
  requestHealthInsuranceAnalysis,
  scheduleHealthInsuranceAppointment,
  saveHealthInsuranceEnrollment,
  submitHealthInsuranceDiagnosis,
  submitHealthInsuranceClaim,
  validateHealthInsuranceServicePublish,
} from "./healthInsurance";
import {
  OrganizationIamError,
  authorizeOrganization,
  organizationRole,
  submitOrganizationClaim,
  createOwnershipChallenge,
  listAuditEvents,
  listOrganizationMembers,
  listOwnershipChallenges,
  resolveOwnershipChallenge,
  saveOrganizationMember,
  supportOwnershipChallenge,
  withdrawOwnershipChallenge,
  type OrganizationActor,
} from "./organizationIam";

import { type GovernanceAction, type GovernanceService } from "./governanceMcp";

import { eventAttendance } from "./eventRegistrations";
import { emailRoutes } from "./emailRoutes";
import { runEmailDelivery } from "./emailDelivery";
import { subscriptionStatement } from "./emailShared";

type ContactLink = {
  label: string;
  url: string;
};

type EventMediaItem = {
  id: string;
  url: string;
  label: string;
  alt: string;
  kind: "image";
  content_type?: string | null;
  image_key?: string | null;
};

type PidpUser = {
  id: string;
  canonical_user_id?: string;
  account_id?: string;
  account_subject?: string;
  email?: string | null;
  full_name?: string | null;
  avatar_url?: string | null;
  identity_data?: Record<string, unknown> | null;
  is_admin?: boolean;
  is_sysadmin?: boolean;
};

type ContactRow = {
  id: string;
  user_id: string;
  user_email: string | null;
  user_name: string | null;
  slug: string;
  enabled: number;
  headline: string | null;
  bio: string | null;
  photo_url: string | null;
  email_public: string | null;
  phone_public: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  x_url: string | null;
  website_url: string | null;
  links: string;
  source_profile_url: string | null;
  source_profile_imported_at: string | null;
  created_at: string;
  updated_at: string;
};

type ConnectionStatus = "none" | "pending_sent" | "pending_received" | "connected" | "declined";

type ConnectionRow = {
  id: string;
  pair_key: string;
  requester_user_id: string;
  requester_user_name: string | null;
  recipient_user_id: string;
  recipient_user_name: string | null;
  status: "pending" | "accepted" | "declined" | "canceled";
  requested_at: string;
  responded_at: string | null;
  updated_at: string;
};

type NotificationRow = {
  id: string;
  user_id: string;
  type: string;
  actor_user_id: string | null;
  actor_user_name: string | null;
  entity_id: string | null;
  title: string;
  body: string | null;
  status: "unread" | "read";
  created_at: string;
  read_at: string | null;
};

type OrganizationRow = {
  links_json?: string | null;
  id: string;
  name: string;
  slug: string;
  description: string | null;
  source_url: string | null;
  image_url: string | null;
  media_json?: string | null;
  tags: string;
  city: string | null;
  created_at: string;
  updated_at: string;
  claimed_by_user_id?: string | null;
  ownership_id?: string | null;
  membership_count?: number | null;
  pending_challenges_count?: number | null;
  my_role?: string | null;
  feedback_count?: number | null;
  feedback_positive_count?: number | null;
  feedback_concern_count?: number | null;
};

type OrganizationFeedbackRating = "positive" | "neutral" | "concern";

type OrganizationFeedbackRow = {
  organization_id?: string;
  user_id?: string;
  user_name?: string | null;
  rating: OrganizationFeedbackRating;
  comment: string | null;
  created_at?: string;
  updated_at: string;
};

type OrganizationMembershipState = {
  organization_id: string;
  role: string | null;
  status: "active" | "pending" | "none";
  membership_count: number;
};

type OrganizationPortalRow = {
  id: string;
  organization_id?: string | null;
  slug?: string | null;
  hostname: string;
  name: string;
  tagline: string;
  accent_color: string;
  profile: string;
  features: string | string[];
  brand_image_path?: string | null;
  home_url?: string | null;
  member_home_path?: string | null;
  manifest_path?: string | null;
  theme_color?: string | null;
  home_kind?: string | null;
  home_path?: string | null;
  home_org_slug?: string | null;
  home_heading?: string | null;
  home_description?: string | null;
  home_primary_label?: string | null;
  home_primary_href?: string | null;
  home_secondary_label?: string | null;
  home_secondary_href?: string | null;
  home_image_url?: string | null;
  public_base_url?: string | null;
  canonical_path_prefix?: string | null;
  feature_config?: string | null;
  custom_domain_hostname?: string | null;
  custom_domain_status?: string | null;
  custom_domain_requested_at?: string | null;
  custom_domain_attached_at?: string | null;
  custom_domain_notes?: string | null;
};

type EventRow = {
  organization_links_json?: string | null;
  organization_description?: string | null;
  id: string;
  ingest_key: string;
  title: string;
  slug: string;
  description: string | null;
  event_date?: string | null;
  timezone?: string | null;
  starts_at: string | null;
  ends_at: string | null;
  location: string | null;
  source_url: string | null;
  image_url: string | null;
  media_json?: string | null;
  event_links_json?: string | null;
  social_title?: string | null;
  social_description?: string | null;
  social_image_url?: string | null;
  host_user_id: string | null;
  host_user_name: string | null;
  host_org_id: string | null;
  host_org_name: string | null;
  host_org_source_url: string | null;
  event_chat_room_id?: string | null;
  event_chat_room_alias?: string | null;
  event_chat_room_name?: string | null;
  tags: string;
  city: string | null;
  created_at: string;
  updated_at: string;
  organization_name?: string | null;
  organization_slug?: string | null;
  organization_image_url?: string | null;
  attendance_count?: number | null;
  attendance_source_url?: string | null;
};

type RegisteredEventCalendarFeedRow = {
  user_id: string;
  token: string;
  created_at: string;
  updated_at: string;
  revoked_at: string | null;
};

type BusinessCardSettingsRow = {
  enabled: number;
  per_user_limit_per_hour: number;
  per_ip_limit_per_hour: number;
  global_limit_per_hour: number;
  duplicate_hash_limit: number;
  duplicate_hash_window_seconds: number;
  max_bytes: number;
  allowed_content_types: string;
  auto_clarification_enabled: number;
  auto_min_confidence: number;
  auto_min_margin: number;
  updated_at: string;
  updated_by: string | null;
};

type BusinessCardScanRow = {
  id: string;
  submitted_by_user_id: string;
  submitted_by_email: string | null;
  submitted_by_name: string | null;
  submitted_ip: string | null;
  scan_kind_requested: string;
  scan_kind: string;
  notes: string | null;
  original_filename: string | null;
  content_type: string | null;
  image_size: number;
  image_hash: string;
  image_key: string | null;
  extracted_name: string | null;
  extracted_email: string | null;
  extracted_phone: string | null;
  extracted_company: string | null;
  extracted_title: string | null;
  extracted_url: string | null;
  created_target_type: string | null;
  created_target_id: string | null;
  created_target_slug: string | null;
  created_target_name: string | null;
  created_targets: string;
  clarification_required: number;
  clarification_message: string | null;
  confidence: number;
  pidp_user_created: number;
  created_at: string;
};

type GovernanceMotionRow = {
  document_action?: 'amend' | 'ratify';
  ratification_snapshot?: string | null;
  ratification_hash?: string | null;
  ratification_authority?: string | null;
  ratification_notice_at?: string | null;
  document_id?: string | null;
  document_section?: string | null;
  document_version?: number | null;
  document_base?: string | null;
  electorate_json?: string | null;
  chair_id?: string | null;
  id: string;
  type: string;
  parent_motion_id: string | null;
  title: string;
  body: string;
  proposed_body_diff: string | null;
  status: string;
  proposer_type: string;
  proposer_id: string;
  proposer_name: string;
  proposer_user_name: string | null;
  proposer_org_id: string | null;
  proposer_org_name: string | null;
  seconder_id: string | null;
  seconder_name: string | null;
  created_at: string;
  updated_at: string;
  discussion_deadline: string | null;
  voting_deadline: string | null;
  quorum_required: number;
  result: string | null;
  score?: number | null;
};

type GovernanceVoteRow = {
  id: string;
  motion_id: string;
  user_id: string;
  user_name: string;
  choice: string;
  cast_at: string;
};

type GovernanceCommentRow = {
  id: string;
  motion_id: string;
  user_id: string;
  user_name: string;
  body: string;
  created_at: string;
  updated_at: string;
};

type LedgerAccountRow = {
  id: string;
  user_id: string | null;
  name: string;
  email: string;
  entity_type: string;
  balance: number;
  dena_balance?: number | null;
  created_at: string;
  updated_at: string;
};

type LedgerTransactionRow = {
  id: string;
  from_account_id: string | null;
  to_account_id: string | null;
  amount: number;
  currency: string;
  transaction_type: string;
  description: string;
  timestamp: string;
  from_account_name?: string | null;
  to_account_name?: string | null;
};

type UbiSettingsRow = {
  interval_seconds: number;
  dena_annual: number;
  dena_precision: number;
  entity_types: string;
  updated_at: string;
  updated_by: string | null;
};

const DEFAULT_UBI_CADENCE_SECONDS = 14 * 24 * 60 * 60;

type UbiTickSummary = {
  run_key: string;
  status: "skipped" | "completed";
  started_at: string;
  completed_at: string;
  elapsed_seconds: number;
  eligible_accounts: number;
  payout_count: number;
  accrued_amount: number;
  paid_amount: number;
};

type CalendarIngestPayload = {
  organization_slugs?: string[];
  preserve_existing?: boolean;
  organizations?: Record<string, unknown>[];
  events?: Record<string, unknown>[];
};

type ContactPayload = Partial<{
  enabled: boolean;
  slug: string | null;
  headline: string | null;
  bio: string | null;
  photo_url: string | null;
  email_public: string | null;
  phone_public: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  x_url: string | null;
  website_url: string | null;
  links: ContactLink[];
}>;

const DEFAULT_ADMIN_EMAIL = "julian@codecollective.us";

export const app = new Hono<{ Bindings: Env; Variables: { user: PidpUser } }>();
for (const path of ['/api/network/notifications/summary', '/api/network/notifications', '/api/network/connections/requests', '/api/tasks']) app.use(path, databaseCostMetrics());
app.use("*", async (c, next) => {
  // QCash forwards independently signed transactions and never writes the organization replica.
  if (c.env.ORGANIZATION_REPLICA_SOURCE && !c.req.path.startsWith('/api/qcash/') && !c.req.path.startsWith('/api/local/newsletters/') && !["GET", "HEAD", "OPTIONS"].includes(c.req.method)) {
    return c.json({detail:"Read-only organization replica. Use the primary OrgPortal API with its normal authentication, permissions and preview/apply flow."}, 403);
  }
  await next();
});

for (const page of ['privacy','support','terms'] as const) {
  app.get('/'+page, c => {
    c.header('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'");
    c.header('X-Content-Type-Options', 'nosniff');
    c.header('Referrer-Policy', 'no-referrer');
    c.header('Cache-Control', 'public, max-age=300');
    return c.html(policyPages[page]);
  });
}
app.route('/api/local/newsletters', localNewsletterRoutes());
app.route('/api/newsletters', newsletterSyncRoutes());

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
    },
  });
}

function fail(status: number, detail: string): never {
  const res = new Response(JSON.stringify({ detail }), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": "*" },
  });
  throw new HTTPException(status as 400, { message: detail, res });
}

function trimTrailingSlash(value: string | undefined) {
  return String(value || "").replace(/\/+$/, "");
}

function chatProxyTarget(requestUrl: string, chatOrigin: string) {
  const url = new URL(requestUrl);
  const prefix = "/api/chat";
  const path = url.pathname === prefix || url.pathname.startsWith(`${prefix}/`)
    ? url.pathname.slice(prefix.length) || "/"
    : url.pathname;
  return `${trimTrailingSlash(chatOrigin)}${path}${url.search}`;
}

async function proxyChatRequest(request: Request, env: Env) {
  const origin = trimTrailingSlash(env.CHAT_API_ORIGIN || "https://chat-codecollective.jcloiacon.workers.dev");
  if (!origin) return json({ detail: "Chat API origin is not configured" }, 502);

  const requestUrl = new URL(request.url);
  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.set("x-forwarded-host", requestUrl.host);
  headers.set("x-forwarded-proto", requestUrl.protocol.replace(":", ""));

  const upstreamRequest = new Request(chatProxyTarget(request.url, origin), {
    method: request.method,
    headers,
    body: request.body,
    redirect: "manual",
  });
  const upstream = env.CHAT_SERVICE ? await env.CHAT_SERVICE.fetch(upstreamRequest) : await fetch(upstreamRequest);

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: upstream.headers,
  });
}

async function publicEventChatMessages(env: Env, roomId: string) {
  const origin = trimTrailingSlash(env.CHAT_API_ORIGIN || "https://chat-codecollective.jcloiacon.workers.dev");
  if (!origin || !roomId) return [];
  try {
    const url = `${origin}/api/network/public/event-chat/${encodeURIComponent(roomId)}/messages?limit=100`;
    const request = new Request(url, { headers: { accept: "application/json" } });
    const response = env.CHAT_SERVICE
      ? await env.CHAT_SERVICE.fetch(request)
      : await fetch(request, { cf: { cacheEverything: false } });
    if (!response.ok) return [];
    const payload = await response.json().catch(() => null) as { messages?: unknown[] } | null;
    return Array.isArray(payload?.messages) ? payload.messages : [];
  } catch {
    return [];
  }
}

function nowIso() {
  return new Date().toISOString();
}

function isoFromMillis(value: number) {
  return new Date(value).toISOString();
}

function parseList(value: string | undefined): string[] {
  return (value || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function parseLinks(value: string | null | undefined): ContactLink[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => {
        if (!item || typeof item !== "object") return null;
        const record = item as Record<string, unknown>;
        const label = String(record.label || "").trim();
        const url = String(record.url || "").trim();
        return label && url ? { label, url } : null;
      })
      .filter((item): item is ContactLink => Boolean(item));
  } catch {
    return [];
  }
}

function parseJsonArray(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => String(item || "").trim()).filter(Boolean);
  } catch {
    return [];
  }
}

function parseEventMedia(value: string | null | undefined): EventMediaItem[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) return [];
    return sanitizeEventMedia(parsed);
  } catch {
    return [];
  }
}

function adminUser(user: PidpUser, env: Env) {
  // PIdP owns system authority. Profile metadata and duplicate portal allowlists
  // must not promote a website account that shares an owner's email or UUID.
  return user.is_sysadmin === true || user.is_admin === true;
}

function operatorUser(user: PidpUser, env: Env) {
  return adminUser(user, env);
}

function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "contact";
}

function connectionPairKey(a: string, b: string) {
  return [a, b].sort().join(":");
}

function mapConnection(row: ConnectionRow, currentUserId: string) {
  const otherUserId = row.requester_user_id === currentUserId ? row.recipient_user_id : row.requester_user_id;
  const otherUserName = row.requester_user_id === currentUserId ? row.recipient_user_name : row.requester_user_name;
  const direction =
    row.status === "pending"
      ? row.requester_user_id === currentUserId
        ? "outgoing"
        : "incoming"
      : null;
  return {
    id: row.id,
    status: row.status,
    direction,
    other_user_id: otherUserId,
    other_user_name: otherUserName || "User",
    requested_at: row.requested_at,
    responded_at: row.responded_at,
    updated_at: row.updated_at,
  };
}

function mapNotification(row: NotificationRow) {
  return {
    id: row.id,
    type: row.type,
    actor_user_id: row.actor_user_id,
    actor_user_name: row.actor_user_name,
    entity_id: row.entity_id,
    title: row.title,
    body: row.body,
    status: row.status,
    created_at: row.created_at,
    read_at: row.read_at,
  };
}

async function contactByUserId(db: D1Database, userId: string) {
  return db.prepare("SELECT * FROM user_contact_pages WHERE user_id = ?").bind(userId).first<ContactRow>();
}

async function connectionStatusMap(db: D1Database, currentUserId: string, targetUserIds: string[]) {
  const uniqueTargets = [...new Set(targetUserIds.filter((id) => id && id !== currentUserId))];
  if (!uniqueTargets.length) return new Map<string, ConnectionStatus>();
  const placeholders = uniqueTargets.map(() => "?").join(", ");
  const rows = await db.prepare(
    `SELECT * FROM user_connections
     WHERE (requester_user_id = ? AND recipient_user_id IN (${placeholders}))
        OR (recipient_user_id = ? AND requester_user_id IN (${placeholders}))`,
  )
    .bind(currentUserId, ...uniqueTargets, currentUserId, ...uniqueTargets)
    .all<ConnectionRow>();
  const statuses = new Map<string, ConnectionStatus>();
  for (const row of rows.results || []) {
    const other = row.requester_user_id === currentUserId ? row.recipient_user_id : row.requester_user_id;
    if (row.status === "accepted") statuses.set(other, "connected");
    else if (row.status === "pending") statuses.set(other, row.requester_user_id === currentUserId ? "pending_sent" : "pending_received");
    else if (row.status === "declined") statuses.set(other, "declined");
  }
  return statuses;
}

async function ensureDefaultAdminConnection(db: D1Database, contact: ContactRow) {
  const admin = await db.prepare("SELECT * FROM user_contact_pages WHERE lower(user_email) = ?")
    .bind(DEFAULT_ADMIN_EMAIL)
    .first<ContactRow>();
  if (!admin || admin.user_id === contact.user_id) return;

  const pairKey = connectionPairKey(admin.user_id, contact.user_id);
  const existing = await db.prepare("SELECT id FROM user_connections WHERE pair_key = ?")
    .bind(pairKey)
    .first<{ id: string }>();
  if (existing) return;

  const now = nowIso();
  await db.prepare(
    `INSERT INTO user_connections
     (id, pair_key, requester_user_id, requester_user_name, recipient_user_id, recipient_user_name, status, requested_at, responded_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 'accepted', ?, ?, ?)`,
  )
    .bind(
      `conn-admin-${crypto.randomUUID()}`,
      pairKey,
      admin.user_id,
      admin.user_name || "Julian Coy II",
      contact.user_id,
      contact.user_name || "User",
      now,
      now,
      now,
    )
    .run();
}

function requestPublicHostname(request: Request) {
  return (request.headers.get("x-forwarded-host") || new URL(request.url).host).toLowerCase().split(":")[0];
}

async function tenantPublicPortalBase(env: Env, request: Request): Promise<string | null> {
  const hostname = requestPublicHostname(request);
  try {
    let tenant = await env.DB.prepare("SELECT public_base_url, canonical_path_prefix FROM group_sites WHERE hostname = ?")
      .bind(hostname)
      .first<{ public_base_url?: string | null; canonical_path_prefix?: string | null }>();
    if (!tenant) tenant = await env.DB.prepare("SELECT 'https://' || custom_domain_hostname AS public_base_url, '' AS canonical_path_prefix FROM group_sites WHERE custom_domain_hostname=? AND custom_domain_status='attached'")
      .bind(hostname).first<{public_base_url:string;canonical_path_prefix:string}>();
    if (!tenant) return null;
    const configured = String(tenant.public_base_url || "").replace(/\/+$/g, "");
    if (configured) return organizationRoutingBase(configured);
    const prefix = String(tenant.canonical_path_prefix || "").trim().replace(/\/+$/g, "");
    return `${new URL(request.url).origin}${prefix === "/" ? "" : prefix}`;
  } catch {
    return null;
  }
}

async function publicPortalBase(env: Env, request: Request) {
  const tenantBase = await tenantPublicPortalBase(env, request);
  if (tenantBase) return tenantBase;
  const configured = (env.PUBLIC_PORTAL_BASE_URL || "").replace(/\/+$/g, "");
  if (configured) return organizationRoutingBase(configured);
  return `${new URL(request.url).origin}/p`;
}

async function publicUrl(env: Env, request: Request, slug: string) {
  return `${await publicPortalBase(env, request)}/users/${encodeURIComponent(slug)}`;
}

async function orgPublicUrl(env: Env, request: Request, slug: string) {
  return `${(await publicPortalBase(env, request)).replace(/\/+$/g, "")}/orgs/${encodeURIComponent(slug)}`;
}

async function eventPublicUrl(env: Env, request: Request, slug: string) {
  return `${(await publicPortalBase(env, request)).replace(/\/+$/g, "")}/events/${encodeURIComponent(slug)}`;
}

function publicRequestOrigin(request: Request) {
  const url = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") || url.host;
  const proto = request.headers.get("x-forwarded-proto") || url.protocol.replace(":", "") || "https";
  return `${proto}://${host}`.replace(/\/+$/g, "");
}

function publicOrgApiPrefix(request: Request) {
  return request.headers.get("x-forwarded-host") ? "/api/org" : "";
}

function eventFlyerPublicUrl(request: Request, slug: string, format: FlyerFormat) {
  return `${publicRequestOrigin(request)}${publicOrgApiPrefix(request)}/api/network/events/public/${encodeURIComponent(slug)}/flyer.svg?format=${format}`;
}

function calendarFeedPublicUrl(request: Request, token: string) {
  const origin = new URL(request.url).origin.replace(/\/+$/g, "");
  return `${origin}/api/org/api/network/calendar/feed/${encodeURIComponent(token)}.ics`;
}

function webcalUrl(url: string) {
  return url.replace(/^https:/i, "webcal:");
}

function base64Url(bytes: Uint8Array) {
  let raw = "";
  for (const byte of bytes) raw += String.fromCharCode(byte);
  return btoa(raw).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function generateCalendarFeedToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return base64Url(bytes);
}

function calendarFeedLinks(request: Request, token: string, count: number, createdAt: string) {
  const feedUrl = calendarFeedPublicUrl(request, token);
  const name = "OrgPortal events and meetings";
  return {
    feed_url: feedUrl,
    download_url: feedUrl,
    webcal_url: webcalUrl(feedUrl),
    google_url: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(feedUrl)}`,
    outlook_url: `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(feedUrl)}&name=${encodeURIComponent(name)}`,
    event_count: count,
    token_created_at: createdAt,
  };
}

async function registeredEventCount(db: D1Database, userId: string) {
  const row = await db.prepare("SELECT count(*) AS count FROM event_registrations WHERE user_id = ?").bind(userId).first<{ count: number }>();
  const meetings = await db.prepare("SELECT count(*) AS count FROM member_meetings WHERE status='confirmed' AND (host_user_id=? OR guest_user_id=?)").bind(userId,userId).first<{count:number}>();
  return Number(row?.count || 0) + Number(meetings?.count || 0);
}

async function registeredEventCalendarFeed(env: Env, request: Request, userId: string, regenerate = false) {
  const now = new Date().toISOString();
  let feed = await env.DB.prepare(
    "SELECT * FROM event_calendar_feeds WHERE user_id = ? AND revoked_at IS NULL",
  )
    .bind(userId)
    .first<RegisteredEventCalendarFeedRow>();
  if (!feed || regenerate) {
    const token = generateCalendarFeedToken();
    if (feed) {
      await env.DB.prepare("UPDATE event_calendar_feeds SET token = ?, updated_at = ?, revoked_at = NULL WHERE user_id = ?")
        .bind(token, now, userId)
        .run();
    } else {
      await env.DB.prepare("INSERT INTO event_calendar_feeds (user_id, token, created_at, updated_at) VALUES (?, ?, ?, ?)")
        .bind(userId, token, now, now)
        .run();
    }
    feed = await env.DB.prepare("SELECT * FROM event_calendar_feeds WHERE user_id = ?")
      .bind(userId)
      .first<RegisteredEventCalendarFeedRow>();
  }
  if (!feed) fail(500, "Calendar feed could not be created");
  return calendarFeedLinks(request, feed.token, await registeredEventCount(env.DB, userId), feed.created_at);
}

function icsTimestamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function icsEscape(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function icsFold(line: string) {
  const chunks: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    chunks.push(rest.slice(0, 74));
    rest = ` ${rest.slice(74)}`;
  }
  chunks.push(rest);
  return chunks.join("\r\n");
}

async function registeredEventsIcs(env: Env, request: Request, feed: RegisteredEventCalendarFeedRow) {
  const rows = await env.DB.prepare(
    `SELECT e.*, o.name AS organization_name, o.slug AS organization_slug, o.image_url AS organization_image_url, o.links_json AS organization_links_json
     FROM event_registrations r
     JOIN events e ON e.id = r.event_id
     LEFT JOIN organizations o ON o.id = e.host_org_id
     WHERE r.user_id = ?
     ORDER BY COALESCE(e.starts_at,e.event_date,e.created_at) ASC
     LIMIT 500`,
  )
    .bind(feed.user_id)
    .all<EventRow>();
  const nowStamp = icsTimestamp(new Date().toISOString()) || "";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Code Collective//OrgPortal Registered Events//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:OrgPortal Events and Meetings",
  ];
  for (const event of rows.results || []) {
    const startsAt = event.starts_at;
    if (!startsAt) continue;
    const start = icsTimestamp(startsAt);
    if (!start) continue;
    const end = event.ends_at ? icsTimestamp(event.ends_at) : null;
    const fallbackEnd = icsTimestamp(new Date(new Date(startsAt).getTime() + 60 * 60 * 1000).toISOString()) || start;
    const url = await eventPublicUrl(env, request, event.slug);
    const details = [event.description?.trim() || "", url].filter(Boolean).join("\n\n");
    lines.push(
      "BEGIN:VEVENT",
      `UID:${icsEscape(`${event.id}@orgportal.codecollective.us`)}`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${start}`,
      `DTEND:${end || fallbackEnd}`,
      `SUMMARY:${icsEscape(event.title.trim() || "Event")}`,
    );
    if (details) lines.push(`DESCRIPTION:${icsEscape(details)}`);
    if (event.location?.trim()) lines.push(`LOCATION:${icsEscape(event.location.trim())}`);
    if (url) lines.push(`URL:${icsEscape(url)}`);
    lines.push("END:VEVENT");
  }
  const meetings = await env.DB.prepare("SELECT id,starts_at,ends_at FROM member_meetings WHERE status='confirmed' AND (host_user_id=? OR guest_user_id=?) ORDER BY starts_at LIMIT 500").bind(feed.user_id,feed.user_id).all<{id:string;starts_at:string;ends_at:string}>();
  for (const meeting of meetings.results) {
    lines.push('BEGIN:VEVENT',`UID:${icsEscape(`${meeting.id}@orgportal.codecollective.us`)}`,`DTSTAMP:${nowStamp}`,
      `DTSTART:${icsTimestamp(meeting.starts_at)}`,`DTEND:${icsTimestamp(meeting.ends_at)}`,'SUMMARY:Member meeting','END:VEVENT');
  }
  lines.push("END:VCALENDAR");
  return `${lines.map(icsFold).join("\r\n")}\r\n`;
}

function userName(user: PidpUser) {
  return String(user.full_name || user.identity_data?.display_name || user.email || "User");
}

function registrantDisplayName(user: PidpUser) {
  const name = String(user.full_name || user.identity_data?.display_name || "").trim();
  return name && !name.includes("@") ? name : "User";
}

function organizationActor(user: PidpUser, env: Env): OrganizationActor {
  return {
    id: user.id,
    name: userName(user),
    email: user.email || null,
    isOperator: operatorUser(user, env),
  };
}

function userProfileImage(user: PidpUser): string | null {
  return cleanUrl(user.identity_data?.avatar_url || user.avatar_url || null);
}

function defaultSlug(user: PidpUser) {
  const name = userName(user);
  if (name && name !== "User") return slugify(name);
  if (user.email && user.email.includes("@")) return slugify(user.email.split("@")[0]);
  return slugify(user.id || "contact");
}

async function mapContact(env: Env, request: Request, row: ContactRow) {
  return {
    user_id: row.user_id,
    user_name: row.user_name || "User",
    slug: row.slug,
    enabled: Boolean(row.enabled),
    headline: row.headline,
    bio: row.bio,
    photo_url: row.photo_url,
    email_public: row.email_public,
    phone_public: row.phone_public,
    linkedin_url: row.linkedin_url,
    github_url: row.github_url,
    x_url: row.x_url,
    website_url: row.website_url,
    links: parseLinks(row.links),
    source_profile_url: row.source_profile_url,
    source_profile_imported_at: row.source_profile_imported_at,
    public_url: await publicUrl(env, request, row.slug),
    updated_at: row.updated_at,
  };
}

function bearerToken(request: Request) {
  const header = request.headers.get("authorization") || "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) fail(401, "Authentication required");
  return match[1].trim();
}

async function currentUser(env: Env, request: Request): Promise<PidpUser> {
  const base = (env.PIDP_BASE_URL || "https://orgportal.cc/pidp").replace(/\/+$/g, "");
  const resp = await fetch(`${base}/auth/me`, {
    headers: { Authorization: `Bearer ${bearerToken(request)}` },
  });
  if (!resp.ok) fail(401, "Invalid credentials");
  const user = (await resp.json()) as PidpUser;
  if (!user.id || !user.canonical_user_id || !user.account_id || !user.account_subject) fail(401, "Invalid PIdP identity");
  if (user.id !== user.canonical_user_id) fail(401, "Inconsistent PIdP identity");
  // One bounded private activity record per verified account; never publish this identity data.
  try {
    await env.DB.prepare(`INSERT INTO portal_account_activity(user_id,user_name,email,last_active_at)
      VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET
      user_name=excluded.user_name,email=excluded.email,last_active_at=excluded.last_active_at
      WHERE portal_account_activity.last_active_at < excluded.last_active_at - 300000`)
      .bind(user.id, user.full_name || "Portal member", user.email || "", Date.now()).run();
  } catch { console.warn("Portal account activity unavailable"); }
  return user;
}

async function pidpServiceJson<T>(env: Env, path: string, payload: Record<string, unknown>): Promise<T> {
  const base = (env.PIDP_BASE_URL || "https://orgportal.cc/pidp").replace(/\/+$/g, "");
  const token = String(env.PIDP_SERVICE_TOKEN || "").trim();
  if (!token) fail(500, "PIDP service token is not configured");
  const response = await fetch(`${base}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    fail(response.status === 404 || response.status === 409 ? 409 : 502, detail || "PIDP service request failed");
  }
  return response.json() as Promise<T>;
}

async function uniqueSlug(db: D1Database, desired: string, excludingUserId?: string) {
  const base = slugify(desired);
  for (let i = 0; i < 100; i += 1) {
    const candidate = i === 0 ? base : `${base}-${i + 1}`;
    const row = await db
      .prepare("SELECT user_id FROM user_contact_pages WHERE slug = ?")
      .bind(candidate)
      .first<{ user_id: string }>();
    if (!row || row.user_id === excludingUserId) return candidate;
  }
  return `${base}-${crypto.randomUUID().slice(0, 8)}`;
}

async function uniqueTableSlug(db: D1Database, table: "organizations" | "events", desired: string, excludingId?: string) {
  const base = slugify(desired);
  const rows = await db
    .prepare(`SELECT id, slug FROM ${table} WHERE slug >= ? AND slug < ? LIMIT 300`)
    .bind(base, `${base}~`)
    .all<{ id: string; slug: string }>();
  const used = new Map(
    (rows.results || [])
      .filter((row) => row.slug === base || row.slug.startsWith(`${base}-`))
      .map((row) => [row.slug, row.id]),
  );
  for (let i = 0; i < 200; i += 1) {
    const candidate = i === 0 ? base : `${base}-${i + 1}`;
    const ownerId = used.get(candidate);
    if (!ownerId || ownerId === excludingId) return candidate;
  }
  return `${base}-${crypto.randomUUID().slice(0, 8)}`;
}

async function contactForUser(env: Env, request: Request, user: PidpUser): Promise<ContactRow> {
  const existing = await env.DB.prepare("SELECT * FROM user_contact_pages WHERE user_id = ?")
    .bind(user.id)
    .first<ContactRow>();
  const profileImage = userProfileImage(user);
  if (existing) {
    await accountForUser(env.DB, user);
    if (profileImage && !existing.photo_url) {
      const updatedAt = nowIso();
      await env.DB.prepare("UPDATE user_contact_pages SET photo_url = ?, updated_at = ? WHERE user_id = ?")
        .bind(profileImage, updatedAt, user.id)
        .run();
      const updated = { ...existing, photo_url: profileImage, updated_at: updatedAt };
      await ensureDefaultAdminConnection(env.DB, updated);
      return updated;
    }
    await ensureDefaultAdminConnection(env.DB, existing);
    return existing;
  }

  const created = nowIso();
  const slug = await uniqueSlug(env.DB, defaultSlug(user));
  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO user_contact_pages
      (id, user_id, user_email, user_name, slug, enabled, photo_url, links, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 0, ?, '[]', ?, ?)`,
  )
    .bind(id, user.id, user.email || null, userName(user), slug, profileImage, created, created)
    .run();
  const createdRow = (await env.DB.prepare("SELECT * FROM user_contact_pages WHERE id = ?").bind(id).first<ContactRow>())!;
  await accountForUser(env.DB, user);
  await ensureDefaultAdminConnection(env.DB, createdRow);
  return createdRow;
}

async function ensureContactDirectoryUser(db: D1Database, user: PidpUser) {
  const existing = await db.prepare("SELECT id, user_name, slug, photo_url FROM user_contact_pages WHERE user_id = ?")
    .bind(user.id)
    .first<{ id: string; user_name: string | null; slug: string | null; photo_url: string | null }>();
  const profileImage = userProfileImage(user);
  const displayName = registrantDisplayName(user);
  if (existing) {
    const updates: string[] = [];
    const values: unknown[] = [];
    const currentName = existing.user_name?.trim() || "";
    if (!currentName || currentName.includes("@") || (currentName === "User" && displayName !== "User")) {
      updates.push("user_name = ?");
      values.push(displayName);
    }
    if (existing.slug?.startsWith("event-registrant-") && displayName !== "User") {
      updates.push("slug = ?");
      values.push(await uniqueSlug(db, displayName, user.id));
    }
    if (profileImage && !existing.photo_url) {
      updates.push("photo_url = ?");
      values.push(profileImage);
    }
    if (updates.length) {
      await db.prepare(`UPDATE user_contact_pages SET ${updates.join(", ")}, updated_at = ? WHERE user_id = ?`)
        .bind(...values, nowIso(), user.id)
        .run();
    }
    return;
  }

  const created = nowIso();
  await db.prepare(
    `INSERT INTO user_contact_pages
      (id, user_id, user_email, user_name, slug, enabled, photo_url, links, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 0, ?, '[]', ?, ?)`,
  )
    .bind(crypto.randomUUID(), user.id, user.email || null, displayName, await uniqueSlug(db, defaultSlug(user)), profileImage, created, created)
    .run();
}

function cleanOptionalString(value: unknown, maxLength = 5000): string | null {
  if (value === null) return null;
  if (value === undefined) return undefined as unknown as null;
  const text = String(value).trim();
  return text ? text.slice(0, maxLength) : null;
}

function cleanUrl(value: unknown): string | null {
  const text = cleanOptionalString(value, 1000)?.replace(/[\u0000-\u001f\u007f\s]+/g, " ").trim();
  if (!text) return null;
  const candidate = /^(https?:|mailto:|tel:)/i.test(text) ? text : `https://${text.replace(/^\/+/, "")}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") return parsed.toString();
    if (parsed.protocol === "mailto:" || parsed.protocol === "tel:") return parsed.toString();
  } catch {
    return null;
  }
  return null;
}

function cleanPublicAssetUrl(value: unknown): string | null {
  const text = cleanOptionalString(value, 1000);
  if (!text) return null;
  if (text.startsWith("/")) return `https://codecollective.us${text}`;
  return cleanUrl(text);
}

function sanitizeMedia(value: unknown, localPathPrefix: string, fallbackLabel: string): EventMediaItem[] {
  if (!Array.isArray(value)) return [];
  const items: EventMediaItem[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const record = raw as Record<string, unknown>;
    const rawUrl = cleanOptionalString(record.url, 1000);
    const url = rawUrl?.startsWith(localPathPrefix) ? rawUrl : cleanPublicAssetUrl(rawUrl);
    if (!url) continue;
    const label = cleanOptionalString(record.label, 160) || fallbackLabel;
    const alt = cleanOptionalString(record.alt, 500) || label;
    const id = cleanOptionalString(record.id, 120)?.replace(/[^a-zA-Z0-9._:-]/g, "-") || crypto.randomUUID();
    items.push({
      id,
      url,
      label,
      alt,
      kind: "image",
      content_type: cleanOptionalString(record.content_type, 120),
      image_key: cleanOptionalString(record.image_key, 500),
    });
    if (items.length >= 12) break;
  }
  return items;
}

function sanitizeEventMedia(value: unknown): EventMediaItem[] {
  return sanitizeMedia(value, "/api/network/events/public/", "Event image");
}

function sanitizeOrganizationMedia(value: unknown): EventMediaItem[] {
  return sanitizeMedia(value, "/api/network/orgs/public/", "Organization image");
}

function parseOrganizationMedia(value: string | null | undefined): EventMediaItem[] {
  if (!value) return [];
  try {
    return sanitizeOrganizationMedia(JSON.parse(value));
  } catch {
    return [];
  }
}

type EventLinkItem = {
  id: string;
  url: string;
  label: string;
  title: string;
  description: string | null;
  image_url: string | null;
};

function sanitizeEventLinks(value: unknown): EventLinkItem[] {
  if (!Array.isArray(value)) return [];
  const items: EventLinkItem[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const record = raw as Record<string, unknown>;
    const url = cleanUrl(record.url);
    if (!url) continue;
    const label = cleanOptionalString(record.label, 80) || "Event link";
    const title = cleanOptionalString(record.title, 180) || label;
    const id = cleanOptionalString(record.id, 120)?.replace(/[^a-zA-Z0-9._:-]/g, "-") || crypto.randomUUID();
    items.push({
      id,
      url,
      label,
      title,
      description: cleanOptionalString(record.description, 500),
      image_url: cleanPublicAssetUrl(record.image_url),
    });
    if (items.length >= 8) break;
  }
  return items;
}

function parseEventLinks(value: string | null | undefined): EventLinkItem[] {
  if (!value) return [];
  try {
    return sanitizeEventLinks(JSON.parse(value));
  } catch {
    return [];
  }
}

function removedEventMediaImageKeys(eventId: string, before: EventMediaItem[], after: EventMediaItem[]) {
  const retainedKeys = new Set(after.map((item) => item.image_key).filter(Boolean));
  const retainedUrls = new Set(after.map((item) => item.url).filter(Boolean));
  const eventMediaPrefix = `event-media/${eventId}/`;
  return before
    .filter((item) => item.image_key?.startsWith(eventMediaPrefix))
    .filter((item) => !retainedKeys.has(item.image_key) && !retainedUrls.has(item.url))
    .map((item) => item.image_key!);
}

function removedOrganizationMediaImageKeys(organizationId: string, before: EventMediaItem[], after: EventMediaItem[]) {
  const retainedKeys = new Set(after.map((item) => item.image_key).filter(Boolean));
  const retainedUrls = new Set(after.map((item) => item.url).filter(Boolean));
  const mediaPrefix = `organization-media/${organizationId}/`;
  return before
    .filter((item) => item.image_key?.startsWith(mediaPrefix))
    .filter((item) => !retainedKeys.has(item.image_key) && !retainedUrls.has(item.url))
    .map((item) => item.image_key!);
}

function cleanLinks(value: unknown): ContactLink[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const record = item as Record<string, unknown>;
      const label = cleanOptionalString(record.label, 120);
      const url = cleanUrl(record.url);
      return label && url ? { label, url } : null;
    })
    .filter((item): item is ContactLink => Boolean(item))
    .slice(0, 40);
}

async function applyContactPayload(env: Env, row: ContactRow, user: PidpUser, payload: ContactPayload) {
  const values: Record<string, string | number | null> = {
    user_email: user.email || null,
    user_name: userName(user),
    updated_at: nowIso(),
  };

  if ("enabled" in payload) values.enabled = payload.enabled ? 1 : 0;
  if ("slug" in payload && payload.slug !== undefined && payload.slug !== null) {
    values.slug = await uniqueSlug(env.DB, String(payload.slug), user.id);
  }
  for (const key of ["headline", "bio", "email_public", "phone_public"] as const) {
    if (key in payload) values[key] = cleanOptionalString(payload[key]);
  }
  for (const key of ["photo_url", "linkedin_url", "github_url", "x_url", "website_url"] as const) {
    if (key in payload) values[key] = cleanUrl(payload[key]);
  }
  if ("links" in payload) values.links = JSON.stringify(cleanLinks(payload.links));

  const assignments = Object.keys(values).map((key) => `${key} = ?`).join(", ");
  await env.DB.prepare(`UPDATE user_contact_pages SET ${assignments} WHERE user_id = ?`)
    .bind(...Object.values(values), row.user_id)
    .run();
}

function mapOrganization(row: OrganizationRow, upcomingEventsCount = 0) {
  const positiveCount = Number(row.feedback_positive_count || 0);
  const concernCount = Number(row.feedback_concern_count || 0);
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    source_url: row.source_url,
    source_urls: row.source_url ? [row.source_url] : [],
    links: readOrganizationLinks(row.links_json),
    image_url: row.image_url,
    media: parseOrganizationMedia(row.media_json),
    tags: parseJsonArray(row.tags),
    seeded_from_events: true,
    claimed_by_user_id: row.claimed_by_user_id || null,
    ownership_id: row.ownership_id || null,
    ownership_status: row.claimed_by_user_id ? (Number(row.pending_challenges_count || 0) > 0 ? "disputed" : "claimed") : "unclaimed",
    created_by_user_id: null,
    membership_count: Number(row.membership_count || 0),
    my_role: row.my_role || null,
    upcoming_events_count: upcomingEventsCount,
    feedback_count: Number(row.feedback_count || 0),
    feedback_positive_count: positiveCount,
    feedback_concern_count: concernCount,
    feedback_score: positiveCount - concernCount,
    pending_challenges_count: Number(row.pending_challenges_count || 0),
    is_disputed: Number(row.pending_challenges_count || 0) > 0,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

async function mapEvent(env: Env, request: Request, row: EventRow) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    event_date: row.event_date || null,
    timezone: row.timezone || null,
    venues: await eventVenues(env.DB,row.id),
    starts_at: row.starts_at,
    ends_at: row.ends_at,
    location: row.location,
    source_url: row.source_url,
    image_url: row.image_url,
    media: parseEventMedia(row.media_json),
    links: parseEventLinks(row.event_links_json),
    attendance_count: row.attendance_count ?? null,
    attendance_source_url: row.attendance_source_url || null,
    social_title: row.social_title || null,
    social_description: row.social_description || null,
    social_image_url: row.social_image_url || null,
    flyer_urls: {
      letter: eventFlyerPublicUrl(request, row.slug, "letter"),
      postcard: eventFlyerPublicUrl(request, row.slug, "postcard"),
      letter_4up: eventFlyerPublicUrl(request, row.slug, "letter-4up"),
      social: eventFlyerPublicUrl(request, row.slug, "social"),
    },
    host_type: row.host_org_id ? "org" : row.host_user_id ? "individual" : "unclaimed",
    host_user_id: row.host_user_id,
    host_user_name: row.host_user_name,
    host_org_id: row.host_org_id,
    host_org_name: row.organization_name || row.host_org_name,
    organization_name: row.organization_name || row.host_org_name,
    organization_slug: row.organization_slug || null,
    organization_description: row.organization_description || null,
    organization_links: readOrganizationLinks(row.organization_links_json),
    organization_image_url: row.organization_image_url || null,
    tags: parseJsonArray(row.tags),
    public_url: await eventPublicUrl(env, request, row.slug),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}


function xmlEscape(value: unknown) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    if (char === "&") return "&amp;";
    if (char === "<") return "&lt;";
    if (char === ">") return "&gt;";
    if (char === '"') return "&quot;";
    return "&#39;";
  });
}

type FlyerFormat = "letter" | "letter-4up" | "postcard" | "social";

function flyerFormat(value: string | null): FlyerFormat {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized === "letter-4up" || normalized === "2x2") return "letter-4up";
  if (normalized === "4x6" || normalized === "postcard") return "postcard";
  if (normalized === "social" || normalized === "preview" || normalized === "og") return "social";
  return "letter";
}

function flyerTheme(value: string | null): PosterTheme {
  return String(value || "").trim().toLowerCase() === "dark" ? "dark" : "light";
}

function flyerBackground(value: string | null): PosterBackground {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized === "city" || normalized === "photo" || normalized === "image") return "city";
  if (normalized === "gallery") return "gallery";
  if (normalized === "gradient") return "gradient";
  if (normalized === "lifetech") return "lifetech";
  return normalized === "solid" ? "solid" : "gradient";
}

async function eventFlyerSvg(env: Env, request: Request, event: EventRow, format: FlyerFormat, theme: PosterTheme, background: PosterBackground, backgroundOnly = false, mediaId = "") {
  const publicUrl = await eventPublicUrl(env, request, event.slug);
  const tenant = await resolveGroupSite(env.DB, request);
  const name = event.organization_name || event.host_org_name || event.host_user_name || tenant.name || "Community event";
  let logo: string | undefined;
  let backgroundData: string | undefined;
  if (tenant.public_base_url && tenant.brand_image_path) {
    const base = new URL(tenant.public_base_url);
    const asset = new URL(tenant.brand_image_path, base);
    if (base.protocol === "https:" && asset.origin === base.origin
        && (asset.pathname.startsWith("/images/") || asset.pathname.startsWith("/assets/images/"))) {
      logo = await posterLogo(asset);
    }
  }
  if (background === "gallery") {
    // Retain old event-only IDs; scoped IDs come from the server-owned catalog.
    const media = parseEventMedia(event.media_json).find(item => item.id === mediaId && item.kind === "image")
      || (await posterGallery(env.DB, event)).find(item => item.id === mediaId);
    if (!media) fail(404, "Gallery image is not available");
    if (!media.image_key) {
      backgroundData = await posterGalleryImage(media.url);
      if (!backgroundData) fail(400, "Gallery image could not be loaded or is unsupported");
    } else {
      if (!env.SCAN_IMAGES) fail(404, "Gallery image is not available");
      const object = await publicMediaObject(env.SCAN_IMAGES, media.image_key);
      if (!object) fail(404, "Gallery image is not available");
      const mime = object.httpMetadata?.contentType?.split(";")[0];
      if (!mime || !["image/png", "image/jpeg", "image/webp", "image/gif"].includes(mime) || object.size > 8 * 1024 * 1024) {
        await object.body.cancel();
        fail(400, "Unsupported gallery image");
      }
      backgroundData = `data:${mime};base64,${arrayBufferToBase64(await object.arrayBuffer())}`;
    }
  }
  if (background === "lifetech") {
    backgroundData = await posterBackgroundImage(new URL("https://lifetech.fyi/assets/images/lifetech-hero.png"));
    if (!backgroundData) fail(503, "LifeTech background is temporarily unavailable");
  }
  if (background === "city" && tenant.public_base_url) {
    const base = new URL(tenant.public_base_url);
    const candidates = [
      "/assets/images/baltimore-medtech-home-hero-canonical.jpg",
      "/specialty/baltimore-medtech/assets/images/baltimore-medtech-home-hero-canonical.jpg",
    ];
    for (const path of candidates) {
      const asset = new URL(path, base);
      if (base.protocol === "https:" && asset.origin === base.origin) {
        backgroundData = await posterBackgroundImage(asset);
        if (backgroundData) break;
      }
    }
  }
  const requestedLink = new URL(request.url).searchParams.get("link");
  const targetUrl = posterLinkTarget(publicUrl, requestedLink, [event.source_url, ...parseEventLinks(event.event_links_json).map(item => item.url)], event.organization_slug, readOrganizationLinks(event.organization_links_json));
  const chatLink = (requestedLink === "event-chat" || requestedLink === "group-chat") && targetUrl !== publicUrl;
  return renderEventPoster(event, targetUrl, format, { name, tagline: tenant.tagline, logo }, theme, { background, backgroundImage: backgroundData, backgroundOnly, chatLink, whatsappLink: (requestedLink === "whatsapp" || readOrganizationLinks(event.organization_links_json).some(link => `org-link:${link.id}` === requestedLink && link.type === "whatsapp")) && targetUrl !== publicUrl, organizationLink: requestedLink?.startsWith("org-link:") && targetUrl !== publicUrl, elements: parsePosterElements(new URL(request.url).searchParams.get("elements")), ...Object.fromEntries(["zoom", "offsetX", "offsetY", "opacity", "dimming"].map(key => [key, new URL(request.url).searchParams.has(key) ? Number(new URL(request.url).searchParams.get(key)) : undefined])) });
}

async function publicEventBySlug(db: D1Database, rawSlug: string) {
  // Stored slugs can include a truncation-boundary hyphen or collision suffix.
  // Preserve their exact identity instead of re-truncating an existing URL.
  const slug = /^[a-z0-9][a-z0-9-]{0,199}$/.test(rawSlug) ? rawSlug : slugify(rawSlug);
  const direct = await db.prepare(
    `SELECT e.*, o.name AS organization_name, o.description AS organization_description, o.slug AS organization_slug, o.image_url AS organization_image_url, o.links_json AS organization_links_json
     FROM events e
     LEFT JOIN organizations o ON o.id = e.host_org_id
     WHERE e.slug = ?
     LIMIT 1`,
  )
    .bind(slug)
    .first<EventRow>();
  if (direct) return direct;

  try {
    return await db.prepare(
      `SELECT e.*, o.name AS organization_name, o.description AS organization_description, o.slug AS organization_slug, o.image_url AS organization_image_url, o.links_json AS organization_links_json
       FROM event_slug_aliases esa
       JOIN events e ON e.id = esa.event_id
       LEFT JOIN organizations o ON o.id = e.host_org_id
       WHERE esa.slug = ?
       LIMIT 1`,
    )
      .bind(slug)
      .first<EventRow>();
  } catch (err) {
    if (!String(err instanceof Error ? err.message : err).includes("event_slug_aliases")) throw err;
    return null;
  }
}

const DEFAULT_BUSINESS_CARD_SETTINGS = {
  enabled: true,
  per_user_limit_per_hour: 60,
  per_ip_limit_per_hour: 120,
  global_limit_per_hour: 1000,
  duplicate_hash_limit: 8,
  duplicate_hash_window_seconds: 86400,
  max_bytes: 6 * 1024 * 1024,
  allowed_content_types: ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"],
  auto_clarification_enabled: true,
  auto_min_confidence: 0.75,
  auto_min_margin: 0.2,
};

function parseJsonStringArray(value: string | null | undefined, fallback: string[] = []) {
  if (!value) return fallback;
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? parsed.map((item) => String(item || "").trim()).filter(Boolean) : fallback;
  } catch {
    return fallback;
  }
}

function mapBusinessCardSettings(row: BusinessCardSettingsRow | null) {
  return {
    ...DEFAULT_BUSINESS_CARD_SETTINGS,
    enabled: row ? Boolean(row.enabled) : DEFAULT_BUSINESS_CARD_SETTINGS.enabled,
    per_user_limit_per_hour: Number(row?.per_user_limit_per_hour || DEFAULT_BUSINESS_CARD_SETTINGS.per_user_limit_per_hour),
    per_ip_limit_per_hour: Number(row?.per_ip_limit_per_hour || DEFAULT_BUSINESS_CARD_SETTINGS.per_ip_limit_per_hour),
    global_limit_per_hour: Number(row?.global_limit_per_hour || DEFAULT_BUSINESS_CARD_SETTINGS.global_limit_per_hour),
    duplicate_hash_limit: Number(row?.duplicate_hash_limit || DEFAULT_BUSINESS_CARD_SETTINGS.duplicate_hash_limit),
    duplicate_hash_window_seconds: Number(row?.duplicate_hash_window_seconds || DEFAULT_BUSINESS_CARD_SETTINGS.duplicate_hash_window_seconds),
    max_bytes: Number(row?.max_bytes || DEFAULT_BUSINESS_CARD_SETTINGS.max_bytes),
    allowed_content_types: parseJsonStringArray(row?.allowed_content_types, DEFAULT_BUSINESS_CARD_SETTINGS.allowed_content_types),
    auto_clarification_enabled: row ? Boolean(row.auto_clarification_enabled) : DEFAULT_BUSINESS_CARD_SETTINGS.auto_clarification_enabled,
    auto_min_confidence: Number(row?.auto_min_confidence ?? DEFAULT_BUSINESS_CARD_SETTINGS.auto_min_confidence),
    auto_min_margin: Number(row?.auto_min_margin ?? DEFAULT_BUSINESS_CARD_SETTINGS.auto_min_margin),
    updated_at: row?.updated_at || nowIso(),
    updated_by: row?.updated_by || null,
  };
}

async function businessCardSettings(db: D1Database) {
  const row = await db.prepare("SELECT * FROM business_card_settings WHERE id = 1").first<BusinessCardSettingsRow>();
  return mapBusinessCardSettings(row);
}

function mapBusinessCardScan(row: BusinessCardScanRow) {
  const createdTargets = (() => {
    try {
      const parsed = JSON.parse(row.created_targets || "[]") as unknown;
      return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item === "object") : [];
    } catch {
      return [];
    }
  })();
  return {
    id: row.id,
    submitted_by_user_id: row.submitted_by_user_id,
    submitted_by_email: row.submitted_by_email,
    submitted_by_name: row.submitted_by_name,
    scan_kind_requested: row.scan_kind_requested,
    scan_kind: row.scan_kind,
    notes: row.notes,
    original_filename: row.original_filename,
    content_type: row.content_type,
    image_size: Number(row.image_size || 0),
    extracted_name: row.extracted_name,
    extracted_email: row.extracted_email,
    extracted_phone: row.extracted_phone,
    extracted_company: row.extracted_company,
    extracted_title: row.extracted_title,
    extracted_url: row.extracted_url,
    created_target_type: row.created_target_type,
    created_target_id: row.created_target_id,
    created_target_slug: row.created_target_slug,
    created_target_name: row.created_target_name,
    created_targets: createdTargets,
    clarification_required: Boolean(row.clarification_required),
    clarification_message: row.clarification_message,
    confidence: Number(row.confidence || 0),
    pidp_user_created: Boolean(row.pidp_user_created),
    created_at: row.created_at,
  };
}

function labeledValue(text: string, labels: string[]) {
  const alternates = labels.map((label) => label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const match = new RegExp(`(?:^|\\n)\\s*(?:${alternates})\\s*[:\\-]\\s*([^\\n]+)`, "i").exec(text);
  return match?.[1]?.trim() || null;
}

function firstUsefulLine(text: string) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.length > 2 && !/@/.test(line) && !/^https?:\/\//i.test(line)) || null;
}

function inferScanKind(requested: string, text: string) {
  if (["person", "organization", "event"].includes(requested)) return requested;
  if (/\b(event|meetup|meeting|conference|workshop|starts?|date|time|venue|location)\s*[:\-]/i.test(text)) return "event";
  if (/\b(company|organization|org|nonprofit|business)\s*[:\-]/i.test(text)) return "organization";
  return "person";
}

function extractScanFields(requestedKind: string, notes: string, filename: string) {
  const text = `${notes}\n${filename}`.trim();
  const email = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.exec(text)?.[0] || null;
  const url = /(https?:\/\/[^\s,;]+|(?:www\.)[^\s,;]+|[a-z0-9-]+\.[a-z]{2,}(?:\/[^\s,;]*)?)/i.exec(text)?.[0] || null;
  const phone = /(?:\+?1[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}\b/.exec(text)?.[0] || null;
  const scanKind = inferScanKind(requestedKind, text);
  const extractedName = labeledValue(text, ["name", "person", "contact"]) || (scanKind === "person" ? firstUsefulLine(notes) : null);
  const extractedCompany = labeledValue(text, ["company", "organization", "org", "business", "nonprofit"]) || (scanKind === "organization" ? firstUsefulLine(notes) : null);
  const extractedTitle = labeledValue(text, ["event", "title", "role", "job title"]) || (scanKind === "event" ? firstUsefulLine(notes) : null);
  const location = labeledValue(text, ["location", "venue", "address"]);
  const startsAt = labeledValue(text, ["starts_at", "start", "date", "time"]);
  const description = labeledValue(text, ["description", "desc", "notes"]) || notes || null;
  const confidence = Math.min(
    0.95,
    0.25 +
      (email ? 0.2 : 0) +
      (url ? 0.15 : 0) +
      (phone ? 0.1 : 0) +
      (extractedName || extractedCompany || extractedTitle ? 0.25 : 0) +
      (notes ? 0.1 : 0),
  );
  return {
    scanKind,
    extractedName,
    extractedCompany,
    extractedTitle,
    email,
    phone,
    url: url ? cleanUrl(url) : null,
    location,
    startsAt,
    description,
    confidence,
  };
}

async function hexSha256(bytes: ArrayBuffer) {
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function arrayBufferToBase64(bytes: ArrayBuffer) {
  const view = new Uint8Array(bytes);
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < view.length; offset += chunkSize) {
    binary += String.fromCharCode(...view.slice(offset, offset + chunkSize));
  }
  return btoa(binary);
}

function coerceOcrString(value: unknown, maxLength = 2000) {
  const text = String(value || "").trim();
  return text ? text.slice(0, maxLength) : null;
}

function normalizeOcrKind(value: unknown, fallback: string) {
  const kind = String(value || "").trim().toLowerCase();
  return ["person", "organization", "event"].includes(kind) ? kind : fallback;
}

function extractResponseText(payload: unknown) {
  const record = payload as Record<string, unknown>;
  if (typeof record.output_text === "string") return record.output_text;
  const output = Array.isArray(record.output) ? record.output : [];
  const parts: string[] = [];
  for (const item of output) {
    const content = Array.isArray((item as Record<string, unknown>)?.content) ? (item as Record<string, unknown>).content as unknown[] : [];
    for (const part of content) {
      const p = part as Record<string, unknown>;
      if (typeof p.text === "string") parts.push(p.text);
      else if (typeof p.output_text === "string") parts.push(p.output_text);
    }
  }
  return parts.join("\n").trim();
}

function parseOcrJson(text: string) {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const match = /\{[\s\S]*\}/.exec(cleaned);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as Record<string, unknown>;
    } catch {
      return null;
    }
  }
}

async function extractScanFieldsWithOcr(env: Env, requestedKind: string, notes: string, filename: string, contentType: string, imageBytes: ArrayBuffer) {
  const provider = String(env.ORG_BUSINESS_CARD_OCR_PROVIDER || "").trim().toLowerCase();
  const apiKey = String(env.ORG_OPENAI_API_KEY || "").trim();
  if (provider !== "openai" || !apiKey) {
    return { ...extractScanFields(requestedKind, notes, filename), ocrUsed: false, ocrError: null as string | null };
  }

  const fallback = extractScanFields(requestedKind, notes, filename);
  const model = String(env.ORG_BUSINESS_CARD_OCR_MODEL || "gpt-5.5-mini").trim();
  const prompt = [
    "Extract structured data from this business card, flyer, event listing, or organization scan.",
    "Return only JSON with keys: scan_kind, name, email, phone, company, title, website, location, starts_at, description, confidence.",
    "scan_kind must be one of person, organization, event.",
    "Use null for missing fields. confidence must be 0 to 1.",
    `Requested kind: ${requestedKind}. Filename: ${filename || "unknown"}.`,
    notes ? `Submitter notes:\n${notes}` : "No submitter notes.",
  ].join("\n");

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model,
        input: [
          {
            role: "user",
            content: [
              { type: "input_text", text: prompt },
              { type: "input_image", image_url: `data:${contentType};base64,${arrayBufferToBase64(imageBytes)}` },
            ],
          },
        ],
        max_output_tokens: 800,
      }),
    });
    if (!response.ok) {
      return { ...fallback, ocrUsed: true, ocrError: `OpenAI OCR failed (${response.status})` };
    }
    const payload = await response.json();
    const parsed = parseOcrJson(extractResponseText(payload));
    if (!parsed) {
      return { ...fallback, ocrUsed: true, ocrError: "OpenAI OCR returned unparseable JSON" };
    }
    const scanKind = normalizeOcrKind(parsed.scan_kind, fallback.scanKind);
    const confidence = Math.max(0, Math.min(1, Number(parsed.confidence ?? fallback.confidence) || fallback.confidence));
    return {
      scanKind,
      extractedName: coerceOcrString(parsed.name, 255) || fallback.extractedName,
      extractedCompany: coerceOcrString(parsed.company, 255) || fallback.extractedCompany,
      extractedTitle: coerceOcrString(parsed.title, 500) || fallback.extractedTitle,
      email: coerceOcrString(parsed.email, 320) || fallback.email,
      phone: coerceOcrString(parsed.phone, 80) || fallback.phone,
      url: cleanUrl(parsed.website) || fallback.url,
      location: coerceOcrString(parsed.location, 1000) || fallback.location,
      startsAt: coerceOcrString(parsed.starts_at, 120) || fallback.startsAt,
      description: coerceOcrString(parsed.description, 5000) || fallback.description,
      confidence,
      ocrUsed: true,
      ocrError: null as string | null,
    };
  } catch (error) {
    return { ...fallback, ocrUsed: true, ocrError: error instanceof Error ? error.message : "OpenAI OCR failed" };
  }
}

function clientIp(request: Request) {
  return request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

async function countRecentScans(db: D1Database, where: string, binds: unknown[]) {
  const row = await db.prepare(`SELECT count(*) AS n FROM business_card_scans WHERE ${where}`).bind(...binds).first<{ n: number }>();
  return Number(row?.n || 0);
}

function scanTarget(type: string, id: string | null, slug: string | null, name: string | null) {
  return {
    type,
    id,
    slug,
    name,
    url: type === "organization" && slug ? `/orgs/${encodeURIComponent(slug)}` : type === "event" && slug ? `/events/${encodeURIComponent(slug)}` : null,
  };
}

function normalizeScanDate(value: string | null) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function stringField(record: Record<string, unknown>, key: string, maxLength = 2000): string | null {
  const value = record[key];
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  return text ? text.slice(0, maxLength) : null;
}

function tagsField(record: Record<string, unknown>) {
  const raw = record.tags;
  if (!Array.isArray(raw)) return "[]";
  return JSON.stringify(raw.map((item) => String(item || "").trim()).filter(Boolean).slice(0, 40));
}

async function organizationBySourceUrl(db: D1Database, sourceUrl: string | null) {
  if (!sourceUrl) return null;
  return db.prepare("SELECT * FROM organizations WHERE source_url = ?").bind(sourceUrl).first<OrganizationRow>();
}

async function organizationByNaturalKey(db: D1Database, name: string, city: string | null) {
  if (!city) return null;
  return db
    .prepare("SELECT * FROM organizations WHERE source_url IS NULL AND lower(name) = lower(?) AND lower(city) = lower(?)")
    .bind(name, city)
    .first<OrganizationRow>();
}

async function organizationByIdOrSlug(db: D1Database, organizationId: string) {
  return db.prepare("SELECT * FROM organizations WHERE id = ? OR slug = ?")
    .bind(organizationId, slugify(organizationId))
    .first<OrganizationRow>();
}

async function organizationFeedbackSummary(db: D1Database, organizationId: string) {
  const row = await db.prepare(
    `SELECT
      count(*) AS feedback_count,
      COALESCE(SUM(CASE WHEN rating = 'positive' THEN 1 ELSE 0 END), 0) AS feedback_positive_count,
      COALESCE(SUM(CASE WHEN rating = 'concern' THEN 1 ELSE 0 END), 0) AS feedback_concern_count
     FROM organization_feedback
     WHERE organization_id = ?`,
  )
    .bind(organizationId)
    .first<Pick<Required<OrganizationRow>, "feedback_count" | "feedback_positive_count" | "feedback_concern_count">>();
  return {
    feedback_count: Number(row?.feedback_count || 0),
    feedback_positive_count: Number(row?.feedback_positive_count || 0),
    feedback_concern_count: Number(row?.feedback_concern_count || 0),
  };
}

async function organizationMembershipState(db: D1Database, organizationId: string, userId: string): Promise<OrganizationMembershipState> {
  const membership = await db.prepare(
    "SELECT role FROM organization_memberships WHERE organization_id = ? AND user_id = ? AND status = 'active'",
  )
    .bind(organizationId, userId)
    .first<{ role: string }>();
  const count = await db.prepare(
    "SELECT count(*) AS n FROM organization_memberships WHERE organization_id = ? AND status = 'active'",
  )
    .bind(organizationId)
    .first<{ n: number }>();
  return {
    organization_id: organizationId,
    role: membership?.role || null,
    status: membership?.role ? "active" : await hasMembershipRequest(db, organizationId, userId) ? "pending" : "none",
    membership_count: Number(count?.n || 0),
  };
}

function tenantSlugField(payload: Record<string, unknown>, fallback: string) {
  const slug = slugify(stringField(payload, "slug", 80) || fallback);
  if (!/^[a-z0-9][a-z0-9-]{1,62}[a-z0-9]$/.test(slug)) {
    fail(400, "Use a 3-64 character slug with lowercase letters, numbers, and hyphens.");
  }
  return slug;
}

function tenantHomeKindField(payload: Record<string, unknown>) {
  const kind = String(payload.home_kind || "landing").trim();
  if (!["landing", "main", "route", "org", "org-events", "timebank", "auth", "default"].includes(kind)) {
    fail(400, "home_kind is not supported.");
  }
  return kind;
}

function portalTenantFeaturesField(payload: Record<string, unknown>) {
  const raw = Array.isArray(payload.features) ? payload.features : ["directory", "events", "chat"];
  return JSON.stringify(raw.map((feature) => String(feature || "").trim()).filter(Boolean).slice(0, 12));
}

function parseGroupSiteFeatures(value: string | string[]) {
  if (Array.isArray(value)) return value.filter((feature): feature is string => typeof feature === "string" && Boolean(feature.trim()));
  try {
    const parsed = JSON.parse(String(value || "[]"));
    return Array.isArray(parsed) ? parsed.filter((feature): feature is string => typeof feature === "string" && Boolean(feature.trim())) : [];
  } catch {
    return [];
  }
}

function customDomainField(payload: Record<string, unknown>) {
  const hostname = String(payload.hostname || payload.custom_domain_hostname || "").trim().toLowerCase();
  if (!/^(?!-)(?:[a-z0-9-]{1,63}\.)+[a-z]{2,63}$/.test(hostname) || hostname.includes("..")) {
    fail(400, "Enter a valid custom domain.");
  }
  if (hostname === "orgportal.cc" || hostname.endsWith(".orgportal.cc") || hostname === "codecollective.us" || hostname.endsWith(".codecollective.us") || hostname.endsWith(".slug.portal.local")) {
    fail(400, "That domain is reserved.");
  }
  return hostname;
}

async function organizationPortalByOrg(db: D1Database, organization: OrganizationRow) {
  return db.prepare(
    `SELECT * FROM group_sites
     WHERE organization_id = ? OR (organization_id IS NULL AND home_org_slug = ?)
     ORDER BY CASE WHEN organization_id = ? THEN 0 ELSE 1 END
     LIMIT 1`,
  )
    .bind(organization.id, organization.slug, organization.id)
    .first<OrganizationPortalRow>();
}

async function organizationGroupHome(env: Env, request: Request, organization: OrganizationRow) {
  const tenant = await organizationPortalByOrg(env.DB, organization);
  if (!tenant) return { group_home_url: null };
  let home: string | null = null;
  if (tenant.custom_domain_status === 'attached' && tenant.custom_domain_hostname) {
    home = `https://${tenant.custom_domain_hostname}/`;
  } else {
    home = canonicalOrganizationHref(tenant.home_url,organization.slug) || await orgPublicUrl(env, request, organization.slug);
  }
  try {
    const url = new URL(home || '');
    if (url.protocol !== 'https:' || url.username || url.password) return { group_home_url: null };
    return { group_home_url: url.href };
  } catch {
    return { group_home_url: null };
  }
}

async function organizationPortalResponse(env: Env, request: Request, tenant: OrganizationPortalRow | null) {
  if (!tenant) return null;
  return {
    ...tenant,
    features: parseGroupSiteFeatures(tenant.features),
    ...await organizationPortalLinks(env.DB,tenant,await publicPortalBase(env,request)),
  };
}

function customDomainChecklist(hostname: string) {
  return [
    `Add the Cloudflare custom domain for ${hostname} to the OrgPortal web deployment.`,
    `Allow https://${hostname} in PIdP origins and redirect/callback settings for the shared orgportal application.`,
    `Verify DNS ownership, HTTPS certificate activation, and the browser-bound single sign-on handoff for ${hostname}.`,
    "Use the same OrgPortal identity and organization memberships; do not register a new login application.",
    `After the domain serves the portal, attach it to make https://${hostname} canonical.`,
  ];
}

async function upsertOrganization(db: D1Database, raw: Record<string, unknown>) {
  const sourceUrl = cleanUrl(raw.source_url);
  const name = stringField(raw, "name", 255) || "Organization";
  const city = stringField(raw, "city", 80);
  const existing = sourceUrl ? await organizationBySourceUrl(db, sourceUrl) : await organizationByNaturalKey(db, name, city);
  const id = existing?.id || crypto.randomUUID();
  const slug = existing?.slug || (await uniqueTableSlug(db, "organizations", name));
  const updatedAt = nowIso();
  await db.prepare(
    `INSERT INTO organizations
      (id, name, slug, description, source_url, image_url, tags, city, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      description = excluded.description,
      source_url = excluded.source_url,
      image_url = excluded.image_url,
      tags = excluded.tags,
      city = excluded.city,
      updated_at = excluded.updated_at`,
  )
    .bind(
      id,
      name,
      slug,
      stringField(raw, "description", 5000),
      sourceUrl,
      cleanPublicAssetUrl(raw.image_url),
      tagsField(raw),
      city,
      existing?.created_at || updatedAt,
      updatedAt,
    )
    .run();
  return db.prepare("SELECT * FROM organizations WHERE id = ?").bind(id).first<OrganizationRow>();
}

async function createOrganization(env: Env, actor: OrganizationActor, payload: Record<string, unknown>) {
  const name = stringField(payload, 'name', 255) || 'Organization';
  if (payload.kind !== undefined && !['team','organization'].includes(String(payload.kind))) throw new HTTPException(400, {message:'Invalid organization kind'});
  if (payload.kind === 'team') payload.tags = [...(Array.isArray(payload.tags) ? payload.tags : []), 'Team'];
  const row = await insertOwnedOrganization(env.DB, actor, {
    name, slug: await uniqueTableSlug(env.DB, 'organizations', name),
    description: stringField(payload, 'description', 5000), source_url: cleanUrl(payload.source_url),
    image_url: cleanPublicAssetUrl(payload.image_url), tags: tagsField(payload), city: stringField(payload, 'city', 80),
  }) as unknown as OrganizationRow;
  await provisionOrganizationChat(env, row.id);
  return row;
}

async function upsertEvent(env: Env, raw: Record<string, unknown>, requestedSlug?: string) {
  const db = env.DB;
  const ingestKey = stringField(raw, "ingest_key", 255);
  const title = stringField(raw, "title", 500);
  if (!ingestKey || !title) return null;
  const existing = await db.prepare("SELECT * FROM events WHERE ingest_key = ?").bind(ingestKey).first<EventRow>();
  const hostOrgSourceUrl = cleanUrl(raw.host_org_source_url);
  const requestedHostOrgId = stringField(raw, "host_org_id", 255);
  const hostOrg = requestedHostOrgId ? await organizationByIdOrSlug(db, requestedHostOrgId) : await organizationBySourceUrl(db, hostOrgSourceUrl);
  const id = existing?.id || crypto.randomUUID();
  const slug = existing?.slug || requestedSlug || (await uniqueTableSlug(db, "events", `${title}-${ingestKey.slice(0, 8)}`));
  const updatedAt = nowIso();
  const mediaJson = Array.isArray(raw.media) ? JSON.stringify(sanitizeEventMedia(raw.media)) : existing?.media_json || "[]";
  const eventLinksJson = Array.isArray(raw.links) ? JSON.stringify(sanitizeEventLinks(raw.links)) : existing?.event_links_json || "[]";
  await db.prepare(
    `INSERT INTO events
      (id, ingest_key, title, slug, description, starts_at, ends_at, location, source_url, image_url,
       media_json, event_links_json,
       social_title, social_description, social_image_url,
       host_user_id, host_user_name, host_org_id, host_org_name, host_org_source_url,
       event_chat_room_id, event_chat_room_alias, event_chat_room_name,
       tags, city, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(ingest_key) DO UPDATE SET
      title = excluded.title,
      description = excluded.description,
      starts_at = excluded.starts_at,
      ends_at = excluded.ends_at,
      location = excluded.location,
      source_url = excluded.source_url,
      image_url = excluded.image_url,
      media_json = excluded.media_json,
      event_links_json = excluded.event_links_json,
      social_title = excluded.social_title,
      social_description = excluded.social_description,
      social_image_url = excluded.social_image_url,
      host_user_id = excluded.host_user_id,
      host_user_name = excluded.host_user_name,
      host_org_id = excluded.host_org_id,
      host_org_name = excluded.host_org_name,
      host_org_source_url = excluded.host_org_source_url,
      event_chat_room_id = excluded.event_chat_room_id,
      event_chat_room_alias = excluded.event_chat_room_alias,
      event_chat_room_name = excluded.event_chat_room_name,
      tags = excluded.tags,
      city = excluded.city,
      updated_at = excluded.updated_at`,
  )
    .bind(
      id,
      ingestKey,
      title,
      slug,
      stringField(raw, "description", 10000),
      stringField(raw, "starts_at", 80),
      stringField(raw, "ends_at", 80),
      stringField(raw, "location", 1000),
      cleanUrl(raw.source_url),
      cleanPublicAssetUrl(raw.image_url),
      mediaJson,
      eventLinksJson,
      stringField(raw, "social_title", 140),
      stringField(raw, "social_description", 300),
      cleanPublicAssetUrl(raw.social_image_url),
      stringField(raw, "host_user_id", 255),
      stringField(raw, "host_user_name", 255),
      hostOrg?.id || null,
      stringField(raw, "host_org_name", 255),
      hostOrgSourceUrl,
      stringField(raw, "event_chat_room_id", 255) || existing?.event_chat_room_id || null,
      stringField(raw, "event_chat_room_alias", 255) || existing?.event_chat_room_alias || null,
      stringField(raw, "event_chat_room_name", 255) || existing?.event_chat_room_name || null,
      tagsField(raw),
      stringField(raw, "city", 80),
      existing?.created_at || updatedAt,
      updatedAt,
    )
    .run();
  return db.prepare("SELECT * FROM events WHERE ingest_key = ?").bind(ingestKey).first<EventRow>();
}

function parseJsonObject(value: string | null | undefined): Record<string, unknown> | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as unknown;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function addDaysIso(days: number) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

async function governanceVotes(db: D1Database, motionId: string) {
  const rows = await db
    .prepare("SELECT * FROM governance_votes WHERE motion_id = ? ORDER BY cast_at ASC")
    .bind(motionId)
    .all<GovernanceVoteRow>();
  return rows.results || [];
}

async function governanceScore(db: D1Database, motionId: string) {
  const row = await db
    .prepare(
      `SELECT
        COALESCE(SUM(CASE WHEN direction = 'up' THEN 1 WHEN direction = 'down' THEN -1 ELSE 0 END), 0) AS score
       FROM governance_engagement_votes
       WHERE motion_id = ?`,
    )
    .bind(motionId)
    .first<{ score: number }>();
  return Number(row?.score || 0);
}

async function governanceVoteCounts(db: D1Database, motionId: string) {
  const row = await db
    .prepare(
      `SELECT
        COALESCE(SUM(CASE WHEN direction = 'up' THEN 1 ELSE 0 END), 0) AS up,
        COALESCE(SUM(CASE WHEN direction = 'down' THEN 1 ELSE 0 END), 0) AS down,
        COALESCE(SUM(CASE WHEN direction = 'up' THEN 1 WHEN direction = 'down' THEN -1 ELSE 0 END), 0) AS score
       FROM governance_engagement_votes
       WHERE motion_id = ?`,
    )
    .bind(motionId)
    .first<{ up: number; down: number; score: number }>();
  return { up: Number(row?.up || 0), down: Number(row?.down || 0), score: Number(row?.score || 0) };
}

async function mapGovernanceMotion(db: D1Database, row: GovernanceMotionRow) {
  const votes = await governanceVotes(db, row.id);
  const score = row.score === undefined || row.score === null ? await governanceScore(db, row.id) : Number(row.score || 0);
  return {
    id: row.id,
    document_action: row.document_action, ratification_snapshot: row.ratification_snapshot, ratification_hash: row.ratification_hash,
    ratification_authority: row.ratification_authority, ratification_notice_at: row.ratification_notice_at,
    document_id: row.document_id, document_section: row.document_section, document_version: row.document_version,
    document_base: row.document_base, electorate_json: row.electorate_json, chair_id: row.chair_id,
    type: row.type,
    parent_motion_id: row.parent_motion_id,
    title: row.title,
    body: row.body,
    proposed_body_diff: row.proposed_body_diff,
    status: row.status,
    proposer_type: row.proposer_type || "user",
    proposer_id: row.proposer_id,
    proposer_name: row.proposer_name,
    proposer_user_name: row.proposer_user_name,
    proposer_org_id: row.proposer_org_id,
    proposer_org_name: row.proposer_org_name,
    seconder_id: row.seconder_id,
    seconder_name: row.seconder_name,
    created_at: row.created_at,
    updated_at: row.updated_at,
    discussion_deadline: row.discussion_deadline,
    voting_deadline: row.voting_deadline,
    quorum_required: Number(row.quorum_required || 5),
    votes: votes.map((vote) => ({
      id: vote.id,
      user_id: vote.user_id,
      user_name: vote.user_name,
      choice: vote.choice,
      cast_at: vote.cast_at,
    })),
    result: parseJsonObject(row.result),
    score,
  };
}

async function governanceMotionById(db: D1Database, motionId: string) {
  return db.prepare("SELECT * FROM governance_motions WHERE id = ?").bind(motionId).first<GovernanceMotionRow>();
}

async function requireGovernanceMotion(db: D1Database, motionId: string) {
  const row = await governanceMotionById(db, motionId);
  if (!row) fail(404, "Motion not found");
  return row;
}

function voteResultFromCounts(counts: { yea: number; nay: number; abstain: number }, quorumRequired: number) {
  const totalVotes = counts.yea + counts.nay + counts.abstain;
  return {
    yea: counts.yea,
    nay: counts.nay,
    abstain: counts.abstain,
    total_votes: totalVotes,
    total_eligible: totalVotes,
    quorum_met: totalVotes >= quorumRequired,
    passed: totalVotes >= quorumRequired && counts.yea > counts.nay,
  };
}

async function formalVoteCounts(db: D1Database, motionId: string, quorumRequired = 1) {
  const row = await db
    .prepare(
      `SELECT
        COALESCE(SUM(CASE WHEN choice = 'yea' THEN 1 ELSE 0 END), 0) AS yea,
        COALESCE(SUM(CASE WHEN choice = 'nay' THEN 1 ELSE 0 END), 0) AS nay,
        COALESCE(SUM(CASE WHEN choice = 'abstain' THEN 1 ELSE 0 END), 0) AS abstain
       FROM governance_votes
       WHERE motion_id = ?`,
    )
    .bind(motionId)
    .first<{ yea: number; nay: number; abstain: number }>();
  return voteResultFromCounts(
    { yea: Number(row?.yea || 0), nay: Number(row?.nay || 0), abstain: Number(row?.abstain || 0) },
    quorumRequired,
  );
}

async function updateGovernanceStatus(db: D1Database, motionId: string, status: string, extra: Record<string, string | null> = {}) {
  const values: Record<string, string | null> = { status, updated_at: nowIso(), ...extra };
  const assignments = Object.keys(values).map((key) => `${key} = ?`).join(", ");
  await db.prepare(`UPDATE governance_motions SET ${assignments} WHERE id = ?`).bind(...Object.values(values), motionId).run();
  return requireGovernanceMotion(db, motionId);
}

function mapLedgerAccount(row: LedgerAccountRow) {
  return {
    id: row.id,
    user_id: row.user_id,
    name: row.name,
    email: row.email,
    entity_type: row.entity_type,
    balance: Number(row.balance || 0),
    dena_balance: Number(row.dena_balance || 0),
    created_at: row.created_at,
  };
}

function mapUbiSettings(row: UbiSettingsRow) {
  return {
    interval_seconds: Number(row.interval_seconds || DEFAULT_UBI_CADENCE_SECONDS),
    dena_annual: Number(row.dena_annual || 1),
    dena_precision: Number(row.dena_precision || 6),
    entity_types: parseJsonArray(row.entity_types),
    updated_at: row.updated_at,
    updated_by: row.updated_by,
  };
}

async function getUbiSettings(db: D1Database) {
  const row = await db.prepare("SELECT interval_seconds, dena_annual, dena_precision, entity_types, updated_at, updated_by FROM ubi_runtime_settings WHERE id = 1").first<UbiSettingsRow>();
  if (row) return mapUbiSettings(row);
  return { interval_seconds: DEFAULT_UBI_CADENCE_SECONDS, dena_annual: 1, dena_precision: 6, entity_types: ["individual"], updated_at: nowIso(), updated_by: null };
}

function normalizedEntityTypes(settings: Awaited<ReturnType<typeof getUbiSettings>>) {
  const entityTypes = settings.entity_types.map((value) => String(value || "").trim().toLowerCase()).filter(Boolean);
  return entityTypes.length ? entityTypes : ["individual"];
}

function roundToPrecision(value: number, precision: number) {
  const clampedPrecision = Math.max(0, Math.min(Math.trunc(precision || 0), 12));
  const factor = 10 ** clampedPrecision;
  return Math.round(value * factor) / factor;
}

function denaForElapsed(annual: number, precision: number, elapsedSeconds: number) {
  if (!Number.isFinite(annual) || annual <= 0 || !Number.isFinite(elapsedSeconds) || elapsedSeconds <= 0) return 0;
  const secondsPerYear = 365 * 24 * 60 * 60;
  return roundToPrecision((annual * elapsedSeconds) / secondsPerYear, precision);
}

function cadenceSeconds(settings: Awaited<ReturnType<typeof getUbiSettings>>) {
  const seconds = Math.trunc(Number(settings.interval_seconds || DEFAULT_UBI_CADENCE_SECONDS));
  return Math.max(1, Math.min(seconds, 365 * 24 * 60 * 60));
}

function nextPaymentDate(scheduledTime: number, settings: Awaited<ReturnType<typeof getUbiSettings>>) {
  return isoFromMillis(scheduledTime + cadenceSeconds(settings) * 1000).slice(0, 10);
}

function wholeCents(value: number) {
  if (!Number.isFinite(value) || value < 0.01) return 0;
  return Math.floor((value + Number.EPSILON) * 100) / 100;
}

async function ensureUbiTickState(db: D1Database, now: string) {
  await db.prepare("INSERT OR IGNORE INTO ubi_tick_state (id, last_tick_at, updated_at) VALUES ('singleton', ?, ?)")
    .bind(now, now)
    .run();
}

async function markUbiRunStarted(db: D1Database, runKey: string, startedAt: string) {
  const result = await db.prepare("INSERT OR IGNORE INTO ubi_tick_runs (run_key, started_at, status) VALUES (?, ?, 'running')")
    .bind(runKey, startedAt)
    .run();
  return Number(result.meta?.changes || 0) > 0;
}

async function ensurePeopleUbiEnrollment(db: D1Database, timestamp: string) {
  await db.prepare(
    `INSERT OR IGNORE INTO ledger_accounts (id, user_id, name, email, entity_type, balance, created_at, updated_at)
     SELECT
      'acct-user-' || user_id,
      user_id,
      COALESCE(NULLIF(user_name, ''), 'User'),
      COALESCE(NULLIF(lower(user_email), ''), user_id || '@local.codecollective'),
      'individual',
      0,
      COALESCE(created_at, ?),
      ?
     FROM user_contact_pages
     WHERE user_id IS NOT NULL
      AND NOT EXISTS (
        SELECT 1
        FROM ledger_accounts a
        WHERE lower(a.email) = COALESCE(NULLIF(lower(user_contact_pages.user_email), ''), user_contact_pages.user_id || '@local.codecollective')
      )`,
  )
    .bind(timestamp, timestamp)
    .run();

  await db.prepare(
    `INSERT OR IGNORE INTO ubi_eligibility (account_id, is_eligible, next_payment_date, last_payment_amount, total_payments_received)
     SELECT id, 1, ?, 0, 0
     FROM ledger_accounts
     WHERE lower(entity_type) = 'individual'`,
  )
    .bind(timestamp.slice(0, 10))
    .run();
}

export async function runUbiTick(db: D1Database, scheduledTime = Date.now()): Promise<UbiTickSummary> {
  const startedAt = isoFromMillis(scheduledTime);
  const runKey = startedAt.slice(0, 16);
  const state = await db.prepare("SELECT last_tick_at FROM ubi_tick_state WHERE id = 'singleton'").first<{ last_tick_at: string | null }>();
  if (!state) {
    await ensureUbiTickState(db, startedAt);
    return {
      run_key: runKey,
      status: "skipped",
      started_at: startedAt,
      completed_at: nowIso(),
      elapsed_seconds: 0,
      eligible_accounts: 0,
      payout_count: 0,
      accrued_amount: 0,
      paid_amount: 0,
    };
  }

  const lastTickMillis = state.last_tick_at ? Date.parse(state.last_tick_at) : Number.NaN;
  const elapsedSeconds = Number.isFinite(lastTickMillis)
    ? Math.max(0, Math.floor((scheduledTime - lastTickMillis) / 1000))
    : 0;
  const settings = await getUbiSettings(db);
  const intervalSeconds = cadenceSeconds(settings);
  if (elapsedSeconds < intervalSeconds) {
    return {
      run_key: runKey,
      status: "skipped",
      started_at: startedAt,
      completed_at: nowIso(),
      elapsed_seconds: elapsedSeconds,
      eligible_accounts: 0,
      payout_count: 0,
      accrued_amount: 0,
      paid_amount: 0,
    };
  }

  const claimed = await markUbiRunStarted(db, runKey, startedAt);
  if (!claimed) {
    return {
      run_key: runKey,
      status: "skipped",
      started_at: startedAt,
      completed_at: nowIso(),
      elapsed_seconds: 0,
      eligible_accounts: 0,
      payout_count: 0,
      accrued_amount: 0,
      paid_amount: 0,
    };
  }

  try {
    const accruedAmount = denaForElapsed(Number(settings.dena_annual || 0), Number(settings.dena_precision || 6), elapsedSeconds);
    const entityTypes = normalizedEntityTypes(settings);
    if (entityTypes.includes("individual")) await ensurePeopleUbiEnrollment(db, startedAt);
    let eligibleAccounts = 0;
    let payoutCount = 0;
    let paidAmount = 0;

    const placeholders = entityTypes.map(() => "?").join(", ");
    const accrualEligibility = `lower(entity_type) IN (${placeholders})
      AND NOT EXISTS (SELECT 1 FROM ubi_eligibility u WHERE u.account_id = ledger_accounts.id AND u.is_eligible <> 1)`;
    const today = startedAt.slice(0, 10);
    if (accruedAmount > 0) {
      const eligible = await db.prepare(`SELECT id, dena_balance FROM ledger_accounts WHERE ${accrualEligibility}`)
        .bind(...entityTypes)
        .all<Pick<LedgerAccountRow, "id" | "dena_balance">>();
      const eligibleRows = eligible.results || [];
      eligibleAccounts = eligibleRows.length;

      await db.prepare(`UPDATE ledger_accounts SET dena_balance = COALESCE(dena_balance, 0) + ?, updated_at = ? WHERE ${accrualEligibility}`)
        .bind(accruedAmount, startedAt, ...entityTypes)
        .run();
    }
    const payoutRows = await db.prepare(
      `SELECT a.id, a.dena_balance
       FROM ledger_accounts a
       LEFT JOIN ubi_eligibility u ON u.account_id = a.id
       WHERE lower(a.entity_type) IN (${placeholders})
         AND COALESCE(a.dena_balance, 0) >= 0.01
         AND COALESCE(u.is_eligible, 1) = 1
         AND (u.next_payment_date IS NULL OR u.next_payment_date <= ?)`,
    )
      .bind(...entityTypes, today)
      .all<Pick<LedgerAccountRow, "id" | "dena_balance">>();
    const statements: D1PreparedStatement[] = [];
    const followingPaymentDate = nextPaymentDate(scheduledTime, settings);
    for (const account of payoutRows.results || []) {
      const payout = wholeCents(Number(account.dena_balance || 0));
      if (payout <= 0) continue;
      payoutCount += 1;
      paidAmount += payout;
      statements.push(
        db.prepare("UPDATE ledger_accounts SET balance = balance + ?, dena_balance = COALESCE(dena_balance, 0) - ?, updated_at = ? WHERE id = ?")
          .bind(payout, payout, startedAt, account.id),
      );
      statements.push(
        db.prepare(
          "INSERT INTO ledger_transactions (id, from_account_id, to_account_id, amount, currency, transaction_type, description, timestamp) VALUES (?, NULL, ?, ?, 'DEM', 'UBI_PAYMENT', ?, ?)",
        )
          .bind(`txn-ubi-${crypto.randomUUID()}`, account.id, payout, "Automatic UBI payout from Cloudflare scheduled Worker", startedAt),
      );
      statements.push(
        db.prepare(
          `INSERT INTO ubi_eligibility (account_id, is_eligible, next_payment_date, last_payment_amount, total_payments_received)
           VALUES (?, 1, ?, ?, ?)
           ON CONFLICT(account_id) DO UPDATE SET
            next_payment_date = excluded.next_payment_date,
            last_payment_amount = excluded.last_payment_amount,
            total_payments_received = ubi_eligibility.total_payments_received + excluded.last_payment_amount`,
        )
          .bind(account.id, followingPaymentDate, payout, payout),
      );
    }
    if (statements.length) await db.batch(statements);

    const completedAt = nowIso();
    await db.prepare("UPDATE ubi_tick_state SET last_tick_at = ?, updated_at = ? WHERE id = 'singleton'")
      .bind(startedAt, completedAt)
      .run();
    await db.prepare(
      `UPDATE ubi_tick_runs
       SET completed_at = ?, status = 'completed', eligible_accounts = ?, payout_count = ?, accrued_amount = ?, paid_amount = ?
       WHERE run_key = ?`,
    )
      .bind(completedAt, eligibleAccounts, payoutCount, accruedAmount, paidAmount, runKey)
      .run();

    return {
      run_key: runKey,
      status: "completed",
      started_at: startedAt,
      completed_at: completedAt,
      elapsed_seconds: elapsedSeconds,
      eligible_accounts: eligibleAccounts,
      payout_count: payoutCount,
      accrued_amount: accruedAmount,
      paid_amount: Math.round(paidAmount * 100) / 100,
    };
  } catch (err) {
    await db.prepare("UPDATE ubi_tick_runs SET completed_at = ?, status = 'failed', error = ? WHERE run_key = ?")
      .bind(nowIso(), err instanceof Error ? err.message.slice(0, 1000) : "Unknown UBI tick failure", runKey)
      .run();
    throw err;
  }
}

async function accountForUser(db: D1Database, user: PidpUser) {
  const email = (user.email || "").trim().toLowerCase();
  let row = email
    ? await db.prepare("SELECT * FROM ledger_accounts WHERE lower(email) = ?").bind(email).first<LedgerAccountRow>()
    : await db.prepare("SELECT * FROM ledger_accounts WHERE user_id = ?").bind(user.id).first<LedgerAccountRow>();
  if (row) {
    if (String(row.entity_type || "").toLowerCase() === "individual") {
      await db.prepare("INSERT OR IGNORE INTO ubi_eligibility (account_id, is_eligible, next_payment_date) VALUES (?, 1, ?)")
        .bind(row.id, new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10))
        .run();
    }
    return row;
  }
  const id = `acct-${crypto.randomUUID()}`;
  const timestamp = nowIso();
  await db.prepare(
    "INSERT INTO ledger_accounts (id, user_id, name, email, entity_type, balance, created_at, updated_at) VALUES (?, ?, ?, ?, 'individual', 0, ?, ?)",
  )
    .bind(id, user.id, userName(user), email || `${user.id}@local.codecollective`, timestamp, timestamp)
    .run();
  await db.prepare("INSERT OR IGNORE INTO ubi_eligibility (account_id, is_eligible, next_payment_date) VALUES (?, 1, ?)")
    .bind(id, new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10))
    .run();
  row = await db.prepare("SELECT * FROM ledger_accounts WHERE id = ?").bind(id).first<LedgerAccountRow>();
  return row!;
}

function mapRecentTransaction(row: LedgerTransactionRow) {
  return {
    id: row.id,
    timestamp: row.timestamp,
    transaction_type: row.transaction_type,
    amount: Number(row.amount || 0),
    currency: row.currency || "DEM",
    description: row.description || "",
    from_account_id: row.from_account_id,
    to_account_id: row.to_account_id,
    from_account_name: row.from_account_name || null,
    to_account_name: row.to_account_name || null,
  };
}

app.onError((err) => {
  if (err instanceof HTTPException) return err.getResponse();
  if (err instanceof LifeInsuranceError) return json({ detail: err.message }, err.status);
  if (err instanceof HealthInsuranceError) return json({ detail: err.message }, err.status);
  if (err instanceof OrganizationIamError) return json({ detail: err.message }, err.status);
  if (err instanceof TimebankError) return json({ detail: err.message }, err.status);
  console.error("org-worker error", err);
  return json({ detail: "Internal server error" }, 500);
});

// Register MCP before generic CORS; do not grant arbitrary origins event access.
app.route('/api/sync', syncEverythingRoutes((request, env) => handleEventMcp(request, env,
  (actor, payload) => createOrganization(env, actor, payload), governanceService(env.DB))));
app.all("/mcp", (c) => handleEventMcp(c.req.raw, c.env, async (actor, payload) => {
  return createOrganization(c.env, actor, payload);
}, governanceService(c.env.DB)));

export function governanceService(db: D1Database): GovernanceService {
  return {
    async read(operation, organizationId, args) {
      if (operation === 'list') {
        const filters = ['proposer_org_id = ?'];
        const binds: unknown[] = [organizationId];
        if (args.search) { filters.push('(lower(title) LIKE ? OR lower(body) LIKE ?)'); binds.push(`%${String(args.search).toLowerCase()}%`, `%${String(args.search).toLowerCase()}%`); }
        if (args.status) { filters.push('status = ?'); binds.push(args.status); }
        const rows = await db.prepare(`SELECT * FROM governance_motions WHERE ${filters.join(' AND ')} ORDER BY created_at DESC LIMIT ?`)
          .bind(...binds, args.limit || 100).all<GovernanceMotionRow>();
        return { motions: await Promise.all((rows.results || []).map(row => mapGovernanceMotion(db, row))) };
      }
      const row = await db.prepare('SELECT * FROM governance_motions WHERE id = ? AND proposer_org_id = ?')
        .bind(args.motionId, organizationId).first<GovernanceMotionRow>();
      if (!row) fail(404, 'Motion not found in this organization');
      const comments = await db.prepare('SELECT * FROM governance_comments WHERE motion_id = ? ORDER BY created_at ASC').bind(row.id).all();
      const amendments = await db.prepare('SELECT id, status, updated_at FROM governance_motions WHERE parent_motion_id = ? AND proposer_org_id = ? ORDER BY created_at ASC')
        .bind(row.id, organizationId).all();
      if (row.document_id) return await documentMotionDetail(db, row);
      return { motion: await mapGovernanceMotion(db, row), comments: comments.results || [], amendments: amendments.results || [],
        results: await formalVoteCounts(db, row.id, row.quorum_required) };
    },
    async execute(userId, action, motionId, payload) {
      const contact = await db.prepare('SELECT user_name FROM user_contact_pages WHERE user_id = ?').bind(userId).first<{ user_name: string }>();
      return await executeGovernanceAction(db, { id: userId, full_name: contact?.user_name || userId }, action, motionId, payload, false, true);
    },
  };
}
app.post("/mcp/uploads/event-media", (c) => handleEventMediaUpload(c.req.raw, c.env));
app.post("/mcp/uploads/organization-media", (c) => handleOrganizationMediaUpload(c.req.raw, c.env));
const oauthProtectedResourceMetadataResponse = (env: Env, request: Request) => Response.json(protectedResourceMetadata(env, request), { headers: { "cache-control": "no-store" } });
const oauthProtectedResourceMetadata = (c: { env: Env; req: { raw: Request } }) => {
  try { return oauthProtectedResourceMetadataResponse(c.env, c.req.raw); } catch (error) { return eventErrorResponse(error, c.env, c.req.raw); }
};
app.get("/.well-known/oauth-protected-resource", oauthProtectedResourceMetadata);
app.get("/.well-known/oauth-protected-resource/api/org/mcp", oauthProtectedResourceMetadata);
app.get("/.well-known/oauth-protected-resource/*", oauthProtectedResourceMetadata);

app.use("*", async (c, next) => {
  if (c.req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "access-control-allow-origin": "*",
        "access-control-allow-methods": "GET,HEAD,POST,PUT,PATCH,DELETE,OPTIONS",
        "access-control-allow-headers": "authorization,content-type,x-requested-with",
      },
    });
  }
  await next();
});

function deploymentHealth(c: { env: Env; req: { url: string }; header: (name: string, value: string) => void }, ok: boolean) {
  c.header("Cache-Control", "no-store");
  const url = new URL(c.req.url);
  return {
    ...(ok ? { ok: true } : {}),
    service: "org-worker",
    queueRecovery: {pushOutbox:1,payloadExpiryHours:23,dedupeRetentionDays:7},
    time: new Date().toISOString(),
    ...buildMetadata,
    workerVersionId: c.env.CF_VERSION_METADATA?.id ?? null,
    hostname: url.hostname,
    environment: c.env.ENV ?? "production",
  };
}

app.route('/api/network/orgs/public',organizationPeersRoutes());
app.route('/api/network/orgs/public',organizationBrandingRoutes());
app.route('/api/network/orgs',organizationRecognitionRoutes(currentUser));
app.route('/api/network/orgs',organizationMemberTitleRoutes(currentUser,eventErrorResponse));
app.route('/api/network/orgs',organizationPageStatisticsRoutes(currentUser,publicRequestOrigin));
app.route('/api/network/orgs',organizationPersonnelRoutes(currentUser));
app.route('/api/network',organizationInvitationRoutes(currentUser));
app.route('/api/network/events',venueRankingRoutes(currentUser));
app.route('/api/network/events',venueVoteRoutes(currentUser));
app.route('/api/network/events',presentationRoutes(currentUser));
app.route('/api/network/events',companyVoteRoutes(currentUser));
app.get('/api/network/venues/public/:id/events', async c => {
  const venueId = c.req.param('id');
  if (!await c.env.DB.prepare('SELECT id FROM venues WHERE id = ?').bind(venueId).first()) fail(404, 'Venue not found');
  const rows = await pastVenueEvents<EventRow>(c.env.DB, venueId);
  return c.json(await Promise.all(rows.map(row => mapEvent(c.env, c.req.raw, row))));
});
app.route('/api/network/venues',venueRoutes(currentUser,async(env,user,venue)=>{
  if(adminUser(user,env)||venue.created_by_user_id===user.id)return;
  if(venue.organization_id){await authorizeOrganization(env.DB,organizationActor(user,env),'manage',venue.organization_id);return;}
  fail(403,'Venue management access required');
}));
app.put('/api/network/events/:eventId/venues',async c=>{
  const user=await currentUser(c.env,c.req.raw);
  const row=await c.env.DB.prepare('SELECT * FROM events WHERE id = ?').bind(c.req.param('eventId')).first<EventRow>();
  if(!row)fail(404,'Event not found');
  await authorizeEventManager(c.env,user,row);
  return c.json({venues:await setEventVenues(c.env.DB,row.id,await c.req.json())});
});
const availability = availabilityRoutes(currentUser);
app.route("/api/availability", availability);
app.route("/api/orgs/:organization/availability", availability);
app.route("/api/meetings", memberMeetingRoutes(currentUser));
const tasks = userTaskRoutes(currentUser);
app.route("/api/tasks", tasks);
app.route("/api/orgs/:organization/tasks", tasks);
const onboarding = onboardingRoutes(currentUser);
app.route("/api/onboarding", onboarding);
app.route("/api/orgs/:organization/onboarding", onboarding);
app.route("/api/onboarding/settings", onboardingSettingsRoutes(currentUser));
app.route("/api/identity-membership", identityMembershipRoutes(currentUser));
app.route('/api/notifications/preferences', notificationPreferenceRoutes(currentUser));
app.route('/api/network', organizationFollowRoutes(currentUser, mapEvent));
app.route("/api/media/carousels", driveCarouselRoutes(currentUser));
app.route("/api/photo-tags", photoTagRoutes(async (env,request)=>organizationActor(await currentUser(env,request),env)));

app.get("/health", (c) => c.json(deploymentHealth(c, true)));
app.get("/version", (c) => c.json(deploymentHealth(c, false)));

app.route("/admin/nametags", nametagRoutes(async (env, request) => {
  const user = await currentUser(env, request);
  if (!adminUser(user, env)) fail(403, "Administrator access is required");
}));

app.get("/admin/me", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const isAdmin = adminUser(user, c.env);
  return c.json({ is_admin: isAdmin, is_sysadmin: isAdmin });
});

app.get("/api/session", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  c.header("Cache-Control", "private, no-store");
  return c.json({ authenticated: true, user_id: user.id });
});

// Use the existing portal identity so operators can diagnose MCP before its
// separate OAuth resource configuration is ready. Never return secret values.
app.get("/admin/mcp/status", async (c) => {
  c.header("Cache-Control", "no-store");
  const user = await currentUser(c.env, c.req.raw);
  if (!adminUser(user, c.env)) fail(403, "Administrator access is required");
  return c.json(checkEventConfiguration(c.env));
});

app.get('/api/network/contact/me/availability', async c => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await contactForUser(c.env, c.req.raw, user);
  c.header('Cache-Control', 'no-store');
  return c.json(await profileAvailability(c.env.DB, user.id, Boolean(row.enabled), true));
});
app.put('/api/network/contact/me/availability', async c => {
  const user = await currentUser(c.env, c.req.raw);
  const payload = await c.req.json().catch(() => null);
  if (!payload || typeof payload.public !== 'boolean' || Object.keys(payload).some(key => key !== 'public')) fail(400, 'Choose public or hidden availability');
  await c.env.DB.prepare(`INSERT INTO profile_availability_settings (user_id, public) VALUES (?, ?)
    ON CONFLICT(user_id) DO UPDATE SET public = excluded.public, updated_at = CURRENT_TIMESTAMP`).bind(user.id, payload.public ? 1 : 0).run();
  const row = await contactForUser(c.env, c.req.raw, user);
  c.header('Cache-Control', 'no-store');
  return c.json(await profileAvailability(c.env.DB, user.id, Boolean(row.enabled), true));
});
app.get('/api/network/contact/:slug/availability', async c => {
  const row = await c.env.DB.prepare('SELECT user_id, enabled FROM user_contact_pages WHERE slug = ?').bind(c.req.param('slug')).first<{user_id:string;enabled:number}>();
  if (!row) fail(404, 'Public profile not found');
  c.header('Cache-Control', 'no-store');
  const viewer = c.req.header('Authorization') ? await currentUser(c.env, c.req.raw) : null;
  return c.json(await profileAvailability(c.env.DB, row.user_id, Boolean(row.enabled), viewer?.id === row.user_id, new Date(), viewer?.id));
});
app.get("/api/network/contact/me", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await contactForUser(c.env, c.req.raw, user);
  return c.json(await mapContact(c.env, c.req.raw, row));
});

app.put("/api/network/contact/me", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await contactForUser(c.env, c.req.raw, user);
  const payload = (await c.req.json().catch(() => ({}))) as ContactPayload;
  await applyContactPayload(c.env, row, user, payload);
  const updated = await c.env.DB.prepare("SELECT * FROM user_contact_pages WHERE user_id = ?").bind(user.id).first<ContactRow>();
  return c.json(await mapContact(c.env, c.req.raw, updated!));
});

app.post("/api/network/contact/me/import", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await contactForUser(c.env, c.req.raw, user);
  const payload = (await c.req.json().catch(() => ({}))) as { source_url?: string };
  const sourceUrl = cleanUrl(payload.source_url);
  if (!sourceUrl) fail(400, "source_url is required");
  const importedAt = nowIso();
  await c.env.DB.prepare("UPDATE user_contact_pages SET source_profile_url = ?, source_profile_imported_at = ?, updated_at = ? WHERE user_id = ?")
    .bind(sourceUrl, importedAt, importedAt, user.id)
    .run();
  const updated = await c.env.DB.prepare("SELECT * FROM user_contact_pages WHERE user_id = ?").bind(row.user_id).first<ContactRow>();
  return c.json({ contact: await mapContact(c.env, c.req.raw, updated!), imported_fields: ["source_profile_url"], source_url: sourceUrl });
});

app.get("/api/network/notifications/summary", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const unread = await c.env.DB.prepare("SELECT count(*) AS n FROM user_notifications WHERE user_id = ? AND status = 'unread'")
    .bind(user.id)
    .first<{ n: number }>();
  const pendingConnections = await c.env.DB.prepare("SELECT count(*) AS n FROM user_connections WHERE recipient_user_id = ? AND status = 'pending'")
    .bind(user.id)
    .first<{ n: number }>();
  const tenant = await resolveGroupSite(c.env.DB, c.req.raw);
  const tasks = await c.env.DB.prepare("SELECT count(*) AS n FROM user_tasks WHERE group_site_id = ? AND user_id = ? AND status = 'pending'")
    .bind(tenant.id, user.id).first<{ n: number }>();
  return c.json({
    pending_task_count: Number(tasks?.n || 0),
    unread_count: Number(unread?.n || 0),
    pending_connections_count: Number(pendingConnections?.n || 0),
  });
});

app.get("/api/network/notifications", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const limit = Math.max(1, Math.min(Number.parseInt(c.req.query("limit") || "20", 10) || 20, 100));
  const rows = await c.env.DB.prepare(
    `SELECT * FROM user_notifications
     WHERE user_id = ? AND (? = 0 OR (type IN ('organization_event','support_ticket') AND status = 'unread'))
     ORDER BY created_at DESC,id DESC
     LIMIT ?`,
  )
    .bind(user.id, c.req.query('follow_events') === 'true' ? 1 : 0, limit)
    .all<NotificationRow>();
  return c.json((rows.results || []).map(mapNotification));
});

app.post("/api/network/notifications/read", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const readAt = nowIso();
  await c.env.DB.prepare("UPDATE user_notifications SET status = 'read', read_at = ? WHERE user_id = ? AND status = 'unread'")
    .bind(readAt, user.id)
    .run();
  return c.json({ ok: true, read_at: readAt });
});

app.get("/api/network/push/status", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const rows = await c.env.DB.prepare(
    "SELECT id FROM push_subscriptions WHERE user_id = ? AND enabled = 1 ORDER BY updated_at DESC",
  ).bind(user.id).all<{ id: string }>();
  return c.json({
    supported: true,
    configured: Boolean(c.env.PUSH_QUEUE && c.env.VAPID_PUBLIC_KEY && c.env.VAPID_PRIVATE_KEY && c.env.VAPID_SUBJECT),
    public_key: c.env.VAPID_PUBLIC_KEY || null,
    subscription_ids: (rows.results || []).map((row) => row.id),
  });
});

app.post("/api/network/push/subscriptions", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  if (!c.env.VAPID_PUBLIC_KEY) fail(503, "Web Push is not configured");
  let subscription;
  try {
    subscription = normalizeSubscription(await c.req.json());
  } catch (error) {
    fail(400, error instanceof Error ? error.message : "Invalid Web Push subscription");
  }
  const hash = await endpointHash(subscription!.endpoint);
  const now = nowIso();
  const existing = await c.env.DB.prepare(
    "SELECT id FROM push_subscriptions WHERE user_id = ? AND endpoint_hash = ?",
  ).bind(user.id, hash).first<{ id: string }>();
  const id = existing?.id || `subscription-${crypto.randomUUID()}`;
  await c.env.DB.prepare(
    `INSERT INTO push_subscriptions
     (id, user_id, endpoint, endpoint_hash, p256dh, auth, enabled, created_at, updated_at, last_seen_at)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?)
     ON CONFLICT(user_id, endpoint_hash) DO UPDATE SET
       endpoint = excluded.endpoint, p256dh = excluded.p256dh, auth = excluded.auth,
       enabled = 1, updated_at = excluded.updated_at, last_seen_at = excluded.last_seen_at`,
  ).bind(id, user.id, subscription!.endpoint, hash, subscription!.p256dh, subscription!.auth, now, now, now).run();
  const publicOrigin = new URL(c.env.PUBLIC_PORTAL_BASE_URL || c.req.url).origin;
  return c.json({
    id,
    gateway_url: `${publicOrigin}/api/org/api/network/push/matrix/_matrix/push/v1/notify`,
  }, 201);
});

app.delete("/api/network/push/subscriptions/:id", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  await c.env.DB.prepare(
    "UPDATE push_subscriptions SET enabled = 0, updated_at = ? WHERE id = ? AND user_id = ?",
  ).bind(nowIso(), c.req.param("id"), user.id).run();
  return c.json({ ok: true });
});

app.post("/api/network/push/matrix/_matrix/push/v1/notify", async (c) => {
  const payload = (await c.req.json().catch(() => ({}))) as { notification?: Parameters<typeof matrixJobs>[0] };
  const { jobs, rejected } = matrixJobs(payload.notification || {});
  for (const job of jobs) {
    const row = await c.env.DB.prepare(
      "SELECT id FROM push_subscriptions WHERE id = ? AND enabled = 1",
    ).bind(job.subscriptionId || "").first<{ id: string }>();
    if (!row) {
      if (job.subscriptionId) rejected.push(job.subscriptionId);
      continue;
    }
    await enqueueUserPush(c.env, job);
  }
  return c.json({ rejected: [...new Set(rejected)] });
});

app.get("/api/network/connections/requests", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const rows = await c.env.DB.prepare(
    `SELECT * FROM user_connections
     WHERE recipient_user_id = ? AND status = 'pending'
     ORDER BY requested_at DESC
     LIMIT 100`,
  )
    .bind(user.id)
    .all<ConnectionRow>();
  return c.json((rows.results || []).map((row) => mapConnection(row, user.id)));
});

app.post("/api/network/connections/request", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const payload = (await c.req.json().catch(() => ({}))) as { target_user_id?: string };
  const targetUserId = String(payload.target_user_id || "").trim();
  if (!targetUserId) fail(400, "target_user_id is required");
  if (targetUserId === user.id) fail(400, "Cannot connect to yourself");
  const target = await contactByUserId(c.env.DB, targetUserId);
  if (!target) fail(404, "Person not found");

  const pairKey = connectionPairKey(user.id, targetUserId);
  const now = nowIso();
  const existing = await c.env.DB.prepare("SELECT * FROM user_connections WHERE pair_key = ?")
    .bind(pairKey)
    .first<ConnectionRow>();
  if (existing?.status === "accepted" || existing?.status === "pending") {
    return c.json(mapConnection(existing, user.id));
  }

  const id = existing?.id || `conn-${crypto.randomUUID()}`;
  if (existing) {
    await c.env.DB.prepare(
      `UPDATE user_connections
       SET requester_user_id = ?, requester_user_name = ?, recipient_user_id = ?, recipient_user_name = ?,
           status = 'pending', requested_at = ?, responded_at = NULL, updated_at = ?
       WHERE id = ?`,
    )
      .bind(user.id, userName(user), targetUserId, target.user_name || "User", now, now, id)
      .run();
  } else {
    await c.env.DB.prepare(
      `INSERT INTO user_connections
       (id, pair_key, requester_user_id, requester_user_name, recipient_user_id, recipient_user_name, status, requested_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
    )
      .bind(id, pairKey, user.id, userName(user), targetUserId, target.user_name || "User", now, now)
      .run();
  }

  const notificationId = `note-${crypto.randomUUID()}`;
  await c.env.DB.prepare(
    `INSERT INTO user_notifications
     (id, user_id, type, actor_user_id, actor_user_name, entity_id, title, body, status, created_at)
     VALUES (?, ?, 'connection_request', ?, ?, ?, ?, ?, 'unread', ?)`,
  )
    .bind(
      notificationId,
      targetUserId,
      user.id,
      userName(user),
      id,
      "New connection request",
      `${userName(user)} wants to connect with you.`,
      now,
    )
    .run();
  await enqueueUserPush(c.env, {
    eventId: `notification:${notificationId}`,
    userId: targetUserId,
    title: "New connection request",
    body: `${userName(user)} wants to connect with you.`,
    deepLink: "/people",
  });

  const row = await c.env.DB.prepare("SELECT * FROM user_connections WHERE id = ?").bind(id).first<ConnectionRow>();
  return c.json(mapConnection(row!, user.id), 201);
});

async function respondToConnection(env: Env, request: Request, connectionId: string, status: "accepted" | "declined") {
  const user = await currentUser(env, request);
  const row = await env.DB.prepare("SELECT * FROM user_connections WHERE id = ?").bind(connectionId).first<ConnectionRow>();
  if (!row || row.recipient_user_id !== user.id || row.status !== "pending") fail(404, "Connection request not found");
  const now = nowIso();
  await env.DB.prepare("UPDATE user_connections SET status = ?, responded_at = ?, updated_at = ? WHERE id = ?")
    .bind(status, now, now, connectionId)
    .run();
  await env.DB.prepare("UPDATE user_notifications SET status = 'read', read_at = ? WHERE user_id = ? AND entity_id = ? AND type = 'connection_request'")
    .bind(now, user.id, connectionId)
    .run();
  if (status === "accepted") {
    const notificationId = `note-${crypto.randomUUID()}`;
    await env.DB.prepare(
      `INSERT INTO user_notifications
       (id, user_id, type, actor_user_id, actor_user_name, entity_id, title, body, status, created_at)
       VALUES (?, ?, 'connection_accepted', ?, ?, ?, ?, ?, 'unread', ?)`,
    )
      .bind(
        notificationId,
        row.requester_user_id,
        user.id,
        userName(user),
        connectionId,
        "Connection accepted",
        `${userName(user)} accepted your connection request.`,
        now,
      )
      .run();
    await enqueueUserPush(env, {
      eventId: `notification:${notificationId}`,
      userId: row.requester_user_id,
      title: "Connection accepted",
      body: `${userName(user)} accepted your connection request.`,
      deepLink: "/people",
    });
  }
  const updated = await env.DB.prepare("SELECT * FROM user_connections WHERE id = ?").bind(connectionId).first<ConnectionRow>();
  return mapConnection(updated!, user.id);
}

app.post("/api/network/connections/:id/accept", async (c) => c.json(await respondToConnection(c.env, c.req.raw, c.req.param("id"), "accepted")));
app.post("/api/network/connections/:id/decline", async (c) => c.json(await respondToConnection(c.env, c.req.raw, c.req.param("id"), "declined")));

async function publicContact(env: Env, request: Request, slug: string) {
  const requestedSlug = String(slug || "").trim();
  if (!requestedSlug) fail(404, "Public profile not found");
  let row = await env.DB.prepare("SELECT * FROM user_contact_pages WHERE slug = ? OR user_id = ?")
    .bind(requestedSlug, requestedSlug).first<ContactRow>();
  if (!row) {
    // Existing account profiles do not require an opt-in contact-page row.
    let member = await env.DB.prepare("SELECT user_id,user_name FROM (SELECT user_id,user_name,1 AS priority FROM portal_account_activity UNION ALL SELECT user_id,user_name,2 FROM organization_memberships WHERE status='active' UNION ALL SELECT user_id,name AS user_name,3 FROM ledger_accounts WHERE entity_type='individual') WHERE user_id=? ORDER BY priority LIMIT 1")
      .bind(requestedSlug).first<{user_id:string;user_name:string|null}>();
    if (!member && !directoryExcludedAccountIds.includes(requestedSlug)) {
      const identities=await loadDirectoryIdentities(env);
      const canonicalId=identities.aliases.find(alias=>alias.account_id===requestedSlug)?.canonical_user_id||requestedSlug;
      const identity=identities.people.find(person=>(identities.aliases.find(alias=>alias.account_id===person.user_id)?.canonical_user_id||person.user_id)===canonicalId);
      if(identity&&!directoryExcludedAccountIds.includes(canonicalId))member={user_id:canonicalId,user_name:identity.user_name};
    }
    if (!member) fail(404, "Public profile not found");
    row = {id:member.user_id,user_id:member.user_id,user_name:member.user_name&&!member.user_name.includes('@')?member.user_name:'User',
      user_email:null,slug:member.user_id,enabled:0,headline:null,bio:null,photo_url:null,email_public:null,phone_public:null,
      linkedin_url:null,github_url:null,x_url:null,website_url:null,links:'[]',source_profile_url:null,source_profile_imported_at:null,
      created_at:'',updated_at:''};
  }
  let owner = false;
  if (request.headers.has('Authorization')) {
    try { owner = (await currentUser(env, request)).id === row.user_id; } catch { /* Basic profiles remain public. */ }
  }
  const profile = await mapContact(env, request, row);
  if (!row.enabled && !owner) {
    profile.email_public = null; profile.phone_public = null;
    profile.linkedin_url = null; profile.github_url = null; profile.x_url = null; profile.website_url = null;
    profile.links = []; profile.source_profile_url = null; profile.source_profile_imported_at = null;
  }
  return profile;
}

type DirectoryPerson = {
  user_id: string; user_name: string; photo_url: string | null;
  contact_slug: string | null; contact_enabled: number; headline: string | null;
};

export async function directoryRows(env: Env, query: string, limit: number, offset: number) {
  const terms = query.slice(0,254).trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filter = terms.map(() => "instr(lower(p.user_name), ?) > 0").join(' AND ') || '1=1';
  // Presence in People is independent of permission to read contact details.
  const {aliases,people:registeredPeople} = await loadDirectoryIdentities(env);
  return (await env.DB.prepare(`WITH aliases AS (SELECT json_extract(value,'$.account_id') account_id,json_extract(value,'$.canonical_user_id') canonical_user_id FROM json_each(?)), known AS (
    SELECT user_id,user_name,1 AS priority FROM user_contact_pages
    UNION ALL SELECT user_id,user_name,2 FROM portal_account_activity
    UNION ALL SELECT user_id,user_name,3 FROM organization_memberships
    UNION ALL SELECT user_id,name,4 FROM ledger_accounts WHERE entity_type='individual'
    UNION ALL SELECT json_extract(value,'$.user_id'),json_extract(value,'$.user_name'),5 FROM json_each(?)
  ), canonical AS (SELECT COALESCE(i.canonical_user_id,k.user_id) user_id,k.user_id original_user_id,k.user_name,k.priority FROM known k LEFT JOIN aliases i ON i.account_id=k.user_id WHERE k.user_id NOT IN (SELECT value FROM json_each(?))), people AS (
    SELECT user_id,COALESCE(MAX(CASE WHEN priority=1 AND original_user_id=user_id THEN NULLIF(user_name,'') END),MAX(CASE WHEN priority=1 THEN NULLIF(user_name,'') END),MAX(NULLIF(user_name,'')),'Portal member') AS user_name
    FROM canonical WHERE user_id IS NOT NULL AND trim(user_id)<>'' GROUP BY user_id
  ) SELECT p.user_id,p.user_name,c.photo_url,
    COALESCE(c.slug,p.user_id) AS contact_slug,
    COALESCE(c.enabled,0) AS contact_enabled,
    c.headline AS headline
    FROM people p LEFT JOIN user_contact_pages c ON c.user_id=COALESCE((SELECT c0.user_id FROM user_contact_pages c0 WHERE c0.user_id=p.user_id),(SELECT i.account_id FROM aliases i JOIN user_contact_pages c1 ON c1.user_id=i.account_id WHERE i.canonical_user_id=p.user_id ORDER BY c1.enabled DESC,i.account_id LIMIT 1))
    WHERE p.user_id NOT IN (${directoryExcludedAccountIds.map(() => '?').join(',')})
      AND ${filter} ORDER BY lower(p.user_name),p.user_id LIMIT ? OFFSET ?`)
    .bind(JSON.stringify(aliases),JSON.stringify(registeredPeople),JSON.stringify(directoryExcludedAccountIds),...directoryExcludedAccountIds, ...terms, limit, offset).all<DirectoryPerson>()).results || [];
}

function directoryPerson(row: DirectoryPerson) {
  return {...row, contact_enabled: Boolean(row.contact_enabled)};
}

async function publicUsers(env: Env, _request: Request, query = "", limit = 40, offset = 0) {
  return (await directoryRows(env, query, limit, offset)).map(directoryPerson);
}

async function networkUsers(env: Env, request: Request, query = "", limit = 40, offset = 0) {
  const user = await currentUser(env, request);
  const rows = await directoryRows(env, query, limit, offset);
  const statuses = await connectionStatusMap(env.DB, user.id, rows.map(row => row.user_id));
  return rows.map(row => ({
    ...directoryPerson(row),
    connection_status: row.user_id === user.id ? "self" : statuses.get(row.user_id) || "none",
  }));
}

app.get('/api/admin/people', async c => {
  c.header('Cache-Control', 'no-store');
  const actor = await currentUser(c.env, c.req.raw);
  if (!adminUser(actor, c.env)) fail(403, 'Admin access required');
  const args = z.object({q:z.string().max(254).default(''),limit:z.coerce.number().int().min(1).max(100).default(40),offset:z.coerce.number().int().min(0).max(1000000).default(0)}).safeParse(c.req.query());
  if (!args.success) fail(400, 'Invalid pagination');
  const {q,limit,offset} = args.data;
  const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filter = terms.map(() => "instr(lower(p.user_name || ' ' || COALESCE(p.email,'')), ?) > 0").join(' AND ') || '1=1';
  const {aliases,people:registeredPeople} = await loadDirectoryIdentities(c.env);
  const rows = await c.env.DB.prepare(`WITH aliases AS (SELECT json_extract(value,'$.account_id') account_id,json_extract(value,'$.canonical_user_id') canonical_user_id FROM json_each(?)), known AS (
    SELECT user_id,user_name,user_email AS email,1 AS priority FROM user_contact_pages
    UNION ALL SELECT user_id,user_name,email,2 FROM portal_account_activity
    UNION ALL SELECT user_id,user_name,user_email,3 FROM organization_memberships
    UNION ALL SELECT user_id,name,email,4 FROM ledger_accounts WHERE entity_type='individual'
    UNION ALL SELECT json_extract(value,'$.user_id'),json_extract(value,'$.user_name'),NULL,5 FROM json_each(?)
  ), canonical AS (SELECT COALESCE(i.canonical_user_id,k.user_id) user_id,k.user_id original_user_id,k.user_name,k.email,k.priority FROM known k LEFT JOIN aliases i ON i.account_id=k.user_id WHERE k.user_id NOT IN (SELECT value FROM json_each(?))), people AS (
    SELECT user_id, COALESCE(MAX(CASE WHEN priority=1 AND original_user_id=user_id THEN NULLIF(user_name,'') END),MAX(CASE WHEN priority=1 THEN NULLIF(user_name,'') END),MAX(NULLIF(user_name,'')),'Portal member') AS user_name,
      MAX(NULLIF(email,'')) AS email FROM canonical WHERE user_id IS NOT NULL AND trim(user_id)<>'' GROUP BY user_id
  ) SELECT p.*,c.slug AS contact_slug,COALESCE(c.enabled,0) AS contact_enabled,
      a.last_active_at FROM people p LEFT JOIN user_contact_pages c ON c.user_id=COALESCE((SELECT c0.user_id FROM user_contact_pages c0 WHERE c0.user_id=p.user_id),(SELECT i.account_id FROM aliases i JOIN user_contact_pages c1 ON c1.user_id=i.account_id WHERE i.canonical_user_id=p.user_id ORDER BY c1.enabled DESC,i.account_id LIMIT 1))
      LEFT JOIN portal_account_activity a ON a.user_id=p.user_id
      WHERE p.user_id NOT IN (${directoryExcludedAccountIds.map(() => '?').join(',')})
        AND ${filter} ORDER BY lower(p.user_name),p.user_id LIMIT ? OFFSET ?`)
    .bind(JSON.stringify(aliases),JSON.stringify(registeredPeople),JSON.stringify(directoryExcludedAccountIds),...directoryExcludedAccountIds,...terms,limit+1,offset).all();
  const people = rows.results || [];
  return c.json({users:people.slice(0,limit).map(person => ({...person,contact_enabled:Boolean(person.contact_enabled)})),nextOffset:people.length>limit?offset+limit:null});
});

app.post("/api/network/ingest/calendar", async (c) => {
  const configuredToken = c.env.ORG_INGEST_TOKEN || "";
  if (!configuredToken) fail(503, "Calendar ingest is not configured");
  const provided = bearerToken(c.req.raw);
  if (provided !== configuredToken) fail(401, "Invalid ingest token");
  const payload = (await c.req.json().catch(() => ({}))) as CalendarIngestPayload;
  const orgs = Array.isArray(payload.organizations) ? payload.organizations : [];
  const events = Array.isArray(payload.events) ? payload.events : [];

  const collections = await calendarCollectionOptions(c.env.DB, payload);
  let insertedOrUpdatedOrgs = 0;
  let insertedOrUpdatedEvents = 0;
  for (const raw of orgs) {
    if (!raw || typeof raw !== "object") continue;
    const row = await upsertOrganization(c.env.DB, raw);
    if (row) insertedOrUpdatedOrgs += 1;
  }
  for (const raw of events) {
    if (!raw || typeof raw !== "object") continue;
    const existing = collections.preserveExisting && typeof raw.ingest_key === 'string'
      ? await c.env.DB.prepare('SELECT * FROM events WHERE ingest_key = ?').bind(raw.ingest_key).first<EventRow>()
      : null;
    const row = existing || await upsertEvent(c.env, raw);
    if (row) {
      await addCalendarCollections(c.env.DB, row.id, collections.organizationIds, existing ? raw.tags : undefined);
      await linkEventSupportRecords(c.env.DB, row, raw.support_record_ids, await eventPublicUrl(c.env,c.req.raw,row.slug));
      insertedOrUpdatedEvents += 1;
    }
  }

  return c.json({
    ok: true,
    organizations: insertedOrUpdatedOrgs,
    events: insertedOrUpdatedEvents,
  });
});

app.get("/api/network/replication/snapshot", async c => {
  if (c.env.ORGANIZATION_REPLICA_SOURCE) return c.json({detail:"Fetch snapshots from the authoritative primary"},409);
  const key = new Request(c.req.url);
  const cache = await caches.open("organization-snapshots-v3");
  let response = await cache.match(key);
  if (!response) {
    response = await organizationSnapshot(c.env.DB, key);
    c.executionCtx.waitUntil(cache.put(key,response.clone()));
  }
  if (snapshotEtagMatches(c.req.header("If-None-Match"),response.headers.get("ETag"))) return new Response(null,{status:304,headers:response.headers});
  return response;
});
app.get("/api/network/replication/status", async c => { c.header("Cache-Control","no-store"); return c.json(await replicaStatus(c.env)); });

app.get('/api/network/search', async c => {
  c.header('Cache-Control','no-store');
  c.header('Vary','Authorization');
  const q = (c.req.query('q') || '').trim().slice(0,200);
  const limit = Math.max(1,Math.min(Number.parseInt(c.req.query('limit') || '40',10) || 40,40));
  const user = c.req.header('Authorization') ? await currentUser(c.env,c.req.raw) : null;
  if (q.length < 2) return c.json({orgs:[],events:[],users:[],personalized:Boolean(user)});
  const candidates = 160; // Same candidate pool for header suggestions and the full results page.
  const publicPaths = ['/api/network/orgs/public','/api/network/users/public'];
  const [responses, eventRows] = await Promise.all([Promise.all(publicPaths.map(path => {
    const url = new URL(path,c.req.url);
    url.search = new URLSearchParams({q,limit:String(candidates),upcoming_only:'true'}).toString();
    const headers = new Headers(c.req.raw.headers);
    headers.delete('Authorization');
    return app.fetch(new Request(url,{headers}),c.env,c.executionCtx);
  })), publicEventSearchRows(c.env,q,candidates,true)]);
  if (responses.some(response=>!response.ok)) fail(503,'Search is temporarily unavailable.');
  const [orgs,users] = await Promise.all(responses.map(response=>response.json())) as [SearchResults['orgs'],SearchResults['users']];
  // Search cards need public display fields, not per-event venue/media enrichment.
  const events = eventRows.map(row => ({ id: row.id, title: row.title, slug: row.slug, description: row.description,
    starts_at: row.starts_at, ends_at: row.ends_at, location: row.location, image_url: row.image_url,
    organization_name: row.organization_name || row.host_org_name, host_org_name: row.organization_name || row.host_org_name,
    host_org_id: row.host_org_id, host_user_id: row.host_user_id, tags: parseJsonArray(row.tags) }));
  const results = user ? await personalizeSearch(c.env.DB,user.id,q,{orgs,events,users}) : {orgs,events,users};
  return c.json({orgs:results.orgs.slice(0,limit),events:results.events.slice(0,limit),users:results.users.slice(0,limit),personalized:Boolean(user)});
});
app.get("/api/network/orgs/public", async (c) => {
  const q = (c.req.query("q") || "").trim();
  const limit = Math.max(1, Math.min(Number.parseInt(c.req.query("limit") || "300", 10) || 300, 500));
  const offset = Math.max(0, Math.min(Number.parseInt(c.req.query("offset") || "0", 10) || 0, 100000));
  // Match text before running activity/ownership subqueries. Every organization
  // remains searchable; there is no pre-ranking candidate cap.
  const relevance = new Map<string,number>();
  const matchingIds: string[] = [];
  if (q) {
    const searchable = await c.env.DB.prepare('SELECT o.id, o.name, o.description, o.slug, o.tags, o.city FROM organizations o').all<OrganizationRow>();
    const score = createSearchScorer(q);
    for (const row of searchable.results || []) {
      const value = score([row.name,row.description,row.slug,row.tags,row.city]);
      if (value > 0) { relevance.set(row.id,value); matchingIds.push(row.id); }
    }
    if (!matchingIds.length) return publicDataResponse(c.req.raw, []);
  }
  const rows = await c.env.DB.prepare(
    `SELECT o.*,
      (SELECT count(*) FROM events e WHERE e.host_org_id = o.id AND (COALESCE(e.starts_at,e.event_date) IS NULL OR COALESCE(e.starts_at,e.event_date) >= date('now'))) AS upcoming_events_count,
      (SELECT count(*) FROM organization_feedback f WHERE f.organization_id = o.id) AS feedback_count,
      (SELECT count(*) FROM organization_feedback f WHERE f.organization_id = o.id AND f.rating = 'positive') AS feedback_positive_count,
      (SELECT count(*) FROM organization_feedback f WHERE f.organization_id = o.id AND f.rating = 'concern') AS feedback_concern_count,
      (SELECT own.owner_user_id FROM organization_ownerships own WHERE own.organization_id = o.id AND own.status = 'active') AS claimed_by_user_id,
      (SELECT own.id FROM organization_ownerships own WHERE own.organization_id = o.id AND own.status = 'active') AS ownership_id,
      (SELECT count(*) FROM organization_memberships m WHERE m.organization_id = o.id AND m.status = 'active') AS membership_count,
      (SELECT count(*) FROM organization_ownership_challenges ch WHERE ch.organization_id = o.id AND ch.status = 'open') AS pending_challenges_count
     FROM organizations o
     ${q ? "WHERE o.id IN (SELECT value FROM json_each(?))" : ""}
     ORDER BY membership_count DESC, (feedback_positive_count - feedback_concern_count) DESC, upcoming_events_count DESC, lower(o.name) ASC, o.id ASC
     ${q ? "" : "LIMIT ? OFFSET ?"}`,
  )
    .bind(...(q ? [JSON.stringify(matchingIds)] : [limit, offset]))
    .all<OrganizationRow & { upcoming_events_count: number }>();
  const rankedRows = q
    ? (rows.results || []).sort((a,b) => relevance.get(b.id)! - relevance.get(a.id)! || compareOrganizationActivity(a,b)).slice(offset,offset + limit)
    : (rows.results || []);
  return publicDataResponse(c.req.raw, rankedRows.map((row) => mapOrganization(row, Number(row.upcoming_events_count || 0))));
});

app.get("/api/network/orgs/public/:slug", async (c) => {
  const row = await c.env.DB.prepare(
    `SELECT o.*,
      (SELECT own.owner_user_id FROM organization_ownerships own WHERE own.organization_id = o.id AND own.status = 'active') AS claimed_by_user_id,
      (SELECT own.id FROM organization_ownerships own WHERE own.organization_id = o.id AND own.status = 'active') AS ownership_id,
      (SELECT count(*) FROM organization_memberships m WHERE m.organization_id = o.id AND m.status = 'active') AS membership_count,
      (SELECT count(*) FROM organization_feedback f WHERE f.organization_id = o.id) AS feedback_count,
      (SELECT count(*) FROM organization_feedback f WHERE f.organization_id = o.id AND f.rating = 'positive') AS feedback_positive_count,
      (SELECT count(*) FROM organization_feedback f WHERE f.organization_id = o.id AND f.rating = 'concern') AS feedback_concern_count,
      (SELECT count(*) FROM organization_ownership_challenges ch WHERE ch.organization_id = o.id AND ch.status = 'open') AS pending_challenges_count
     FROM organizations o WHERE o.slug = ? OR o.id = ?`,
  )
    .bind(slugify(c.req.param("slug")), c.req.param("slug"))
    .first<OrganizationRow>();
  if (!row) fail(404, "Organization not found");
  const count = await c.env.DB.prepare("SELECT count(*) AS n FROM events WHERE host_org_id = ? AND (starts_at IS NULL OR starts_at >= datetime('now'))")
    .bind(row.id)
    .first<{ n: number }>();
  c.header('Cache-Control','no-store');
  return c.json({ ...mapOrganization(row, Number(count?.n || 0)), candidates: await organizationCandidates(c.env.DB,row.id), public_url: await orgPublicUrl(c.env, c.req.raw, row.slug), ...await organizationGroupHome(c.env, c.req.raw, row) });
});

app.get('/api/network/evidence-groups/public',async c=>{
 const handle=c.req.query('org')||'';
 if(!handle||handle.length>300)return c.json({error:'Invalid organization reference'},400);
 c.header('Cache-Control','no-store');
 return c.json({group:await organizationEvidenceGrouping(c.env.DB,handle)});
});
app.get('/api/network/orgs/:organizationId/evidence-group/access',async c=>{
 if(c.env.ORGANIZATION_REPLICA_SOURCE)return c.json({canManage:false,reason:'Edit shared groupings on the authoritative portal.'});
 const user=await currentUser(c.env,c.req.raw);c.header('Cache-Control','no-store');
 try{await authorizeOrganization(c.env.DB,organizationActor(user,c.env),'manage',c.req.param('organizationId'));return c.json({canManage:true});}
 catch(error){return eventErrorResponse(error,c.env,c.req.raw);}
});
app.get('/api/network/orgs/:organizationId/evidence-group/history',async c=>{
 c.header('Cache-Control','no-store');
 try{return c.json(await evidenceGroupingHistory(c.env.DB,c.req.param('organizationId'),Number(c.req.query('offset')||0)));}
 catch(error){return eventErrorResponse(error,c.env,c.req.raw);}
});
app.put('/api/network/orgs/:organizationId/evidence-group',bodyLimit({maxSize:4096}),async c=>{
 const user=await currentUser(c.env,c.req.raw);
 try{return c.json({group:await changeOrganizationEvidenceGrouping(c.env.DB,organizationActor(user,c.env),c.req.param('organizationId'),await c.req.json(),federalStores(c.env))});}
 catch(error){return eventErrorResponse(error,c.env,c.req.raw);}
});

app.get('/api/network/initiatives/public',async c=>{
  const rawOffset=c.req.query('offset')||'0';
  if(!/^\d+$/.test(rawOffset))return c.json({error:'Invalid initiative offset'},400);
  c.header('Cache-Control','no-store');return c.json(await publicInitiatives(c.env.DB,Number(rawOffset),c.req.query('q')||'',c.req.query('status')||'all'));
});
app.get('/api/network/initiatives/public/:id/history',async c=>{
  const offset=Math.max(0,Math.min(100000,Number.parseInt(c.req.query('offset')||'0',10)||0));c.header('Cache-Control','no-store');return c.json(await initiativeHistory(c.env.DB,c.req.param('id'),offset));
});
app.get('/api/network/initiatives/access',async c=>{
  if(c.env.ORGANIZATION_REPLICA_SOURCE)return c.json({detail:'Check management access on the authoritative portal'},409);
  const user=await currentUser(c.env,c.req.raw);c.header('Cache-Control','no-store');
  return c.json(await initiativeAccess(c.env.DB,organizationActor(user,c.env)));
});
app.post('/api/network/initiatives',bodyLimit({maxSize:32768}),async c=>{
  const user=await currentUser(c.env,c.req.raw);
  try{return c.json(await saveInitiative(c.env.DB,organizationActor(user,c.env),await c.req.json().catch(()=>{throw new EventIntegrationError(400,'Invalid JSON')})));}
  catch(error){return eventErrorResponse(error,c.env,c.req.raw)}
});

// Version-pinned, bounded public graph exports from the authoritative transaction DB.
app.get('/api/network/ecosystem/public/:collection',async c=>{
 try {
  const after=c.req.query('after')||'';
  if(after.length>2000)return c.json({error:'Invalid public cursor'},400);
  c.header('Cache-Control','no-store');
  return c.json(c.req.param('collection')==='native' ? await publicEcosystemNativeRecords(c.env.DB,after,c.req.query('limit')===undefined?500:Number(c.req.query('limit')),federalStores(c.env)) :
   await publicEcosystemRecords(c.env.DB,c.req.param('collection'),after,c.req.query('datasetId')));
 }catch(error){return eventErrorResponse(error,c.env,c.req.raw);}
});

app.get("/api/network/relationships/public", async (c) => {
  const offset = Math.max(0, Math.min(Number.parseInt(c.req.query("offset") || "0", 10) || 0, 100000));
  c.header("Cache-Control", "public, max-age=60");
  return publicDataResponse(c.req.raw, await publicRelationshipRecords(c.env.DB, offset));
});

app.get("/api/network/orgs/public/:slug/support", async (c) => {
  const offset = Math.max(0, Math.min(Number.parseInt(c.req.query("offset") || "0", 10) || 0, 100000));
  try { return publicDataResponse(c.req.raw, await organizationSupport(c.env.DB, c.req.param("slug"), offset)); }
  catch (error) { return eventErrorResponse(error, c.env, c.req.raw); }
});

app.get("/api/network/orgs/public/:slug/financing", async c => {
  try { c.header("Cache-Control", "public, max-age=60"); return c.json({...await financingAgencyReport(c.env.DB,c.req.param("slug")),consistency:await replicaStatus(c.env)}); }
  catch(error) { return eventErrorResponse(error,c.env,c.req.raw); }
});
app.get("/api/network/financing/recipients/:id", async c => {
  try { c.header("Cache-Control", "public, max-age=60"); return c.json(await financingRecipientReport(c.env.DB,c.req.param("id"))); }
  catch(error) { return eventErrorResponse(error,c.env,c.req.raw); }
});
app.post("/api/network/orgs/:organizationId/financing/import", async c => {
  const user=await currentUser(c.env,c.req.raw);
  try { return c.json(await importFinancing(c.env.DB,organizationActor(user,c.env),{...await c.req.json<Record<string,unknown>>(),organizationId:c.req.param("organizationId")})); }
  catch(error) { return eventErrorResponse(error,c.env,c.req.raw); }
});

app.post("/api/network/orgs/:organizationId/support/import", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  try { return c.json(await importOrganizationEvidence(c.env.DB, organizationActor(user,c.env),
    { ...await c.req.json<Record<string,unknown>>(), organizationId:c.req.param("organizationId") })); }
  catch(error) { return eventErrorResponse(error,c.env,c.req.raw); }
});

app.post("/api/network/orgs/:organizationId/support/:operation", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const operation = c.req.param("operation");
  if (operation !== "record" && operation !== "void") fail(404, "Support operation not found");
  const payload = await c.req.json<Record<string, unknown>>().catch(() => { throw new HTTPException(400, { message: "Invalid JSON" }); });
  try {
    return c.json(await runSupportOperation(c.env.DB, organizationActor(user, c.env), operation,
      { ...payload, organizationId: c.req.param("organizationId") }));
  } catch (error) { return eventErrorResponse(error, c.env, c.req.raw); }
});

app.get("/api/transactions/master", async (c) => {
  await currentUser(c.env, c.req.raw);
  const limit = Math.max(1, Math.min(Number.parseInt(c.req.query("limit") || "50", 10) || 50, 200));
  const offset = Math.max(0, Math.min(Number.parseInt(c.req.query("offset") || "0", 10) || 0, 100000));
  const rows = await c.env.DB.prepare("SELECT * FROM master_transaction_records ORDER BY timestamp DESC, id LIMIT ? OFFSET ?")
    .bind(limit, offset).all();
  c.header("Cache-Control", "no-store");
  return c.json(rows.results);
});

app.get("/api/network/orgs/public/:slug/poster-images", async c => {
  const org = await organizationByIdOrSlug(c.env.DB, c.req.param("slug"));
  if (!org) fail(404, "Organization not found");
  const images = await posterGallery(c.env.DB, org, true);
  return c.json(images.map(({ image_key, ...image }) => image), 200, { "cache-control": "no-store" });
});

app.get("/api/network/orgs/public/:slug/flyer.svg", async c => {
  const org = await organizationByIdOrSlug(c.env.DB, c.req.param("slug"));
  if (!org) fail(404, "Organization not found");
  const format = flyerFormat(c.req.query("format") || null);
  const theme = flyerTheme(c.req.query("theme") || null);
  const requestedBackground = flyerBackground(c.req.query("background") || null);
  const background = ["solid", "gradient", "gallery"].includes(requestedBackground) ? requestedBackground : "solid";
  let backgroundImage: string | undefined;
  if (background === "gallery") {
    const media = (await posterGallery(c.env.DB, org, true)).find(item => item.id === c.req.query("mediaId"));
    if (!media) fail(404, "Gallery image is not available");
    if (media.image_key) {
      const object = await publicMediaObject(c.env.SCAN_IMAGES, media.image_key);
      if (!object) fail(404, "Gallery image is not available");
      const mime = object.httpMetadata?.contentType?.split(";")[0];
      if (!mime || !["image/png", "image/jpeg", "image/webp", "image/gif"].includes(mime) || object.size > 8 * 1024 * 1024) {
        await object.body.cancel(); fail(400, "Unsupported gallery image");
      }
      backgroundImage = `data:${mime};base64,${arrayBufferToBase64(await object.arrayBuffer())}`;
    } else backgroundImage = await posterGalleryImage(media.url);
    if (!backgroundImage) fail(400, "Gallery image could not be loaded or is unsupported");
  }
  const includeEvents = c.req.query("includeEvents") === "true";
  const events = includeEvents ? await organizationPosterEvents(c.env.DB, org.id) : [];
  const pages = includeEvents ? organizationPosterPages(events, format) : [[]];
  const page = Math.min(pages.length, Math.max(1, Number.parseInt(c.req.query("page") || "1", 10) || 1));
  const publicUrl = await orgPublicUrl(c.env, c.req.raw, org.slug);
  const requestedLink = c.req.query("link") || "portal";
  const links = readOrganizationLinks(org.links_json);
  // Organization posters never offer an event conversation or an arbitrary URL.
  const target = requestedLink === "group-chat" ? `${publicUrl.replace(/\/orgs\/[^/]+$/, '')}/chat?${new URLSearchParams({start:'org',org:org.slug})}`
    : posterLinkTarget(publicUrl, requestedLink === 'event-chat' ? 'portal' : requestedLink, [canonicalOrganizationHref(org.source_url, org.slug)], org.slug, links);
  const branding=await organizationPortalByOrg(c.env.DB,org);
  const brandLogo=branding?.brand_image_path?await posterGalleryImage(branding.brand_image_path):undefined;
  const svg = await renderEventPoster({ title: includeEvents ? 'What’s coming up' : org.name, description: org.description, location: org.city }, target, format,
    { name: org.name,tagline:branding?.tagline,logo:brandLogo }, theme, { organization: true, background, backgroundImage,
      elements:parsePosterElements(c.req.query('elements')||null),chatLink: requestedLink === 'group-chat', agenda: includeEvents ? { lines: pages[page - 1], page, pages: pages.length } : undefined });
  return new Response(svg, {headers: {"content-type":"image/svg+xml; charset=utf-8", "cache-control":"no-store",
    "x-poster-pages":String(pages.length), "x-poster-page":String(page), "x-poster-events":String(events.length)}});
});

app.get("/api/network/orgs/public/:slug/events", async (c) => {
  const org = await c.env.DB.prepare("SELECT * FROM organizations WHERE slug = ?")
    .bind(slugify(c.req.param("slug")))
    .first<OrganizationRow>();
  if (!org) return c.json([]);
  const limit = Math.max(1, Math.min(Number.parseInt(c.req.query("limit") || "60", 10) || 60, 200));
  const offset = Math.max(0, Number.parseInt(c.req.query("offset") || "0", 10) || 0);
  const hostedOnly = c.req.query("hosted_only") === "true";
  const upcomingOnly = c.req.query("upcoming_only") === "true";
  const rows = await c.env.DB.prepare(
    `SELECT e.*, o.name AS organization_name, o.slug AS organization_slug, o.image_url AS organization_image_url, o.links_json AS organization_links_json
     FROM events e
     LEFT JOIN organizations o ON o.id = e.host_org_id
     WHERE (e.host_org_id = ? OR (? = 0 AND (
       EXISTS (SELECT 1 FROM event_organizations eo WHERE eo.event_id = e.id AND eo.organization_id = ?)
       OR EXISTS (SELECT 1 FROM json_each(CASE WHEN json_valid(e.event_links_json) THEN e.event_links_json ELSE '[]' END) link
         WHERE json_extract(CASE WHEN link.type = 'object' THEN link.value ELSE '{}' END, '$.url') LIKE 'https://%'
         AND NULLIF(?, '') IS NOT NULL
         AND rtrim(lower(json_extract(CASE WHEN link.type = 'object' THEN link.value ELSE '{}' END, '$.url')), '/') = rtrim(lower(?), '/'))
       OR EXISTS (SELECT 1 FROM event_submissions s JOIN organization_support_records r
         ON r.id = 'presentation:' || s.event_id || ':' || s.submission_id
         WHERE s.event_id = e.id AND s.organization_id = ? AND s.status IN ('submitted','accepted')
         AND s.expires_at > strftime('%Y-%m-%dT%H:%M:%fZ','now') AND r.status != 'voided' AND r.support_kind = 'in_kind')
     )))
     ${upcomingOnly ? "AND ((e.starts_at IS NOT NULL AND julianday(COALESCE(e.ends_at, e.starts_at)) >= julianday('now')) OR (e.starts_at IS NULL AND e.event_date >= date('now')))" : ""}
     ORDER BY COALESCE(e.starts_at,e.event_date,e.created_at) ${upcomingOnly ? "ASC" : "DESC"}, e.id ASC
     LIMIT ? OFFSET ?`,
  )
    .bind(org.id, hostedOnly ? 1 : 0, org.id, org.source_url || "", org.source_url || "", org.id, limit, offset)
    .all<EventRow>();
  return c.json(await Promise.all((rows.results || []).map((row) => mapEvent(c.env, c.req.raw, row))));
});

app.get("/api/network/orgs/public/:slug/admins", async (c) => {
  const organization = await organizationByIdOrSlug(c.env.DB, c.req.param("slug"));
  if (!organization) fail(404, "Organization not found");
  const rows = await c.env.DB.prepare(
    `SELECT user_id, user_name, role
     FROM organization_memberships
     WHERE organization_id = ? AND status = 'active' AND role IN ('owner', 'administrator')
     ORDER BY CASE role WHEN 'owner' THEN 0 ELSE 1 END, lower(COALESCE(user_name, user_id))`,
  ).bind(organization.id).all<Record<string, unknown>>();
  return c.json(rows.results || []);
});
app.get("/api/network/orgs/public/:slug/chat-feed", (c) => c.json({ organization_slug: c.req.param("slug"), rooms: [] }));

app.get("/api/network/orgs/public/:slug/media/:mediaId", async (c) => {
  const row = await c.env.DB.prepare("SELECT * FROM organizations WHERE slug = ?")
    .bind(slugify(c.req.param("slug")))
    .first<OrganizationRow>();
  if (!row) fail(404, "Organization not found");
  const media = parseOrganizationMedia(row.media_json).find((item) => item.id === c.req.param("mediaId"));
  if (!media?.image_key || !c.env.SCAN_IMAGES) fail(404, "Organization media is not available");
  const object = await publicMediaObject(c.env.SCAN_IMAGES, media.image_key);
  if (!object) fail(404, "Organization media is not available");
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("cache-control", "public, max-age=31536000, immutable");
  return new Response(object.body, { status: 200, headers });
});

async function publicEventSearchRows(env: Env, q: string, limit: number, upcomingOnly: boolean, offset = 0) {
  const filters: string[] = [];
  if (upcomingOnly) {
    filters.push("(COALESCE(e.starts_at,e.event_date) IS NULL OR COALESCE(e.starts_at,e.event_date) >= date('now'))");
  }
  const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
  // Score every eligible event before limiting. A chronological candidate cap
  // silently hides strong matches scheduled beyond the busiest upcoming dates.
  let rankedIds: string[] | undefined;
  if (q) {
    type SearchRow = Pick<EventRow, 'id' | 'title' | 'description' | 'location' | 'organization_name' | 'host_org_name' | 'slug' | 'tags' | 'city'>;
    const searchable = await env.DB.prepare(
      `SELECT e.id, e.title, e.description, e.location, o.name AS organization_name,
              e.host_org_name, e.slug, e.tags, e.city
       FROM events e
       LEFT JOIN organizations o ON o.id = e.host_org_id
       ${where}
       ORDER BY COALESCE(e.starts_at,e.event_date,e.created_at) ${upcomingOnly ? "ASC" : "DESC"}, e.id ASC`,
    ).all<SearchRow>();
    rankedIds = rankSearchResults(
      searchable.results || [], q,
      row => [row.title, row.description, row.location, row.organization_name, row.host_org_name, row.slug, row.tags, row.city],
      offset + limit,
    ).slice(offset, offset + limit).map(row => row.id);
    if (!rankedIds.length) return [];
  }
  // Fetch full display records only for the selected matches. A single JSON
  // parameter avoids growing the SQL bind count with the result limit.
  const rows = await env.DB.prepare(
    `SELECT e.*, o.name AS organization_name, o.slug AS organization_slug, o.image_url AS organization_image_url, o.links_json AS organization_links_json
     FROM events e
     LEFT JOIN organizations o ON o.id = e.host_org_id
     ${rankedIds ? "WHERE e.id IN (SELECT value FROM json_each(?))" : where}
     ORDER BY COALESCE(e.starts_at,e.event_date,e.created_at) ${upcomingOnly ? "ASC" : "DESC"}, e.id ASC
     LIMIT ? OFFSET ?`,
  )
    .bind(...(rankedIds ? [JSON.stringify(rankedIds), limit, 0] : [limit, offset]))
    .all<EventRow>();
  if (!rankedIds) return rows.results || [];
  const byId = new Map((rows.results || []).map(row => [row.id, row]));
  return rankedIds.flatMap(id => {
    const row = byId.get(id);
    return row ? [row] : [];
  });
}

app.route("/api/network", eventRecommendationRoutes(currentUser, mapEvent));

app.get("/api/network/events/public", async (c) => {
  const q = (c.req.query("q") || "").trim();
  const upcomingOnly = (c.req.query("upcoming_only") || "true").toLowerCase() !== "false";
  const limit = Math.max(1, Math.min(Number.parseInt(c.req.query("limit") || "120", 10) || 120, 500));
  const offset = Math.max(0, Math.min(Number.parseInt(c.req.query('offset') || '0', 10) || 0, 100000));
  const rankedRows = await publicEventSearchRows(c.env,q,limit,upcomingOnly,offset);
  return c.json(await Promise.all(rankedRows.map((row) => mapEvent(c.env, c.req.raw, row))));
});

app.get("/api/network/events/public/:slug", async (c) => {
  const row = await publicEventBySlug(c.env.DB, c.req.param("slug"));
  if (!row) fail(404, "Event not found");
  return c.json(await mapEvent(c.env, c.req.raw, row));
});

app.get("/api/network/events/public/:slug/media/:mediaId", async (c) => {
  const row = await publicEventBySlug(c.env.DB, c.req.param("slug"));
  if (!row) fail(404, "Event not found");
  const media = parseEventMedia(row.media_json).find((item) => item.id === c.req.param("mediaId"));
  if (!media?.image_key || !c.env.SCAN_IMAGES) fail(404, "Event media is not available");
  const object = await publicMediaObject(c.env.SCAN_IMAGES, media.image_key);
  if (!object) fail(404, "Event media is not available");
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("cache-control", "public, max-age=31536000, immutable");
  return new Response(object.body, { status: 200, headers });
});

app.get("/api/network/events/public/:slug/poster-images", async (c) => {
  const row = await publicEventBySlug(c.env.DB, c.req.param("slug"));
  if (!row) fail(404, "Event not found");
  const images = await posterGallery(c.env.DB, row);
  return c.json(images.map(({ image_key, ...image }) => image), 200, { "cache-control": "no-store" });
});

app.get("/api/network/events/public/:slug/flyer.svg", async (c) => {
  const row = await publicEventBySlug(c.env.DB, c.req.param("slug"));
  if (!row) fail(404, "Event not found");
  const format = flyerFormat(c.req.query("format") || c.req.query("size") || null);
  const theme = flyerTheme(c.req.query("theme") || c.req.query("mode") || null);
  const background = flyerBackground(c.req.query("background") || c.req.query("bg") || null);
  const svg = await eventFlyerSvg(c.env, c.req.raw, row, format, theme, background, c.req.query("backgroundOnly") === "true", c.req.query("mediaId") || "");
  const dispositionName = `${row.slug}-${format === "postcard" ? "4x6" : format}${theme === "dark" ? "-dark" : ""}${background !== "solid" ? `-${background}` : ""}-flyer.svg`;
  return new Response(svg, {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": (background === "gallery" || (c.req.query("link") === "whatsapp" || c.req.query("link")?.startsWith("org-link:"))) ? "no-store" : "public, max-age=300, s-maxage=900",
      "content-disposition": `inline; filename="${dispositionName}"`,
    },
  });
});

app.get("/api/network/events/public/:slug/chat", async (c) => {
  const row = await publicEventBySlug(c.env.DB, c.req.param("slug"));
  if (!row) fail(404, "Event not found");
  const roomId = String(row.event_chat_room_id || "").trim();
  const messages = roomId ? await publicEventChatMessages(c.env, roomId) : [];
  return c.json({
    event_slug: row.slug,
    room_exists: Boolean(roomId),
    conversation_id: roomId || null,
    room_name: String(row.event_chat_room_name || row.title || "Event Chat").trim(),
    messages,
  });
});

app.get("/api/network/orgs", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const mine = (c.req.query("mine") || "").toLowerCase() === "true";
  const q = (c.req.query("q") || "").trim();
  const limit = Math.max(1, Math.min(Number.parseInt(c.req.query("limit") || "300", 10) || 300, 500));
  const rows = await c.env.DB.prepare(
    `SELECT o.*,
      (SELECT own.owner_user_id FROM organization_ownerships own WHERE own.organization_id = o.id AND own.status = 'active') AS claimed_by_user_id,
      (SELECT own.id FROM organization_ownerships own WHERE own.organization_id = o.id AND own.status = 'active') AS ownership_id,
      (SELECT count(*) FROM organization_memberships mc WHERE mc.organization_id = o.id AND mc.status = 'active') AS membership_count,
      (SELECT count(*) FROM organization_feedback f WHERE f.organization_id = o.id) AS feedback_count,
      (SELECT count(*) FROM organization_feedback f WHERE f.organization_id = o.id AND f.rating = 'positive') AS feedback_positive_count,
      (SELECT count(*) FROM organization_feedback f WHERE f.organization_id = o.id AND f.rating = 'concern') AS feedback_concern_count,
      (SELECT count(*) FROM organization_ownership_challenges ch WHERE ch.organization_id = o.id AND ch.status = 'open') AS pending_challenges_count,
      (SELECT m.role FROM organization_memberships m WHERE m.organization_id = o.id AND m.user_id = ? AND m.status = 'active') AS my_role
     FROM organizations o
     WHERE (? = 0 OR EXISTS (
       SELECT 1 FROM organization_memberships mine WHERE mine.organization_id = o.id AND mine.user_id = ? AND mine.status = 'active'
     ))
     ORDER BY lower(o.name) ASC ${q ? "" : "LIMIT ?"}`,
  )
    .bind(user.id, mine ? 1 : 0, user.id, ...(q ? [] : [limit]))
    .all<OrganizationRow>();
  const rankedRows = rankSearchResults(rows.results || [], q, (row) => [row.name, row.description, row.slug, row.tags, row.city], limit);
  return c.json(rankedRows.map((row) => mapOrganization(row)));
});

// Shared organization application operations. Session authority comes from PIdP;
// request bodies cannot supply actors, scopes or operator status.
app.get('/api/network/directory', async c => {
  const user = await currentUser(c.env, c.req.raw);
  try {
    return c.json(await runOrganizationDirectoryOperation(c.env.DB, {
      actor: organizationActor(user, c.env), scopes: ['org:portal.read'],
    }, 'search', { query: c.req.query('q') || '', limit: c.req.query('limit') ? Number(c.req.query('limit')) : 25, cursor: c.req.query('cursor') }));
  } catch (error) { return eventErrorResponse(error, c.env, c.req.raw); }
});
app.get('/api/network/directory/:organizationId', async c => {
  const user = await currentUser(c.env, c.req.raw);
  try { return c.json(await runOrganizationDirectoryOperation(c.env.DB, {
    actor: organizationActor(user, c.env), scopes: ['org:portal.read'],
  }, 'get', { organizationId: c.req.param('organizationId') })); }
  catch (error) { return eventErrorResponse(error, c.env, c.req.raw); }
});
app.post('/api/network/directory/registration/:phase', async c => {
  const phase = c.req.param('phase');
  if (!['preview', 'apply'].includes(phase)) return c.json({ error: 'Not found' }, 404);
  const user = await currentUser(c.env, c.req.raw);
  try {
    const input = await c.req.json() as Record<string, unknown>;
    return c.json(await runOrganizationDirectoryOperation(c.env.DB, {
      actor: organizationActor(user, c.env), scopes: ['org:portal.read', 'org:portal.write'],
    }, 'register', { ...input, confirm: phase === 'apply' && input.confirm === true }));
  } catch (error) { return eventErrorResponse(error, c.env, c.req.raw); }
});
app.post('/api/network/orgs/:organizationId/ownership/transfer/:phase', async c => {
  const phase = c.req.param('phase');
  if (!['preview', 'apply'].includes(phase)) return c.json({ error: 'Not found' }, 404);
  const user = await currentUser(c.env, c.req.raw);
  try {
    const input = await c.req.json() as Record<string, unknown>;
    return c.json(await runOrganizationDirectoryOperation(c.env.DB, {
      actor: organizationActor(user, c.env), scopes: ['org:portal.read', 'org:portal.write'],
    }, 'transfer', { ...input, organizationId: c.req.param('organizationId'), confirm: phase === 'apply' && input.confirm === true }));
  } catch (error) { return eventErrorResponse(error, c.env, c.req.raw); }
});
app.post('/api/network/orgs/:organizationId/ownership/release/:phase', async c => {
  const phase = c.req.param('phase');
  if (!['preview', 'apply'].includes(phase)) return c.json({ error: 'Not found' }, 404);
  const user = await currentUser(c.env, c.req.raw);
  try {
    const input = await c.req.json() as Record<string, unknown>;
    return c.json(await runOrganizationDirectoryOperation(c.env.DB, {
      actor: organizationActor(user, c.env), scopes: ['org:portal.read', 'org:portal.write'],
    }, 'release', { ...input, organizationId: c.req.param('organizationId'), confirm: phase === 'apply' && input.confirm === true }));
  } catch (error) { return eventErrorResponse(error, c.env, c.req.raw); }
});
app.get('/api/network/orgs/:organizationId/operations/:previewId', async c => {
  const user = await currentUser(c.env, c.req.raw);
  try { return c.json(await runOrganizationDirectoryOperation(c.env.DB, {
    actor: organizationActor(user, c.env), scopes: ['org:portal.read'],
  }, 'status', { organizationId: c.req.param('organizationId'), previewId: c.req.param('previewId') })); }
  catch (error) { return eventErrorResponse(error, c.env, c.req.raw); }
});
app.post('/api/network/owned-organizations/:phase', async c => {
  const phase = c.req.param('phase');
  if (!['preview', 'apply'].includes(phase)) return c.json({ error: 'Not found' }, 404);
  const user = await currentUser(c.env, c.req.raw);
  try {
    const input = await c.req.json() as Record<string, unknown>;
    return c.json(await runOwnedOrganizationOperation(c.env.DB, { userId: user.id, scopes: ['org:portal.read', 'org:portal.write'] },
      'create', { ...input, confirm: phase === 'apply' && input.confirm === true }, (actor, fields) => createOrganization(c.env, actor, fields)));
  } catch (error) { return eventErrorResponse(error, c.env, c.req.raw); }
});

app.post("/api/network/orgs/registry", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  try {
    return c.json(await runOrganizationDirectoryOperation(c.env.DB, { actor: organizationActor(user, c.env), scopes: ['org:portal.read', 'org:portal.write'] }, 'register', await c.req.json()));
  } catch (error) { return eventErrorResponse(error, c.env, c.req.raw); }
});

app.post("/api/network/orgs", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  if (payload.acknowledgeOwnership !== true) fail(400, 'Owned creation requires acknowledgeOwnership=true; use directory registration for third-party listings');
  const row = await createOrganization(c.env, organizationActor(user, c.env), {
    kind: payload.kind,
    name: stringField(payload, "name", 255) || "Organization",
    description: stringField(payload, "description", 5000),
    source_url: cleanUrl(payload.source_url),
    image_url: cleanPublicAssetUrl(payload.image_url),
    tags: Array.isArray(payload.tags) ? payload.tags : [],
    city: stringField(payload, "city", 80),
  });
  const created = await c.env.DB.prepare(
    `SELECT o.*,
      (SELECT own.owner_user_id FROM organization_ownerships own WHERE own.organization_id = o.id AND own.status = 'active') AS claimed_by_user_id,
      (SELECT own.id FROM organization_ownerships own WHERE own.organization_id = o.id AND own.status = 'active') AS ownership_id,
      (SELECT count(*) FROM organization_memberships m WHERE m.organization_id = o.id AND m.status = 'active') AS membership_count,
      (SELECT count(*) FROM organization_feedback f WHERE f.organization_id = o.id) AS feedback_count,
      (SELECT count(*) FROM organization_feedback f WHERE f.organization_id = o.id AND f.rating = 'positive') AS feedback_positive_count,
      (SELECT count(*) FROM organization_feedback f WHERE f.organization_id = o.id AND f.rating = 'concern') AS feedback_concern_count,
      (SELECT count(*) FROM organization_ownership_challenges ch WHERE ch.organization_id = o.id AND ch.status = 'open') AS pending_challenges_count,
      (SELECT m.role FROM organization_memberships m WHERE m.organization_id = o.id AND m.user_id = ? AND m.status = 'active') AS my_role
     FROM organizations o WHERE o.id = ?`,
  ).bind(user.id, row!.id).first<OrganizationRow>();
  return c.json(mapOrganization(created!), 201);
});

app.get("/api/network/orgs/:organizationId", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const requested = c.req.param("organizationId");
  const row = await c.env.DB.prepare(
    `SELECT o.*,
      (SELECT own.owner_user_id FROM organization_ownerships own WHERE own.organization_id = o.id AND own.status = 'active') AS claimed_by_user_id,
      (SELECT own.id FROM organization_ownerships own WHERE own.organization_id = o.id AND own.status = 'active') AS ownership_id,
      (SELECT count(*) FROM organization_memberships m WHERE m.organization_id = o.id AND m.status = 'active') AS membership_count,
      (SELECT count(*) FROM organization_feedback f WHERE f.organization_id = o.id) AS feedback_count,
      (SELECT count(*) FROM organization_feedback f WHERE f.organization_id = o.id AND f.rating = 'positive') AS feedback_positive_count,
      (SELECT count(*) FROM organization_feedback f WHERE f.organization_id = o.id AND f.rating = 'concern') AS feedback_concern_count,
      (SELECT count(*) FROM organization_ownership_challenges ch WHERE ch.organization_id = o.id AND ch.status = 'open') AS pending_challenges_count,
      (SELECT m.role FROM organization_memberships m WHERE m.organization_id = o.id AND m.user_id = ? AND m.status = 'active') AS my_role
     FROM organizations o WHERE o.id = ? OR o.slug = ?`,
  ).bind(user.id, requested, slugify(requested)).first<OrganizationRow>();
  if (!row) fail(404, "Organization not found");
  return c.json(mapOrganization(row));
});

app.get("/api/network/orgs/:organizationId/feedback", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await organizationByIdOrSlug(c.env.DB, c.req.param("organizationId"));
  if (!row) fail(404, "Organization not found");
  const mine = await c.env.DB.prepare(
    "SELECT rating, comment, updated_at FROM organization_feedback WHERE organization_id = ? AND user_id = ?",
  )
    .bind(row.id, user.id)
    .first<OrganizationFeedbackRow>();
  const counts = await organizationFeedbackSummary(c.env.DB, row.id);
  return c.json({
    organization_id: row.id,
    my_feedback: mine || null,
    ...counts,
    feedback_score: counts.feedback_positive_count - counts.feedback_concern_count,
  });
});

app.get("/api/network/orgs/:organizationId/feedback/review", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await organizationByIdOrSlug(c.env.DB, c.req.param("organizationId"));
  if (!row) fail(404, "Organization not found");
  await authorizeOrganization(c.env.DB, organizationActor(user, c.env), "manage", row.id);
  const limit = Math.max(1, Math.min(Number.parseInt(c.req.query("limit") || "100", 10) || 100, 300));
  const rows = await c.env.DB.prepare(
    `SELECT organization_id, user_id, user_name, rating, comment, created_at, updated_at
     FROM organization_feedback
     WHERE organization_id = ?
     ORDER BY updated_at DESC
     LIMIT ?`,
  )
    .bind(row.id, limit)
    .all<OrganizationFeedbackRow>();
  return c.json(rows.results || []);
});

app.put("/api/network/orgs/:organizationId/feedback", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await organizationByIdOrSlug(c.env.DB, c.req.param("organizationId"));
  if (!row) fail(404, "Organization not found");
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const rating = String(payload.rating || "").trim().toLowerCase();
  if (rating !== "positive" && rating !== "neutral" && rating !== "concern") {
    fail(400, "rating must be positive, neutral, or concern");
  }
  const comment = stringField(payload, "comment", 1200) || "";
  const timestamp = nowIso();
  await c.env.DB.prepare(
    `INSERT INTO organization_feedback (organization_id, user_id, user_name, rating, comment, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(organization_id, user_id) DO UPDATE SET
      user_name = excluded.user_name,
      rating = excluded.rating,
      comment = excluded.comment,
      updated_at = excluded.updated_at`,
  )
    .bind(row.id, user.id, userName(user), rating, comment, timestamp, timestamp)
    .run();
  const counts = await organizationFeedbackSummary(c.env.DB, row.id);
  return c.json({
    organization_id: row.id,
    my_feedback: { rating, comment, updated_at: timestamp },
    ...counts,
    feedback_score: counts.feedback_positive_count - counts.feedback_concern_count,
  });
});

app.delete("/api/network/orgs/:organizationId/feedback", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await organizationByIdOrSlug(c.env.DB, c.req.param("organizationId"));
  if (!row) fail(404, "Organization not found");
  await c.env.DB.prepare("DELETE FROM organization_feedback WHERE organization_id = ? AND user_id = ?")
    .bind(row.id, user.id)
    .run();
  const counts = await organizationFeedbackSummary(c.env.DB, row.id);
  return c.json({
    organization_id: row.id,
    my_feedback: null,
    ...counts,
    feedback_score: counts.feedback_positive_count - counts.feedback_concern_count,
  });
});

app.get("/api/network/orgs/:organizationId/membership", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await organizationByIdOrSlug(c.env.DB, c.req.param("organizationId"));
  if (!row) fail(404, "Organization not found");
  return c.json(await organizationMembershipState(c.env.DB, row.id, user.id));
});

app.post("/api/network/orgs/:organizationId/membership", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await organizationByIdOrSlug(c.env.DB, c.req.param("organizationId"));
  if (!row) fail(404, "Organization not found");
  const membership = await organizationMembershipState(c.env.DB, row.id, user.id);
  if (membership.status !== "active") {
    await requestMembership(c.env.DB, row.id, user.id, userName(user));
  }
  return c.json(await organizationMembershipState(c.env.DB, row.id, user.id));
});

app.delete("/api/network/orgs/:organizationId/membership", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await organizationByIdOrSlug(c.env.DB, c.req.param("organizationId"));
  if (!row) fail(404, "Organization not found");
  const membership = await organizationMembershipState(c.env.DB, row.id, user.id);
  if (membership.role === "owner" || membership.role === "administrator") {
    fail(409, "Organization admins must transfer or remove admin access before leaving");
  }
  await removeMembershipRequest(c.env.DB, row.id, user.id);
  await c.env.DB.prepare(
    "UPDATE organization_memberships SET status = 'inactive', updated_at = ? WHERE organization_id = ? AND user_id = ? AND role = 'member'",
  )
    .bind(nowIso(), row.id, user.id)
    .run();
  return c.json(await organizationMembershipState(c.env.DB, row.id, user.id));
});

app.get("/api/network/orgs/:organizationId/membership-requests", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await organizationByIdOrSlug(c.env.DB, c.req.param("organizationId"));
  if (!row) fail(404, "Organization not found");
  await authorizeOrganization(c.env.DB, organizationActor(user, c.env), "manage", row.id);
  return c.json(await membershipRequests(c.env.DB, row.id));
});
app.delete("/api/network/orgs/:organizationId/membership-requests/:userId", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await organizationByIdOrSlug(c.env.DB, c.req.param("organizationId"));
  if (!row) fail(404, "Organization not found");
  await authorizeOrganization(c.env.DB, organizationActor(user, c.env), "manage", row.id);
  await removeMembershipRequest(c.env.DB, row.id, c.req.param("userId"));
  return c.json({ok:true});
});

app.get("/api/network/orgs/:organizationId/portal", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await organizationByIdOrSlug(c.env.DB, c.req.param("organizationId"));
  if (!row) fail(404, "Organization not found");
  await authorizeOrganization(c.env.DB, organizationActor(user, c.env), "manage", row.id);
  return c.json({ portal: await organizationPortalResponse(c.env, c.req.raw, await organizationPortalByOrg(c.env.DB, row)) });
});

app.put("/api/network/orgs/:organizationId/portal", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await organizationByIdOrSlug(c.env.DB, c.req.param("organizationId"));
  if (!row) fail(404, "Organization not found");
  await authorizeOrganization(c.env.DB, organizationActor(user, c.env), "manage", row.id);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const slug = tenantSlugField(payload, row.slug);
  const existing = await organizationPortalByOrg(c.env.DB, row);
  const slugOwner = await c.env.DB.prepare("SELECT id, organization_id FROM group_sites WHERE slug = ?").bind(slug).first<{ id: string; organization_id?: string | null }>();
  if (slugOwner && slugOwner.id !== existing?.id && slugOwner.organization_id !== row.id) {
    fail(409, "That portal slug is already in use.");
  }
  const id = existing?.id || `org-${row.id}-portal`;
  const name = stringField(payload, "name", 120) || row.name;
  const tagline = stringField(payload, "tagline", 180) || "";
  const accent = stringField(payload, "accent_color", 7) || "#155e59";
  if (!/^#[0-9a-f]{6}$/i.test(accent)) fail(400, "Choose a valid accent color.");
  const brandThemes = payload.brandThemes === undefined ? undefined : parseOrganizationThemes(payload.brandThemes);
  if(payload.brandThemes !== undefined && !brandThemes) fail(400,"Choose a valid named theme and imagery.");
  const homeKind = tenantHomeKindField(payload);
  const features = portalTenantFeaturesField(payload);
  const heading = stringField(payload, "home_heading", 120) || name;
  const description = stringField(payload, "home_description", 500) || row.description || tagline;
  const homeImageUrl = cleanUrl(payload.home_image_url) || existing?.home_image_url || row.image_url || null;
  const brandImageUrl = cleanUrl(payload.brand_image_path) || existing?.brand_image_path || row.image_url || null;
  const slugUrl = await orgPublicUrl(c.env, c.req.raw, row.slug);
  const timestamp = nowIso();
  await c.env.DB.prepare(
    `INSERT INTO group_sites (
      id, organization_id, slug, hostname, name, tagline, accent_color, profile, features,
      brand_image_path, home_url, member_home_path, manifest_path, theme_color,
      home_kind, home_path, home_org_slug, home_heading, home_description,
      home_primary_label, home_primary_href, home_secondary_label, home_secondary_href,
      home_image_url, public_base_url, canonical_path_prefix, feature_config, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'community', ?, ?, ?, '/chat', '/manifest.webmanifest', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '/p', ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      organization_id = excluded.organization_id,
      slug = excluded.slug,
      hostname = CASE WHEN group_sites.custom_domain_status='attached' THEN group_sites.custom_domain_hostname ELSE excluded.hostname END,
      name = excluded.name,
      tagline = excluded.tagline,
      accent_color = excluded.accent_color,
      profile = group_sites.profile,
      features = excluded.features,
      brand_image_path = excluded.brand_image_path,
      home_url = CASE WHEN group_sites.custom_domain_status='attached' THEN 'https://' || group_sites.custom_domain_hostname || '/' ELSE excluded.home_url END,
      member_home_path = excluded.member_home_path,
      manifest_path = excluded.manifest_path,
      theme_color = excluded.theme_color,
      home_kind = excluded.home_kind,
      home_path = excluded.home_path,
      home_org_slug = excluded.home_org_slug,
      home_heading = excluded.home_heading,
      home_description = excluded.home_description,
      home_primary_label = excluded.home_primary_label,
      home_primary_href = excluded.home_primary_href,
      home_secondary_label = excluded.home_secondary_label,
      home_secondary_href = excluded.home_secondary_href,
      home_image_url = excluded.home_image_url,
      public_base_url = CASE WHEN group_sites.custom_domain_status='attached' THEN 'https://' || group_sites.custom_domain_hostname ELSE excluded.public_base_url END,
      canonical_path_prefix = CASE WHEN group_sites.custom_domain_status='attached' THEN '' ELSE excluded.canonical_path_prefix END,
      feature_config = json_patch(group_sites.feature_config,excluded.feature_config),
      updated_at = excluded.updated_at`,
  )
    .bind(
      id,
      row.id,
      slug,
      `${slug}.slug.portal.local`,
      name,
      tagline,
      accent,
      features,
      brandImageUrl,
      slugUrl,
      accent,
      homeKind,
      homeKind === "route" ? stringField(payload, "home_path", 200) : null,
      row.slug,
      heading,
      description,
      stringField(payload, "home_primary_label", 80) || "Join Group",
      stringField(payload, "home_primary_href", 200) || "/users/login",
      stringField(payload, "home_secondary_label", 80) || "View Events",
      stringField(payload, "home_secondary_href", 200) || "/org-events",
      homeImageUrl,
      slugUrl,
      JSON.stringify({ slugPortal: { enabled: true, path: organizationPagePath(row.slug) }, ...(brandThemes ? {brandThemes} : {}) }),
      timestamp,
      timestamp,
    )
    .run();
  return c.json({ portal: await organizationPortalResponse(c.env, c.req.raw, await organizationPortalByOrg(c.env.DB, row)) });
});

app.post("/api/network/orgs/:organizationId/portal/custom-domain/request", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await organizationByIdOrSlug(c.env.DB, c.req.param("organizationId"));
  if (!row) fail(404, "Organization not found");
  await authorizeOrganization(c.env.DB, organizationActor(user, c.env), "manage", row.id);
  const tenant = await organizationPortalByOrg(c.env.DB, row);
  if (!tenant) fail(409, "Save the organization portal before requesting a custom domain.");
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const hostname = customDomainField(payload);
  const owner = await c.env.DB.prepare("SELECT id FROM group_sites WHERE hostname = ? AND id <> ?")
    .bind(hostname, tenant.id)
    .first<{ id: string }>();
  if (owner) fail(409, "That domain is already attached to another group.");
  const timestamp = nowIso();
  await c.env.DB.prepare(
    `UPDATE group_sites
     SET custom_domain_hostname = ?,
      custom_domain_status = 'requested',
      custom_domain_requested_at = ?,
      custom_domain_attached_at = NULL,
      custom_domain_notes = ?,
      updated_at = ?
     WHERE id = ?`,
  )
    .bind(hostname, timestamp, stringField(payload, "notes", 1000), timestamp, tenant.id)
    .run();
  return c.json({
    portal: await organizationPortalResponse(c.env, c.req.raw, await organizationPortalByOrg(c.env.DB, row)),
    checklist: customDomainChecklist(hostname),
  });
});

app.post("/api/network/orgs/:organizationId/portal/custom-domain/attach", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  if (!organizationActor(user, c.env).isOperator) fail(403, "Operator access required to activate a verified domain.");
  const row = await organizationByIdOrSlug(c.env.DB, c.req.param("organizationId"));
  if (!row) fail(404, "Organization not found");
  await authorizeOrganization(c.env.DB, organizationActor(user, c.env), "manage", row.id);
  const tenant = await organizationPortalByOrg(c.env.DB, row);
  if (!tenant) fail(409, "Save the organization portal before attaching a custom domain.");
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const hostname = customDomainField(payload);
  if (tenant.custom_domain_status !== "requested" || tenant.custom_domain_hostname !== hostname) {
    fail(409, "Request this domain before attaching it.");
  }
  const owner = await c.env.DB.prepare("SELECT id FROM group_sites WHERE hostname = ? AND id <> ?")
    .bind(hostname, tenant.id)
    .first<{ id: string }>();
  if (owner) fail(409, "That domain is already attached to another group.");
  const timestamp = nowIso();
  await c.env.DB.prepare(
    `UPDATE group_sites
     SET hostname = ?,
      public_base_url = ?,
      canonical_path_prefix = '',
      custom_domain_hostname = ?,
      custom_domain_status = 'attached',
      custom_domain_attached_at = ?,
      custom_domain_notes = ?,
      updated_at = ?
     WHERE id = ?`,
  )
    .bind(hostname, `https://${hostname}`, hostname, timestamp, stringField(payload, "notes", 1000), timestamp, tenant.id)
    .run();
  return c.json({ portal: await organizationPortalResponse(c.env, c.req.raw, await organizationPortalByOrg(c.env.DB, row)) });
});

app.patch("/api/network/orgs/:organizationId", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const existing = await organizationByIdOrSlug(c.env.DB, c.req.param("organizationId"));
  if (!existing) fail(404, "Organization not found");
  const actor = organizationActor(user, c.env);
  const role = await authorizeOrganization(c.env.DB, actor, "manage", existing.id);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  let organizationLinksJson = '[]';
  try { if (Object.hasOwn(payload,'links')) organizationLinksJson = JSON.stringify(normalizeOrganizationLinks(payload.links)); }
  catch (error) { fail(400, error instanceof Error ? error.message : 'Invalid organization links'); }
  const updatedAt = nowIso();
  await c.env.DB.prepare(
    `UPDATE organizations SET
      name = COALESCE(?, name),
      description = COALESCE(?, description),
      image_url = COALESCE(?, image_url),
      tags = COALESCE(?, tags),
      city = COALESCE(?, city),
      links_json = CASE WHEN ? THEN ? ELSE links_json END,
      updated_at = ?
     WHERE id = ?`,
  )
    .bind(
      stringField(payload, "name", 255),
      stringField(payload, "description", 5000),
      cleanPublicAssetUrl(payload.image_url),
      Array.isArray(payload.tags) ? JSON.stringify(payload.tags.map((item) => String(item || "").trim()).filter(Boolean)) : null,
      stringField(payload, "city", 80),
      Object.hasOwn(payload, "links") ? 1 : 0,
      organizationLinksJson,
      updatedAt,
      existing.id,
    )
    .run();
  const row = await c.env.DB.prepare(
    `SELECT o.*,
      (SELECT own.owner_user_id FROM organization_ownerships own WHERE own.organization_id = o.id AND own.status = 'active') AS claimed_by_user_id,
      (SELECT own.id FROM organization_ownerships own WHERE own.organization_id = o.id AND own.status = 'active') AS ownership_id,
      (SELECT count(*) FROM organization_memberships m WHERE m.organization_id = o.id AND m.status = 'active') AS membership_count,
      (SELECT count(*) FROM organization_ownership_challenges ch WHERE ch.organization_id = o.id AND ch.status = 'open') AS pending_challenges_count,
      ? AS my_role
     FROM organizations o WHERE o.id = ?`,
  ).bind(role, existing.id).first<OrganizationRow>();
  return c.json(mapOrganization(row!));
});

app.patch("/api/network/orgs/:organizationId/media", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await organizationByIdOrSlug(c.env.DB, c.req.param("organizationId"));
  if (!row) fail(404, "Organization not found");
  await authorizeOrganization(c.env.DB, organizationActor(user, c.env), "manage", row.id);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const before = parseOrganizationMedia(row.media_json);
  const media = sanitizeOrganizationMedia(payload.media);
  await c.env.DB.prepare("UPDATE organizations SET media_json = ?, updated_at = ? WHERE id = ?")
    .bind(JSON.stringify(media), nowIso(), row.id)
    .run();
  if (c.env.SCAN_IMAGES) {
    await Promise.all(removedOrganizationMediaImageKeys(row.id, before, media).map((key) => c.env.SCAN_IMAGES!.delete(key)));
  }
  const updated = await c.env.DB.prepare("SELECT * FROM organizations WHERE id = ?")
    .bind(row.id)
    .first<OrganizationRow>();
  return c.json(mapOrganization(updated!));
});

app.post("/api/network/orgs/:organizationId/media", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await organizationByIdOrSlug(c.env.DB, c.req.param("organizationId"));
  if (!row) fail(404, "Organization not found");
  await authorizeOrganization(c.env.DB, organizationActor(user, c.env), "manage", row.id);
  if (!c.env.SCAN_IMAGES) fail(503, "Organization media upload storage is not configured");
  const formData = await c.req.raw.formData().catch(() => null);
  if (!formData) fail(400, "multipart form data is required");
  const image = formData.get("image");
  if (!(image instanceof File)) fail(400, "image is required");
  const existingMedia = parseOrganizationMedia(row.media_json);
  if (existingMedia.length >= 12) fail(400, "Organization media gallery already has 12 items");
  const allowed = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
  const contentType = image.type || "application/octet-stream";
  if (!allowed.has(contentType)) fail(415, `Unsupported image type: ${contentType}`);
  if (image.size > 8 * 1024 * 1024) fail(413, "Image exceeds 8 MB");
  const mediaId = crypto.randomUUID();
  const extension = (image.name.split(".").pop() || contentType.split("/")[1] || "bin").replace(/[^a-z0-9]/gi, "").toLowerCase() || "bin";
  const imageBytes = await image.arrayBuffer();
  const imageKey = `organization-media/${row.id}/${mediaId}.${extension}`;
  await c.env.SCAN_IMAGES.put(imageKey, imageBytes, {
    httpMetadata: { contentType },
    customMetadata: { organization_id: row.id, submitted_by_user_id: user.id },
  });
  const label = cleanOptionalString(formData.get("label"), 160) || image.name || "Organization image";
  const alt = cleanOptionalString(formData.get("alt"), 500) || label;
  const url = `/api/network/orgs/public/${encodeURIComponent(row.slug)}/media/${encodeURIComponent(mediaId)}`;
  const media = sanitizeOrganizationMedia([...existingMedia, { id: mediaId, url, label, alt, kind: "image", content_type: contentType, image_key: imageKey }]);
  await c.env.DB.prepare("UPDATE organizations SET media_json = ?, updated_at = ? WHERE id = ?")
    .bind(JSON.stringify(media), nowIso(), row.id)
    .run();
  const updated = await c.env.DB.prepare("SELECT * FROM organizations WHERE id = ?")
    .bind(row.id)
    .first<OrganizationRow>();
  return c.json(mapOrganization(updated!), 201);
});

app.post("/api/network/orgs/:organizationId/claim", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const requested = c.req.param("organizationId");
  const organization = await organizationByIdOrSlug(c.env.DB, requested);
  if (!organization) fail(404, "Organization not found");
  return c.json(await submitOrganizationClaim(c.env.DB, organization.id, organizationActor(user, c.env), nowIso()));
});
app.get("/api/network/orgs/:organizationId/members", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await listOrganizationMembers(c.env.DB, c.req.param("organizationId"), organizationActor(user, c.env)));
});
// Session-authenticated administration uses the same IAM checks and one-use
// preview receipts as MCP. Account IDs are explicit; email never links accounts.
app.post("/api/network/orgs/:organizationId/members/:operation", async (c) => {
  const operation = c.req.param("operation");
  if (operation !== "preview" && operation !== "apply") return c.json({ error: "Not found" }, 404);
  const user = await currentUser(c.env, c.req.raw);
  const payload = await c.req.json() as Record<string, unknown>;
  try {
    const result = await runOrganizationOperation(c.env.DB,
      { userId: user.id, scopes: ["org:portal.read", "org:portal.write"] }, "member",
      { ...payload, organizationId: c.req.param("organizationId"), confirm: operation === "apply" },
      async () => null);
    return c.json(result);
  } catch (error) { return eventErrorResponse(error, c.env, c.req.raw); }
});

app.get("/api/network/orgs/:organizationId/ownership-challenges", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await listOwnershipChallenges(c.env.DB, organizationActor(user, c.env), {
    organizationId: c.req.param("organizationId"),
    status: c.req.query("status"),
  }));
});
app.post("/api/network/orgs/:organizationId/ownership-challenges", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  return c.json(await createOwnershipChallenge(c.env.DB, c.req.param("organizationId"), organizationActor(user, c.env), payload, nowIso()), 201);
});
app.post("/api/network/ownership-challenges/:challengeId/support", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  return c.json(await supportOwnershipChallenge(c.env.DB, c.req.param("challengeId"), organizationActor(user, c.env), payload.position, nowIso()));
});
app.post("/api/network/ownership-challenges/:challengeId/withdraw", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await withdrawOwnershipChallenge(c.env.DB, c.req.param("challengeId"), organizationActor(user, c.env), nowIso()));
});
app.post("/api/network/ownership-challenges/:challengeId/accept", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await resolveOwnershipChallenge(c.env.DB, c.req.param("challengeId"), organizationActor(user, c.env), "challenger", nowIso(), true));
});
app.post("/api/network/ownership-challenges/:challengeId/resolve", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  return c.json(await resolveOwnershipChallenge(c.env.DB, c.req.param("challengeId"), organizationActor(user, c.env), payload.decision, nowIso()));
});
app.get("/api/network/ownership-challenges", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await listOwnershipChallenges(c.env.DB, organizationActor(user, c.env), {
    status: c.req.query("status"),
    operatorQueue: true,
  }));
});
app.get("/api/network/audit-events", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const limit = Math.max(1, Math.min(Number.parseInt(c.req.query("limit") || "100", 10) || 100, 500));
  return c.json(await listAuditEvents(c.env.DB, organizationActor(user, c.env), limit));
});

app.get("/api/admin/business-card/settings", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  if (!adminUser(user, c.env)) fail(403, "Admin access required");
  return c.json(await businessCardSettings(c.env.DB));
});

app.patch("/api/admin/business-card/settings", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  if (!adminUser(user, c.env)) fail(403, "Admin access required");
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const current = await businessCardSettings(c.env.DB);
  const allowedContentTypes = Array.isArray(payload.allowed_content_types)
    ? payload.allowed_content_types.map((item) => String(item || "").trim()).filter(Boolean)
    : current.allowed_content_types;
  if (!allowedContentTypes.length) fail(400, "At least one allowed content type is required");
  const numberValue = (key: string, fallback: number, min: number, max = Number.MAX_SAFE_INTEGER) => {
    const value = payload[key] === undefined ? fallback : Number(payload[key]);
    if (!Number.isFinite(value) || value < min || value > max) fail(400, `Invalid value for ${key}`);
    return Math.trunc(value);
  };
  const decimalValue = (key: string, fallback: number) => {
    const value = payload[key] === undefined ? fallback : Number(payload[key]);
    if (!Number.isFinite(value) || value < 0 || value > 1) fail(400, `Invalid value for ${key}`);
    return value;
  };
  const updatedAt = nowIso();
  await c.env.DB.prepare(
    `INSERT INTO business_card_settings
      (id, enabled, per_user_limit_per_hour, per_ip_limit_per_hour, global_limit_per_hour,
       duplicate_hash_limit, duplicate_hash_window_seconds, max_bytes, allowed_content_types,
       auto_clarification_enabled, auto_min_confidence, auto_min_margin, updated_at, updated_by)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       enabled = excluded.enabled,
       per_user_limit_per_hour = excluded.per_user_limit_per_hour,
       per_ip_limit_per_hour = excluded.per_ip_limit_per_hour,
       global_limit_per_hour = excluded.global_limit_per_hour,
       duplicate_hash_limit = excluded.duplicate_hash_limit,
       duplicate_hash_window_seconds = excluded.duplicate_hash_window_seconds,
       max_bytes = excluded.max_bytes,
       allowed_content_types = excluded.allowed_content_types,
       auto_clarification_enabled = excluded.auto_clarification_enabled,
       auto_min_confidence = excluded.auto_min_confidence,
       auto_min_margin = excluded.auto_min_margin,
       updated_at = excluded.updated_at,
       updated_by = excluded.updated_by`,
  )
    .bind(
      payload.enabled === undefined ? (current.enabled ? 1 : 0) : payload.enabled ? 1 : 0,
      numberValue("per_user_limit_per_hour", current.per_user_limit_per_hour, 1),
      numberValue("per_ip_limit_per_hour", current.per_ip_limit_per_hour, 1),
      numberValue("global_limit_per_hour", current.global_limit_per_hour, 1),
      numberValue("duplicate_hash_limit", current.duplicate_hash_limit, 1),
      numberValue("duplicate_hash_window_seconds", current.duplicate_hash_window_seconds, 60),
      numberValue("max_bytes", current.max_bytes, 1024),
      JSON.stringify(allowedContentTypes),
      payload.auto_clarification_enabled === undefined ? (current.auto_clarification_enabled ? 1 : 0) : payload.auto_clarification_enabled ? 1 : 0,
      decimalValue("auto_min_confidence", current.auto_min_confidence),
      decimalValue("auto_min_margin", current.auto_min_margin),
      updatedAt,
      user.email || user.id,
    )
    .run();
  return c.json(await businessCardSettings(c.env.DB));
});

app.get("/api/network/events", async (c) => {
  await currentUser(c.env, c.req.raw);
  const limit = Math.max(1, Math.min(Number.parseInt(c.req.query("limit") || "300", 10) || 300, 500));
  const rows = await c.env.DB.prepare(
    `SELECT e.*, o.name AS organization_name, o.slug AS organization_slug, o.image_url AS organization_image_url, o.links_json AS organization_links_json
     FROM events e
     LEFT JOIN organizations o ON o.id = e.host_org_id
     ORDER BY COALESCE(e.starts_at,e.event_date,e.created_at) ASC
     LIMIT ?`,
  )
    .bind(limit)
    .all<EventRow>();
  return c.json(await Promise.all((rows.results || []).map((row) => mapEvent(c.env, c.req.raw, row))));
});


async function authorizeEventManager(env: Env, user: PidpUser, row: EventRow) {
  if (row.host_org_id) {
    await authorizeOrganization(env.DB, organizationActor(user, env), "manage", row.host_org_id);
    return;
  }
  if (row.host_user_id === user.id || adminUser(user, env)) return;
  fail(403, "Event management access required");
}

app.post("/api/network/events/:eventId/enrichment", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  try {
    return c.json(await runEventEnrichmentOperation(c.env.DB, organizationActor(user, c.env), c.req.param('eventId'), await c.req.json()));
  } catch (error) { return eventErrorResponse(error, c.env, c.req.raw); }
});

app.get('/api/network/events/next-slug', async c => {
  await currentUser(c.env, c.req.raw);
  try { return c.json(await nextEventSlug(c.env.DB, c.req.query('series') || '')); }
  catch (error) { return eventErrorResponse(error, c.env, c.req.raw); }
});
app.post('/api/network/events/:eventId/slug', async c => {
  const user = await currentUser(c.env, c.req.raw);
  try { return c.json(await runEventSlugOperation(c.env.DB, organizationActor(user, c.env), { ...await c.req.json(), eventId: c.req.param('eventId') })); }
  catch (error) { return eventErrorResponse(error, c.env, c.req.raw); }
});

app.post("/api/network/events", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const title = stringField(payload, "title", 500) || stringField(payload, "name", 500);
  if (!title) fail(400, "title is required");
  const hostType = String(payload.host_type || "unclaimed").trim().toLowerCase();
  const eventPayload: Record<string, unknown> = {
    ...payload,
    title,
    ingest_key: stringField(payload, "ingest_key", 255) || crypto.randomUUID(),
  };
  if (hostType === "individual") {
    eventPayload.host_user_id = user.id;
    eventPayload.host_user_name = userName(user);
    eventPayload.host_org_id = null;
    eventPayload.host_org_name = null;
    eventPayload.host_org_source_url = null;
  } else if (hostType === "org") {
    const requestedOrgId = String(payload.host_org_id || "").trim();
    if (!requestedOrgId) fail(400, "host_org_id is required for org-hosted events");
    const organization = await organizationByIdOrSlug(c.env.DB, requestedOrgId);
    if (!organization) fail(404, "Organization not found");
    await authorizeOrganization(c.env.DB, organizationActor(user, c.env), "manage", organization.id);
    eventPayload.host_user_id = null;
    eventPayload.host_user_name = null;
    eventPayload.host_org_id = organization.id;
    eventPayload.host_org_source_url = organization.source_url || null;
    eventPayload.host_org_name = organization.name;
  } else {
    eventPayload.host_user_id = null;
    eventPayload.host_user_name = null;
    eventPayload.host_org_id = null;
    eventPayload.host_org_name = null;
    eventPayload.host_org_source_url = null;
  }
  const date=stringField(payload,'event_date',10);
  if(date && (!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date))fail(400,'Invalid event date');
  const timezone=stringField(payload,'timezone',80)||'America/New_York';
  try{new Intl.DateTimeFormat('en',{timeZone:timezone});}catch{fail(400,'Invalid timezone');}
  let numberedSlug: string | undefined;
  if (payload.event_series) {
    try { numberedSlug = (await nextEventSlug(c.env.DB, String(payload.event_series))).slug; }
    catch (error) { return eventErrorResponse(error, c.env, c.req.raw); }
  }
  let row;
  try { row = await upsertEvent(c.env, { ...eventPayload }, numberedSlug); }
  catch (error) {
    if (numberedSlug && String(error).includes('UNIQUE')) fail(409, 'This event number was just used. Create the event again to use the next number.');
    throw error;
  }
  if(date){await c.env.DB.prepare('UPDATE events SET event_date = ?,timezone = ? WHERE id = ?').bind(date,timezone,row!.id).run();row!.event_date=date;row!.timezone=timezone;}
  return c.json(await mapEvent(c.env, c.req.raw, row!), 201);
});


app.get("/api/network/events/:eventId/access", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await c.env.DB.prepare("SELECT * FROM events WHERE id = ?").bind(c.req.param("eventId")).first<EventRow>();
  if (!row) fail(404, "Event not found");
  await authorizeEventManager(c.env, user, row);
  c.header("Cache-Control", "no-store");
  return c.json({ can_manage: true });
});

app.patch("/api/network/events/:eventId", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await c.env.DB.prepare("SELECT * FROM events WHERE id = ?").bind(c.req.param("eventId")).first<EventRow>();
  if (!row) fail(404, "Event not found");
  await authorizeEventManager(c.env, user, row);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const updates: Record<string, unknown> = {};
  if ("title" in payload) {
    const title = stringField(payload, "title", 500);
    if (!title) fail(400, "title is required");
    updates.title = title;
  }
  if ("description" in payload) updates.description = stringField(payload, "description", 20000);
  if ("location" in payload) updates.location = stringField(payload, "location", 1000);
  if ("image_url" in payload) {
    const image = stringField(payload, "image_url", 1000);
    if (image) {
      try {
        const url = new URL(image);
        if (!['https:', 'http:'].includes(url.protocol)) fail(400, "Invalid image URL");
      } catch { fail(400, "Invalid image URL"); }
    }
    updates.image_url = image;
  }
  if ("event_date" in payload) {
    const date = stringField(payload, "event_date", 10);
    if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date)) fail(400, "Invalid event date");
    updates.event_date = date;
  }
  if ("timezone" in payload) {
    const timezone = stringField(payload, "timezone", 80);
    if (!timezone) fail(400, "Timezone is required");
    try { new Intl.DateTimeFormat('en', { timeZone: timezone }); } catch { fail(400, "Invalid timezone"); }
    updates.timezone = timezone;
  }
  for (const field of ["starts_at", "ends_at"] as const) {
    if (!(field in payload)) continue;
    const value = stringField(payload, field, 80);
    if (value && (!/T.*(?:Z|[+-]\d{2}:\d{2})$/.test(value) || !Number.isFinite(Date.parse(value)))) fail(400, `Invalid ${field}`);
    updates[field] = value ? new Date(value).toISOString() : null;
  }
  const start = "starts_at" in updates ? updates.starts_at : row.starts_at;
  const end = "ends_at" in updates ? updates.ends_at : row.ends_at;
  if (end && !start) fail(400, "Start time is required when an end time is set");
  if (start && end && Date.parse(String(end)) < Date.parse(String(start))) fail(400, "End time must be after start time");
  if ("social_title" in payload) updates.social_title = stringField(payload, "social_title", 140);
  if ("social_description" in payload) updates.social_description = stringField(payload, "social_description", 300);
  if ("social_image_url" in payload) updates.social_image_url = cleanPublicAssetUrl(payload.social_image_url);
  if ("links" in payload) updates.event_links_json = JSON.stringify(sanitizeEventLinks(payload.links));
  if (!Object.keys(updates).length) return c.json(await mapEvent(c.env, c.req.raw, row));
  updates.updated_at = nowIso();
  const assignments = Object.keys(updates).map((key) => `${key} = ?`).join(", ");
  await c.env.DB.prepare(`UPDATE events SET ${assignments} WHERE id = ?`).bind(...Object.values(updates), row.id).run();
  const updated = await c.env.DB.prepare("SELECT e.*, o.name AS organization_name, o.description AS organization_description, o.slug AS organization_slug, o.image_url AS organization_image_url, o.links_json AS organization_links_json FROM events e LEFT JOIN organizations o ON o.id = e.host_org_id WHERE e.id = ?")
    .bind(row.id)
    .first<EventRow>();
  return c.json(await mapEvent(c.env, c.req.raw, updated!));
});

app.patch("/api/network/events/:eventId/media", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await c.env.DB.prepare("SELECT * FROM events WHERE id = ? OR slug = ?")
    .bind(c.req.param("eventId"), slugify(c.req.param("eventId")))
    .first<EventRow>();
  if (!row) fail(404, "Event not found");
  await authorizeEventManager(c.env, user, row);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const before = parseEventMedia(row.media_json);
  const media = sanitizeEventMedia(payload.media);
  await c.env.DB.prepare("UPDATE events SET media_json = ?, updated_at = ? WHERE id = ?")
    .bind(JSON.stringify(media), nowIso(), row.id)
    .run();
  if (c.env.SCAN_IMAGES) {
    await Promise.all(removedEventMediaImageKeys(row.id, before, media).map((key) => c.env.SCAN_IMAGES!.delete(key)));
  }
  const updated = await c.env.DB.prepare("SELECT e.*, o.name AS organization_name, o.description AS organization_description, o.slug AS organization_slug, o.image_url AS organization_image_url, o.links_json AS organization_links_json FROM events e LEFT JOIN organizations o ON o.id = e.host_org_id WHERE e.id = ?")
    .bind(row.id)
    .first<EventRow>();
  return c.json(await mapEvent(c.env, c.req.raw, updated!));
});

app.post("/api/network/events/:eventId/media", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await c.env.DB.prepare("SELECT * FROM events WHERE id = ? OR slug = ?")
    .bind(c.req.param("eventId"), slugify(c.req.param("eventId")))
    .first<EventRow>();
  if (!row) fail(404, "Event not found");
  await authorizeEventManager(c.env, user, row);
  if (!c.env.SCAN_IMAGES) fail(503, "Event media upload storage is not configured");
  const formData = await c.req.raw.formData().catch(() => null);
  if (!formData) fail(400, "multipart form data is required");
  const image = formData.get("image");
  if (!(image instanceof File)) fail(400, "image is required");
  const existingMedia = parseEventMedia(row.media_json);
  if (existingMedia.length >= 12) fail(400, "Event media gallery already has 12 items");
  const allowed = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
  const contentType = image.type || "application/octet-stream";
  if (!allowed.has(contentType)) fail(415, `Unsupported image type: ${contentType}`);
  if (image.size > 8 * 1024 * 1024) fail(413, "Image exceeds 8 MB");
  const mediaId = crypto.randomUUID();
  const extension = (image.name.split(".").pop() || contentType.split("/")[1] || "bin").replace(/[^a-z0-9]/gi, "").toLowerCase() || "bin";
  const imageBytes = await image.arrayBuffer();
  const imageKey = `event-media/${row.id}/${mediaId}.${extension}`;
  await c.env.SCAN_IMAGES.put(imageKey, imageBytes, {
    httpMetadata: { contentType },
    customMetadata: { event_id: row.id, submitted_by_user_id: user.id },
  });
  const label = cleanOptionalString(formData.get("label"), 160) || image.name || "Event image";
  const alt = cleanOptionalString(formData.get("alt"), 500) || label;
  const url = `/api/network/events/public/${encodeURIComponent(row.slug)}/media/${encodeURIComponent(mediaId)}`;
  const media = sanitizeEventMedia([...existingMedia, { id: mediaId, url, label, alt, kind: "image", content_type: contentType, image_key: imageKey }]);
  await c.env.DB.prepare("UPDATE events SET media_json = ?, updated_at = ? WHERE id = ?")
    .bind(JSON.stringify(media), nowIso(), row.id)
    .run();
  const updated = await c.env.DB.prepare("SELECT e.*, o.name AS organization_name, o.description AS organization_description, o.slug AS organization_slug, o.image_url AS organization_image_url, o.links_json AS organization_links_json FROM events e LEFT JOIN organizations o ON o.id = e.host_org_id WHERE e.id = ?")
    .bind(row.id)
    .first<EventRow>();
  return c.json(await mapEvent(c.env, c.req.raw, updated!), 201);
});

app.post("/api/network/events/:eventId/claim", async (c) => {
  await currentUser(c.env, c.req.raw);
  const row = await c.env.DB.prepare("SELECT * FROM events WHERE id = ?").bind(c.req.param("eventId")).first<EventRow>();
  if (!row) fail(404, "Event not found");
  return c.json(await mapEvent(c.env, c.req.raw, row));
});
app.post("/api/network/events/:eventId/unclaim", async (c) => {
  await currentUser(c.env, c.req.raw);
  const row = await c.env.DB.prepare("SELECT * FROM events WHERE id = ?").bind(c.req.param("eventId")).first<EventRow>();
  if (!row) fail(404, "Event not found");
  return c.json(await mapEvent(c.env, c.req.raw, row));
});

app.get("/api/network/calendar/feed", async (c) => {
  c.header("Cache-Control", "no-store");
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await registeredEventCalendarFeed(c.env, c.req.raw, user.id));
});

app.post("/api/network/calendar/feed/regenerate", async (c) => {
  c.header("Cache-Control", "no-store");
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await registeredEventCalendarFeed(c.env, c.req.raw, user.id, true));
});

app.get("/api/network/calendar/feed/:token", async (c) => {
  const token = c.req.param("token").replace(/\.ics$/i, "");
  if (!/^[A-Za-z0-9_-]{32,128}$/.test(token)) fail(404, "Calendar feed not found");
  const feed = await c.env.DB.prepare("SELECT * FROM event_calendar_feeds WHERE token = ? AND revoked_at IS NULL")
    .bind(token)
    .first<RegisteredEventCalendarFeedRow>();
  if (!feed) fail(404, "Calendar feed not found");
  const ics = await registeredEventsIcs(c.env, c.req.raw, feed);
  c.header("Content-Type", "text/calendar;charset=utf-8");
  c.header("Cache-Control", "private, max-age=300");
  c.header("Content-Disposition", 'inline; filename="orgportal-registered-events.ics"');
  return c.body(ics);
});

app.get("/api/network/events/:eventId/attendance", async (c) => {
  c.header("Cache-Control", "no-store");
  const eventId = c.req.param("eventId");
  const event = await c.env.DB.prepare("SELECT id FROM events WHERE id = ?").bind(eventId).first();
  if (!event) fail(404, "Event not found");
  const user = c.req.header("Authorization") ? await currentUser(c.env, c.req.raw) : null;
  return c.json(await eventAttendance(c.env.DB, eventId, user?.id));
});

app.post("/api/network/events/:eventId/attendance", async (c) => {
  c.header("Cache-Control", "no-store");
  const user = await currentUser(c.env, c.req.raw);
  const eventId = c.req.param("eventId");
  const event = await c.env.DB.prepare("SELECT id, host_org_id FROM events WHERE id = ?").bind(eventId).first<{ id: string; host_org_id: string | null }>();
  if (!event) fail(404, "Event not found");
  const payload = await c.req.json().catch(() => ({})) as Record<string, unknown>;
  for (const field of ["email_updates", "organization_announcements"]) {
    if (payload[field] !== undefined && typeof payload[field] !== "boolean") fail(400, "Invalid email preference");
  }
  await ensureContactDirectoryUser(c.env.DB, user);
  const statements = [c.env.DB.prepare(`INSERT INTO event_registrations (event_id, user_id)
    VALUES (?, ?) ON CONFLICT(event_id, user_id) DO NOTHING`).bind(eventId, user.id)];
  if (payload.email_updates !== undefined) statements.push(subscriptionStatement(c.env.DB, user, 'event', eventId, payload.email_updates === true));
  if (payload.organization_announcements === true && event.host_org_id) statements.push(subscriptionStatement(c.env.DB, user, 'organization', event.host_org_id, true));
  await c.env.DB.batch(statements);
  return c.json(await eventAttendance(c.env.DB, eventId, user.id));
});

app.delete("/api/network/events/:eventId/attendance", async (c) => {
  c.header("Cache-Control", "no-store");
  const user = await currentUser(c.env, c.req.raw);
  const eventId = c.req.param("eventId");
  const event = await c.env.DB.prepare("SELECT id FROM events WHERE id = ?").bind(eventId).first();
  if (!event) fail(404, "Event not found");
  await c.env.DB.batch([
    c.env.DB.prepare("DELETE FROM event_registrations WHERE event_id = ? AND user_id = ?").bind(eventId, user.id),
    c.env.DB.prepare("UPDATE email_subscriptions SET status = 'unsubscribed', updated_at = ? WHERE user_id = ? AND topic_type = 'event' AND topic_id = ?")
      .bind(Date.now(), user.id, eventId),
  ]);
  return c.json(await eventAttendance(c.env.DB, eventId, user.id));
});

app.get("/api/network/scans", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const scope = (c.req.query("scope") || "mine").toLowerCase();
  const limit = Math.max(1, Math.min(Number.parseInt(c.req.query("limit") || "100", 10) || 100, 500));
  const isPublic = scope === "public";
  const rows = isPublic
    ? await c.env.DB.prepare("SELECT * FROM business_card_scans ORDER BY created_at DESC LIMIT ?").bind(limit).all<BusinessCardScanRow>()
    : await c.env.DB.prepare("SELECT * FROM business_card_scans WHERE submitted_by_user_id = ? ORDER BY created_at DESC LIMIT ?")
        .bind(user.id, limit)
        .all<BusinessCardScanRow>();
  return c.json((rows.results || []).map(mapBusinessCardScan));
});
app.post("/api/network/scans", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const settings = await businessCardSettings(c.env.DB);
  if (!settings.enabled) fail(503, "Business card scanning is disabled");

  const formData = await c.req.raw.formData().catch(() => null);
  if (!formData) fail(400, "multipart form data is required");
  const image = formData.get("image");
  if (!(image instanceof File)) fail(400, "image is required");
  const notes = String(formData.get("notes") || "").trim().slice(0, 10000);
  const requestedKind = String(formData.get("scan_kind") || "auto").trim().toLowerCase();
  const scanKindRequested = ["auto", "person", "organization", "event"].includes(requestedKind) ? requestedKind : "auto";
  const contentType = image.type || "application/octet-stream";
  if (!settings.allowed_content_types.includes(contentType)) fail(415, `Unsupported image type: ${contentType}`);
  if (image.size > settings.max_bytes) fail(413, `Image exceeds ${settings.max_bytes} byte limit`);

  const ip = clientIp(c.req.raw);
  const hourAgo = isoFromMillis(Date.now() - 60 * 60 * 1000);
  const userCount = await countRecentScans(c.env.DB, "submitted_by_user_id = ? AND created_at >= ?", [user.id, hourAgo]);
  if (userCount >= settings.per_user_limit_per_hour) fail(429, "Per-user scan limit reached");
  const ipCount = await countRecentScans(c.env.DB, "submitted_ip = ? AND created_at >= ?", [ip, hourAgo]);
  if (ipCount >= settings.per_ip_limit_per_hour) fail(429, "Per-IP scan limit reached");
  const globalCount = await countRecentScans(c.env.DB, "created_at >= ?", [hourAgo]);
  if (globalCount >= settings.global_limit_per_hour) fail(429, "Global scan limit reached");

  const imageBytes = await image.arrayBuffer();
  const imageHash = await hexSha256(imageBytes);
  const duplicateWindow = isoFromMillis(Date.now() - settings.duplicate_hash_window_seconds * 1000);
  const duplicateCount = await countRecentScans(c.env.DB, "image_hash = ? AND created_at >= ?", [imageHash, duplicateWindow]);
  if (duplicateCount >= settings.duplicate_hash_limit) fail(429, "Duplicate scan limit reached");

  const scanId = crypto.randomUUID();
  const createdAt = nowIso();
  const extension = (image.name.split(".").pop() || "bin").replace(/[^a-z0-9]/gi, "").toLowerCase() || "bin";
  const imageKey = c.env.SCAN_IMAGES ? `business-card-scans/${scanId}.${extension}` : null;
  if (imageKey && c.env.SCAN_IMAGES) {
    await c.env.SCAN_IMAGES.put(imageKey, imageBytes, {
      httpMetadata: {
        contentType,
      },
      customMetadata: {
        submitted_by_user_id: user.id,
        image_hash: imageHash,
      },
    });
  }

  const extracted = await extractScanFieldsWithOcr(c.env, scanKindRequested, notes, image.name || "", contentType, imageBytes);
  const createdTargets: ReturnType<typeof scanTarget>[] = [];
  let createdTargetType: string | null = null;
  let createdTargetId: string | null = null;
  let createdTargetSlug: string | null = null;
  let createdTargetName: string | null = null;

  if (extracted.scanKind === "organization" && extracted.extractedCompany) {
    const org = await upsertOrganization(c.env.DB, {
      name: extracted.extractedCompany,
      description: extracted.description,
      source_url: extracted.url,
      tags: ["Scanned"],
    });
    if (org) {
      createdTargets.push(scanTarget("organization", org.id, org.slug, org.name));
      createdTargetType = "organization";
      createdTargetId = org.id;
      createdTargetSlug = org.slug;
      createdTargetName = org.name;
    }
  } else if (extracted.scanKind === "event" && extracted.extractedTitle) {
    const event = await upsertEvent(c.env, {
      ingest_key: `scan:${scanId}`,
      title: extracted.extractedTitle,
      description: extracted.description,
      starts_at: normalizeScanDate(extracted.startsAt),
      location: extracted.location,
      source_url: extracted.url,
      tags: ["Scanned"],
    });
    if (event) {
      createdTargets.push(scanTarget("event", event.id, event.slug, event.title));
      createdTargetType = "event";
      createdTargetId = event.id;
      createdTargetSlug = event.slug;
      createdTargetName = event.title;
    }
  }

  const lowConfidence = Number(extracted.confidence || 0) < Number(settings.auto_min_confidence || 0);
  const clarificationRequired = settings.auto_clarification_enabled && (createdTargets.length === 0 || lowConfidence || Boolean(extracted.ocrError));
  const clarificationMessage = clarificationRequired
    ? extracted.ocrError
      ? `Scan was saved, but OCR could not complete: ${extracted.ocrError}. Add notes like Name, Company, Event, Email, Website, Date, or Location, then rerun.`
      : "Scan was saved, but extraction needs review. Add notes like Name, Company, Event, Email, Website, Date, or Location, then rerun."
    : null;

  await c.env.DB.prepare(
    `INSERT INTO business_card_scans
      (id, submitted_by_user_id, submitted_by_email, submitted_by_name, submitted_ip,
       scan_kind_requested, scan_kind, notes, original_filename, content_type, image_size, image_hash, image_key,
       extracted_name, extracted_email, extracted_phone, extracted_company, extracted_title, extracted_url,
       created_target_type, created_target_id, created_target_slug, created_target_name, created_targets,
       clarification_required, clarification_message, confidence, pidp_user_created, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
  )
    .bind(
      scanId,
      user.id,
      user.email || null,
      userName(user),
      ip,
      scanKindRequested,
      extracted.scanKind,
      notes || null,
      image.name || null,
      contentType,
      image.size,
      imageHash,
      imageKey,
      extracted.extractedName,
      extracted.email,
      extracted.phone,
      extracted.extractedCompany,
      extracted.extractedTitle,
      extracted.url,
      createdTargetType,
      createdTargetId,
      createdTargetSlug,
      createdTargetName,
      JSON.stringify(createdTargets),
      clarificationRequired ? 1 : 0,
      clarificationMessage,
      extracted.confidence,
      createdAt,
    )
    .run();

  const row = await c.env.DB.prepare("SELECT * FROM business_card_scans WHERE id = ?").bind(scanId).first<BusinessCardScanRow>();
  return c.json(mapBusinessCardScan(row!), 201);
});
app.get("/api/network/scans/:scanId/image", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const row = await c.env.DB.prepare("SELECT * FROM business_card_scans WHERE id = ?").bind(c.req.param("scanId")).first<BusinessCardScanRow>();
  if (!row) fail(404, "Scan not found");
  if (row.submitted_by_user_id !== user.id && !adminUser(user, c.env)) fail(403, "Access denied");
  if (!row.image_key || !c.env.SCAN_IMAGES) fail(404, "Scan image is not available");
  const object = await publicMediaObject(c.env.SCAN_IMAGES, row.image_key);
  if (!object) fail(404, "Scan image is not available");
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("cache-control", "private, max-age=300");
  return new Response(object.body, { status: 200, headers });
});

app.get("/api/network/chat/rooms", async (c) => {
  await currentUser(c.env, c.req.raw);
  return c.json([]);
});
app.get("/api/network/chat/link-preview", async (c) => {
  const target = c.req.query("url") || "";
  return c.json({ url: target, title: target, description: "", image_url: null });
});

app.get("/api/network/users/public", async (c) => {
  const q = c.req.query("q") || "";
  const limit = Number.parseInt(c.req.query("limit") || "40", 10);
  return c.json(await publicUsers(c.env, c.req.raw, q, Math.max(1, Math.min(100, limit || 40)), Math.max(0, Number.parseInt(c.req.query("offset") || "0", 10) || 0)));
});
app.get('/api/network/users/lookup', async c => {
  await currentUser(c.env, c.req.raw);
  const args = z.object({q:z.string().trim().min(2).max(254),limit:z.coerce.number().int().min(1).max(100).default(40),offset:z.coerce.number().int().min(0).max(1000000).default(0)}).safeParse(c.req.query());
  if (!args.success) return c.json({error:'Enter at least two characters and valid pagination.'},400);
  c.header('Cache-Control','no-store');
  return c.json(await lookupPortalPeople(c.env.DB,args.data.q,args.data.limit,args.data.offset));
});
app.get("/api/network/users", async (c) => {
  c.header("Cache-Control", "no-store");
  const q = c.req.query("q") || "";
  const limit = Number.parseInt(c.req.query("limit") || "500", 10);
  return c.json(await networkUsers(c.env, c.req.raw, q, Math.max(1, Math.min(100, limit || 40)), Math.max(0, Number.parseInt(c.req.query("offset") || "0", 10) || 0)));
});

app.get("/api/life-insurance", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  await accountForUser(c.env.DB, user);
  return c.json(await insuranceDashboard(c.env.DB, user.id, user.identity_data?.birth_date));
});

app.put("/api/life-insurance/enrollment", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  await accountForUser(c.env.DB, user);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  return c.json(await saveInsuranceEnrollment(c.env.DB, user.id, payload, user.identity_data?.birth_date));
});

app.post("/api/life-insurance/death-reports", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  await accountForUser(c.env.DB, user);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const claim = await reportMemberDeath(c.env.DB, user.id, userName(user), payload);
  return c.json(claim, 201);
});

app.get("/api/health-insurance", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await healthInsuranceDashboard(c.env.DB, user.id));
});

app.get("/api/health-insurance/provider", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await healthInsuranceProviderDashboard(c.env.DB, user.id));
});

app.put("/api/health-insurance/enrollment", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  return c.json(await saveHealthInsuranceEnrollment(c.env.DB, user.id, payload));
});

app.post("/api/health-insurance/claims", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  return c.json(await submitHealthInsuranceClaim(c.env.DB, user.id, payload), 201);
});

app.post("/api/health-insurance/appointments", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const serviceId = String(payload.service_id || "").trim();
  const service = await c.env.DB.prepare(
    `SELECT id, name, description, host_user_id,
            slot_minutes,
            COALESCE(google_calendar_sync, 0) AS google_calendar_sync,
            COALESCE(google_block_busy, 0) AS google_block_busy
       FROM health_insurance_services
      WHERE id = ? AND active = 1 AND available_to_all = 1`,
  ).bind(serviceId).first<{
    id: string;
    name: string;
    description: string;
    host_user_id: string | null;
    slot_minutes: number;
    google_calendar_sync: number;
    google_block_busy: number;
  }>();
  const appointment = await scheduleHealthInsuranceAppointment(c.env.DB, user.id, payload);
  if (service?.host_user_id && service.google_calendar_sync) {
    try {
      if (service.google_block_busy) {
        const busy = await pidpServiceJson<{ busy: boolean }>(c.env, "/service/google-calendar/busy-check", {
          owner_user_id: service.host_user_id,
          starts_at: appointment?.starts_at,
          ends_at: appointment?.ends_at,
        });
        if (busy.busy) fail(409, "That appointment conflicts with the host's Google Calendar.");
      }
      await pidpServiceJson(c.env, "/service/google-calendar/bookings", {
        owner_user_id: service.host_user_id,
        external_service_id: service.id,
        service_name: service.name,
        service_description: service.description,
        starts_at: appointment?.starts_at,
        ends_at: appointment?.ends_at,
        attendee_name: userName(user),
        attendee_email: user.email || null,
      });
    } catch (error) {
      await c.env.DB.prepare("DELETE FROM health_insurance_appointments WHERE id = ? AND user_id = ?").bind(String(appointment?.id || ""), user.id).run();
      throw error;
    }
  }
  return c.json(appointment, 201);
});

app.post("/api/health-insurance/appointments/:appointmentId/cancel", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await cancelHealthInsuranceAppointment(c.env.DB, user.id, c.req.param("appointmentId")));
});

app.post("/api/health-insurance/analysis", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  return c.json(await requestHealthInsuranceAnalysis(c.env.DB, user.id, payload), 201);
});

app.post("/api/health-insurance/diagnoses", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  return c.json(await submitHealthInsuranceDiagnosis(c.env.DB, user.id, userName(user), payload), 201);
});

app.get("/api/health-insurance/diagnoses", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const patientUserId = String(c.req.query("patient_user_id") || user.id).trim();
  return c.json(await healthInsuranceDiagnosisBoard(c.env.DB, user.id, patientUserId));
});

app.get("/api/timebank/community", async (c) => {
  c.header("Cache-Control", "no-store");
  return c.json(await resolveTimebankCommunity(c.env.DB, c.req.raw));
});

app.get("/api/portal/communities", async (c) => {
  c.header("Cache-Control", "no-store");
  return c.json(await listPublicCommunities(c.env.DB));
});

app.get("/api/portal/site", async (c) => {
  c.header("Cache-Control", "no-store");
  const site=await resolveGroupSite(c.env.DB,c.req.raw);
  return c.json({...site,...await organizationPortalLinks(c.env.DB,site,await publicPortalBase(c.env,c.req.raw))});
});

app.get("/api/portal/sites/:slug", async (c) => {
  c.header("Cache-Control", "no-store");
  const tenant = await resolveGroupSiteBySlug(c.env.DB, c.req.param("slug"));
  if (!tenant) fail(404, "Tenant portal not found");
  return c.json({...tenant,...await organizationPortalLinks(c.env.DB,tenant,await publicPortalBase(c.env,c.req.raw))});
});

app.get("/api/timebank/public-offers", async (c) => {
  c.header("Cache-Control", "no-store");
  return c.json(await publicTimebankOffers(c.env.DB, c.req.query("before")));
});

app.get("/api/timebank/communities/:id", async (c) => {
  c.header("Cache-Control", "no-store");
  const community = await c.env.DB.prepare("SELECT * FROM timebank_communities WHERE id = ?").bind(c.req.param("id")).first();
  if (!community) fail(404, "Community not found");
  return c.json(community);
});

app.put("/api/timebank/communities/:id", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  if (!adminUser(user, c.env)) fail(403, "Admin access required");
  return c.json(await saveTimebankCommunity(c.env.DB, c.req.param("id"), await c.req.json().catch(() => null)));
});

app.get("/api/timebank", async (c) => {
  const user = c.req.header("Authorization") ? await currentUser(c.env, c.req.raw) : null;
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  const mineOnly = (c.req.query("mine") || "").toLowerCase() === "true";
  c.header("Cache-Control", "no-store");
  return c.json({ ...await timebankDashboard(c.env.DB, user ? { id: user.id, name: userName(user) } : null, community.id, c.req.query("request_sort") || "most", mineOnly), community, can_manage_community: user ? adminUser(user, c.env) : false });
});

app.get("/api/timebank/notifications", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  c.header("Cache-Control", "no-store");
  return c.json(await timebankNotifications(c.env.DB, user.id, community.id, c.req.query("before")));
});

app.get('/api/timebank/imports/listings', async (c) => {
  const user = c.req.header('Authorization') ? await currentUser(c.env, c.req.raw) : null;
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  c.header('Cache-Control', 'no-store');
  return c.json(await importedListings(c.env.DB, user?.id ?? null, community.id));
});
app.get('/api/timebank/imports/listings/:id/image', async (c) => {
  const user = c.req.header('Authorization') ? await currentUser(c.env, c.req.raw) : null;
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  return importedListingImage(c.env, user?.id ?? null, community.id, c.req.param('id'));
});

app.get('/api/timebank/imports/accounts', async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  c.header('Cache-Control', 'no-store');
  return c.json(await importClaimDirectory(c.env.DB, user.id, community.id, c.req.query('q') || ''));
});
app.get('/api/timebank/imports/me', async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  c.header('Cache-Control', 'no-store');
  return c.json(await claimedImportRecords(c.env.DB, user.id, community.id));
});
app.post('/api/timebank/imports/claims', async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  c.header('Cache-Control', 'no-store');
  return c.json(await requestImportClaim(c.env.DB, { id: user.id, name: userName(user), email: user.email || '' }, community.id, await c.req.json().catch(() => null)), 201);
});
app.post('/api/timebank/imports/claims/:id/withdraw', async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  return c.json(await withdrawImportClaim(c.env.DB, user.id, community.id, c.req.param('id')));
});
app.get('/api/timebank/imports/review', async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  if (!adminUser(user, c.env)) fail(403, 'Admin access required');
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  c.header('Cache-Control', 'no-store');
  return c.json(await reviewImportClaims(c.env.DB, community.id));
});
app.patch('/api/timebank/imports/claims/:id', async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  if (!adminUser(user, c.env)) fail(403, 'Admin access required');
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  return c.json(await resolveImportClaim(c.env.DB, user.id, community.id, c.req.param('id'), await c.req.json().catch(() => null)));
});

app.post("/api/timebank/notifications/read", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  return c.json(await markTimebankNotificationsRead(c.env.DB, user.id, community.id, await c.req.json().catch(() => null)));
});

app.get("/api/timebank/analytics", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  if (!adminUser(user, c.env)) fail(403, "Admin access required");
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  c.header("Cache-Control", "no-store");
  return c.json(await timebankAnalytics(c.env.DB, community.id));
});

app.on(["PUT", "DELETE"], "/api/timebank/listings/:id/uptake", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  return c.json(await setTimebankUptake(c.env.DB, { id: user.id, name: userName(user) }, c.req.param("id"), c.req.method === "PUT", community.id));
});

app.put("/api/timebank/listings/:id/vote", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  const body = await c.req.json().catch(() => null) as { direction?: unknown } | null;
  const direction = body?.direction === null || body?.direction === undefined ? null : body.direction;
  return c.json(await setTimebankListingVote(c.env.DB, { id: user.id, name: userName(user) }, c.req.param("id"), direction as "up" | "down" | null, community.id));
});

app.get("/api/timebank/listings/:id", async (c) => {
  const user = c.req.header("Authorization") ? await currentUser(c.env, c.req.raw) : null;
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  c.header("Cache-Control", "no-store");
  return c.json(await getTimebankListing(c.env.DB, user?.id ?? null, community.id, c.req.param("id")));
});

app.post("/api/timebank/listings", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  return c.json(await createTimebankListing(c.env.DB, { id: user.id, name: userName(user) }, await c.req.json().catch(() => null), community.id), 201);
});

app.patch("/api/timebank/listings/:id", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  return c.json(await updateTimebankListing(c.env.DB, user.id, c.req.param("id"), await c.req.json().catch(() => null), community.id));
});

app.get("/api/timebank/listings/:id/image", async (c) => {
  const user = c.req.header("Authorization") ? await currentUser(c.env, c.req.raw) : null;
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  return getTimebankPhoto(c.env.DB, c.env.SCAN_IMAGES, community.id, c.req.param("id"), user?.id ?? null);
});

app.on(["PUT", "DELETE"], "/api/timebank/listings/:id/image", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  return c.json(await setTimebankPhoto(c.env.DB, c.env.SCAN_IMAGES, community.id, user.id, c.req.param("id"), c.req.raw));
});

app.post("/api/timebank/exchanges", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  return c.json(await proposeTimebankExchange(c.env.DB, { id: user.id, name: userName(user) }, await c.req.json().catch(() => null), community.id), 201);
});

app.patch("/api/timebank/exchanges/:id", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const community = await resolveTimebankCommunity(c.env.DB, c.req.raw);
  return c.json(await resolveTimebankExchange(c.env.DB, user.id, c.req.param("id"), await c.req.json().catch(() => null), community.id));
});

app.get("/api/accounts", async (c) => {
  await currentUser(c.env, c.req.raw);
  const q = (c.req.query("q") || "").trim().toLowerCase();
  const sort = c.req.query("sort") || "balance_desc";
  const limit = Math.max(1, Math.min(Number.parseInt(c.req.query("limit") || "500", 10) || 500, 2000));
  const filters: string[] = [];
  const binds: unknown[] = [];
  if (q) {
    filters.push("(lower(name) LIKE ? OR lower(email) LIKE ?)");
    binds.push(`%${q}%`, `%${q}%`);
  }
  const orderBy =
    sort === "balance_asc"
      ? "balance ASC, lower(name) ASC"
      : sort === "name_asc"
        ? "lower(name) ASC"
        : sort === "name_desc"
          ? "lower(name) DESC"
          : "balance DESC, lower(name) ASC";
  const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
  const rows = await c.env.DB.prepare(`SELECT * FROM ledger_accounts ${where} ORDER BY ${orderBy} LIMIT ?`)
    .bind(...binds, limit)
    .all<LedgerAccountRow>();
  return c.json((rows.results || []).map(mapLedgerAccount));
});

app.get("/api/admin/accounts", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  if (!adminUser(user, c.env)) return c.json([]);
  const rows = await c.env.DB.prepare("SELECT * FROM ledger_accounts ORDER BY balance DESC, lower(name) ASC")
    .all<LedgerAccountRow>();
  return c.json((rows.results || []).map(mapLedgerAccount));
});

app.get("/api/accounts/me", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  return c.json(mapLedgerAccount(await accountForUser(c.env.DB, user)));
});

app.get("/api/accounts/me/automation", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const account = await accountForUser(c.env.DB, user);
  const base = new URL(c.req.url).origin;
  return c.json({
    account_id: account.id,
    name: account.name,
    email: account.email,
    balance: Number(account.balance || 0),
    currency: "DEM",
    account_endpoint: `${base}/api/accounts/me`,
    incoming_transactions_endpoint: `${base}/api/accounts/me/transactions/incoming?limit=50`,
    all_transactions_endpoint: `${base}/api/accounts/me/transactions?limit=50`,
    send_payment_endpoint: `${base}/api/transactions`,
    send_url_template: `${base}/send?to=${account.id}&amount={amount}`,
    updated_at: account.updated_at,
  });
});

app.get("/api/accounts/me/transactions", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const account = await accountForUser(c.env.DB, user);
  const limit = Math.max(1, Math.min(Number.parseInt(c.req.query("limit") || "50", 10) || 50, 500));
  const rows = await c.env.DB.prepare(
    `SELECT t.*, fa.name AS from_account_name, ta.name AS to_account_name
     FROM ledger_transactions t
     LEFT JOIN ledger_accounts fa ON fa.id = t.from_account_id
     LEFT JOIN ledger_accounts ta ON ta.id = t.to_account_id
     WHERE t.from_account_id = ? OR t.to_account_id = ?
     ORDER BY t.timestamp DESC
     LIMIT ?`,
  )
    .bind(account.id, account.id, limit)
    .all<LedgerTransactionRow>();
  return c.json((rows.results || []).map(mapRecentTransaction));
});

app.get("/api/accounts/me/transactions/incoming", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const account = await accountForUser(c.env.DB, user);
  const limit = Math.max(1, Math.min(Number.parseInt(c.req.query("limit") || "50", 10) || 50, 500));
  const rows = await c.env.DB.prepare(
    `SELECT t.*, fa.name AS from_account_name, ta.name AS to_account_name
     FROM ledger_transactions t
     LEFT JOIN ledger_accounts fa ON fa.id = t.from_account_id
     LEFT JOIN ledger_accounts ta ON ta.id = t.to_account_id
     WHERE t.to_account_id = ?
     ORDER BY t.timestamp DESC
     LIMIT ?`,
  )
    .bind(account.id, limit)
    .all<LedgerTransactionRow>();
  return c.json((rows.results || []).map(mapRecentTransaction));
});

app.post("/api/transactions", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const sender = await accountForUser(c.env.DB, user);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const amount = Number(payload.amount || 0);
  if (!Number.isFinite(amount) || amount <= 0) fail(400, "amount must be greater than 0");
  const toAccountId = stringField(payload, "to_account_id", 120);
  const recipient = toAccountId ? await c.env.DB.prepare("SELECT * FROM ledger_accounts WHERE id = ?").bind(toAccountId).first<LedgerAccountRow>() : null;
  if (toAccountId && !recipient) fail(404, "Recipient account not found");
  if (Number(sender.balance || 0) < amount) fail(400, "Insufficient funds");
  const timestamp = nowIso();
  const transactionId = `txn-${crypto.randomUUID()}`;
  await c.env.DB.prepare("UPDATE ledger_accounts SET balance = balance - ?, updated_at = ? WHERE id = ?").bind(amount, timestamp, sender.id).run();
  if (recipient) {
    await c.env.DB.prepare("UPDATE ledger_accounts SET balance = balance + ?, updated_at = ? WHERE id = ?").bind(amount, timestamp, recipient.id).run();
  }
  await c.env.DB.prepare(
    "INSERT INTO ledger_transactions (id, from_account_id, to_account_id, amount, currency, transaction_type, description, timestamp) VALUES (?, ?, ?, ?, 'DEM', ?, ?, ?)",
  )
    .bind(transactionId, sender.id, recipient?.id || null, amount, stringField(payload, "transaction_type", 80) || "transfer", stringField(payload, "description", 1000) || "Transfer", timestamp)
    .run();
  const row = await c.env.DB.prepare(
    `SELECT t.*, fa.name AS from_account_name, ta.name AS to_account_name
     FROM ledger_transactions t
     LEFT JOIN ledger_accounts fa ON fa.id = t.from_account_id
     LEFT JOIN ledger_accounts ta ON ta.id = t.to_account_id
     WHERE t.id = ?`,
  )
    .bind(transactionId)
    .first<LedgerTransactionRow>();
  return c.json(mapRecentTransaction(row!), 201);
});

app.get("/api/transactions/recent", async (c) => {
  await currentUser(c.env, c.req.raw);
  const limit = Math.max(1, Math.min(Number.parseInt(c.req.query("limit") || "10", 10) || 10, 100));
  const rows = await c.env.DB.prepare(
    `SELECT t.*, fa.name AS from_account_name, ta.name AS to_account_name
     FROM ledger_transactions t
     LEFT JOIN ledger_accounts fa ON fa.id = t.from_account_id
     LEFT JOIN ledger_accounts ta ON ta.id = t.to_account_id
     ORDER BY t.timestamp DESC
     LIMIT ?`,
  )
    .bind(limit)
    .all<LedgerTransactionRow>();
  return c.json((rows.results || []).map(mapRecentTransaction));
});

app.get("/api/system/money-supply/history", async (c) => {
  await currentUser(c.env, c.req.raw);
  const days = Math.max(1, Math.min(Number.parseInt(c.req.query("days") || "365", 10) || 365, 3650));
  const current = await c.env.DB.prepare("SELECT COALESCE(SUM(balance), 0) AS total FROM ledger_accounts").first<{ total: number }>();
  const currentTotal = Number(current?.total || 0);
  const start = Date.now() - days * 24 * 60 * 60 * 1000;
  const points: Array<{ timestamp: string; total_supply: number }> = [];
  const pointCount = Math.min(days, 365) + 1;
  for (let i = pointCount - 1; i >= 0; i -= 1) {
    const timestamp = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    if (timestamp.getTime() < start) continue;
    points.push({ timestamp: timestamp.toISOString(), total_supply: currentTotal });
  }
  if (points.length === 0) points.push({ timestamp: nowIso(), total_supply: currentTotal });
  return c.json({ points, current_total_supply: currentTotal, currency: "DEM" });
});

app.get("/api/ubi/settings", async (c) => {
  await currentUser(c.env, c.req.raw);
  return c.json(await getUbiSettings(c.env.DB));
});

app.patch("/api/ubi/settings", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  if (!adminUser(user, c.env)) fail(403, "Admin access required");
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const current = await getUbiSettings(c.env.DB);
  const intervalSeconds = Math.max(1, Math.min(Number(payload.interval_seconds ?? current.interval_seconds) || current.interval_seconds, 60 * 60 * 24 * 365));
  const denaAnnual = Math.max(0, Number(payload.dena_annual ?? current.dena_annual) || 0);
  const denaPrecision = Math.max(0, Math.min(Number(payload.dena_precision ?? current.dena_precision) || current.dena_precision, 12));
  const entityTypes = Array.isArray(payload.entity_types)
    ? payload.entity_types.map((item) => String(item || "").trim().toLowerCase()).filter(Boolean).slice(0, 20)
    : current.entity_types;
  if (entityTypes.length === 0) fail(400, "At least one entity type is required");
  const timestamp = nowIso();
  await c.env.DB.prepare(
    `INSERT INTO ubi_runtime_settings (id, interval_seconds, dena_annual, dena_precision, entity_types, updated_at, updated_by)
     VALUES (1, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
      interval_seconds = excluded.interval_seconds,
      dena_annual = excluded.dena_annual,
      dena_precision = excluded.dena_precision,
      entity_types = excluded.entity_types,
      updated_at = excluded.updated_at,
      updated_by = excluded.updated_by`,
  )
    .bind(intervalSeconds, denaAnnual, denaPrecision, JSON.stringify(entityTypes), timestamp, user.email || user.id)
    .run();
  return c.json(await getUbiSettings(c.env.DB));
});

app.post("/api/ubi/tick", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  if (!adminUser(user, c.env)) fail(403, "Admin access required");
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const scheduledTime = payload.scheduled_time ? Date.parse(String(payload.scheduled_time)) : Date.now();
  if (!Number.isFinite(scheduledTime)) fail(400, "scheduled_time must be an ISO timestamp");
  return c.json(await runUbiTick(c.env.DB, scheduledTime));
});

app.get("/api/ubi/tick-status", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  if (!adminUser(user, c.env)) fail(403, "Admin access required");
  const state = await c.env.DB.prepare("SELECT * FROM ubi_tick_state WHERE id = 'singleton'").first<Record<string, unknown>>();
  const runs = await c.env.DB.prepare("SELECT * FROM ubi_tick_runs ORDER BY started_at DESC LIMIT 10").all<Record<string, unknown>>();
  return c.json({ state, recent_runs: runs.results || [] });
});

app.get("/api/ubi/eligibility", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const account = await accountForUser(c.env.DB, user);
  const settings = await getUbiSettings(c.env.DB);
  const row = await c.env.DB.prepare("SELECT * FROM ubi_eligibility WHERE account_id = ?")
    .bind(account.id)
    .first<{ is_eligible: number; next_payment_date: string | null; last_payment_amount: number; total_payments_received: number }>();
  if (!row) return c.json({ is_eligible: false, reason: "Not enrolled in UBI system" });
  const today = new Date().toISOString().slice(0, 10);
  const nextPaymentDate = row.next_payment_date || today;
  return c.json({
    is_eligible: Boolean(row.is_eligible),
    payment_due: Boolean(row.is_eligible) && nextPaymentDate <= today,
    estimated_amount: Number(settings.dena_annual || 0),
    next_payment_date: nextPaymentDate,
    last_payment_amount: Number(row.last_payment_amount || 0),
    total_payments_received: Number(row.total_payments_received || 0),
  });
});

app.route('/api/qcash/profile-wallet', qcashWalletRoutes(currentUser, async(env,request)=>new URL(await publicPortalBase(env,request)).origin));
app.route('/api/qcash', qcashRoutes());
app.route('/api/admin/website-observatory', websiteObservatoryRoutes(currentUser));
app.route('/api/admin/mcp-statistics',mcpLiveStatisticsRoutes(currentUser));
app.route('/api/admin/visitor-statistics', visitorStatisticsRoutes(currentUser));

app.get("/api/system/metrics", async (c) => {
  await currentUser(c.env, c.req.raw);
  const accountStats = await c.env.DB.prepare(
    `SELECT
      COUNT(*) AS total_accounts,
      COALESCE(AVG(balance), 0) AS average_balance,
      COALESCE(SUM(balance), 0) AS total_money_supply,
      COALESCE(SUM(CASE WHEN lower(entity_type) = 'individual' THEN 1 ELSE 0 END), 0) AS individual_accounts,
      COALESCE(SUM(CASE WHEN lower(entity_type) = 'business' THEN 1 ELSE 0 END), 0) AS business_accounts,
      COALESCE(SUM(CASE WHEN lower(entity_type) = 'nonprofit' THEN 1 ELSE 0 END), 0) AS nonprofit_accounts
     FROM ledger_accounts`,
  ).first<Record<string, number>>();
  const transactionStats = await c.env.DB.prepare(
    `SELECT
      COUNT(*) AS total_transactions,
      COALESCE(SUM(amount), 0) AS total_transaction_volume
     FROM ledger_transactions`,
  ).first<Record<string, number>>();
  return c.json({
    ...(accountStats || {}),
    ...(transactionStats || {}),
    timestamp: nowIso(),
    market_open: true,
    currency: "DEM",
  });
});

app.get("/api/stocks", async (c) => {
  await currentUser(c.env, c.req.raw);
  return c.json([]);
});
app.post("/api/stocks", async (c) => {
  await currentUser(c.env, c.req.raw);
  return c.json({ detail: "Stock issuance is not implemented in the Cloudflare org worker yet" }, 501);
});
app.post("/api/stocks/orders", async (c) => {
  await currentUser(c.env, c.req.raw);
  return c.json({ detail: "Stock orders are not implemented in the Cloudflare org worker yet" }, 501);
});
app.get("/api/portfolio", async (c) => {
  await currentUser(c.env, c.req.raw);
  return c.json({ holdings: [], total_value: 0, currency: "DEM" });
});
app.get("/api/insurance/policies", async (c) => {
  await currentUser(c.env, c.req.raw);
  return c.json([]);
});
app.post("/api/insurance/policies", async (c) => {
  await currentUser(c.env, c.req.raw);
  return c.json({ detail: "Insurance policies are not implemented in the Cloudflare org worker yet" }, 501);
});
app.post("/api/fiscal/proposals", async (c) => {
  await currentUser(c.env, c.req.raw);
  return c.json({ detail: "Fiscal proposals are not implemented in the Cloudflare org worker yet" }, 501);
});
app.post("/api/fiscal/proposals/:proposalId/vote", async (c) => {
  await currentUser(c.env, c.req.raw);
  return c.json({ detail: "Fiscal proposal voting is not implemented in the Cloudflare org worker yet" }, 501);
});
app.post("/api/tax/calculate", async (c) => {
  await currentUser(c.env, c.req.raw);
  return c.json({ tax_due: 0, currency: "DEM" });
});
app.post("/api/tax/pay", async (c) => {
  await currentUser(c.env, c.req.raw);
  return c.json({ detail: "Tax payments are not implemented in the Cloudflare org worker yet" }, 501);
});

export async function executeGovernanceAction(db: D1Database, user: PidpUser, action: GovernanceAction,
  motionId: string | null, payload: Record<string, unknown>, isOperator = false, previewAuthorized = false) {
  const documentMotion = motionId ? await requireGovernanceMotion(db, motionId) : null;
  if (payload.document_id || documentMotion?.document_id) {
    if (!previewAuthorized) fail(409, 'Document tickets require the governance preview and apply flow');
    const id = await executeDocumentMotion(db, { id: user.id, name: userName(user) }, action, documentMotion, payload);
    return await mapGovernanceMotion(db, await requireGovernanceMotion(db, id));
  }
  if (payload.parent_motion_id && (await requireGovernanceMotion(db, String(payload.parent_motion_id))).document_id) {
    fail(400, 'Document tickets require an exact-text proposal through their document page');
  }
  const organizationId = action === 'propose' ? stringField(payload, 'proposer_org_id', 120)
    : (await requireGovernanceMotion(db, motionId!)).proposer_org_id;
  if (organizationId) {
    const role = await organizationRole(db, organizationId, user.id);
    if (!role && !isOperator) fail(403, 'Active organization membership required');
    if (['open-voting', 'table', 'resolve'].includes(action) || (action === 'propose' && payload.proposer_type === 'org')) {
      await authorizeOrganization(db, { id: user.id, name: userName(user), email: user.email || null, isOperator }, 'manage', organizationId);
    }
    if (action === 'propose' && payload.parent_motion_id) {
      const parent = await requireGovernanceMotion(db, String(payload.parent_motion_id));
      if (parent.proposer_org_id !== organizationId) fail(404, 'Parent motion not found in this organization');
    }
  }
  if (action === "propose") {
    const title = stringField(payload, "title", 500);
    const body = stringField(payload, "body", 50000);
    if (!title || !body) fail(400, "title and body are required");
    const type = stringField(payload, "type", 20) === "amendment" ? "amendment" : "main";
    const parentMotionId = stringField(payload, "parent_motion_id", 120);
    if (type === "amendment" && !parentMotionId) fail(400, "parent_motion_id is required for amendments");
    if (parentMotionId) await requireGovernanceMotion(db, parentMotionId);
    const proposerType = stringField(payload, "proposer_type", 20) === "org" ? "org" : "user";
    const proposerOrgId = stringField(payload, "proposer_org_id", 120);
    let proposerOrgName: string | null = null;
    if (proposerType === "org" && proposerOrgId) {
      const org = await db.prepare("SELECT name FROM organizations WHERE id = ?").bind(proposerOrgId).first<{ name: string }>();
      proposerOrgName = org?.name || null;
    }
    const id = `mot-${crypto.randomUUID().slice(0, 12)}`;
    const createdAt = nowIso();
    await db.prepare(
      `INSERT INTO governance_motions
        (id, type, parent_motion_id, title, body, proposed_body_diff, status, proposer_type, proposer_id, proposer_name,
         proposer_user_name, proposer_org_id, proposer_org_name, created_at, updated_at, quorum_required)
       VALUES (?, ?, ?, ?, ?, ?, 'proposed', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        type,
        parentMotionId,
        title,
        body,
        stringField(payload, "proposed_body_diff", 50000),
        proposerType,
        user.id,
        proposerType === "org" ? proposerOrgName || "Organization" : userName(user),
        userName(user),
        proposerOrgId,
        proposerOrgName,
        createdAt,
        createdAt,
        Math.max(1, Math.min(Number(payload.quorum_required || 5) || 5, 1000000)),
      )
      .run();
    return await mapGovernanceMotion(db, (await requireGovernanceMotion(db, id)));
  }
  if (action === "second") {
    const motion = await requireGovernanceMotion(db, motionId!);
    if (motion.status !== "proposed") fail(400, "Motion can only be seconded when in proposed status");
    if (motion.proposer_id === user.id) fail(400, "Proposer cannot second their own motion");
    const updated = await updateGovernanceStatus(db, motion.id, "discussion", {
      seconder_id: user.id,
      seconder_name: userName(user),
      discussion_deadline: addDaysIso(7),
    });
    return await mapGovernanceMotion(db, updated);
  }
  if (action === "open-voting") {
    if (organizationId) {
      const pending = await db.prepare("SELECT id FROM governance_motions WHERE parent_motion_id = ? AND status NOT IN ('passed', 'failed', 'withdrawn') LIMIT 1").bind(motionId).first();
      if (pending) fail(409, 'Resolve pending amendments before opening voting');
    }
    const motion = await requireGovernanceMotion(db, motionId!);
    if (!["discussion", "seconded", "proposed"].includes(motion.status)) fail(400, "Motion cannot be opened for voting from its current status");
    const updated = await updateGovernanceStatus(db, motion.id, "voting", { voting_deadline: addDaysIso(7) });
    return await mapGovernanceMotion(db, updated);
  }
  if (action === "table") {
    const motion = await requireGovernanceMotion(db, motionId!);
    if (["passed", "failed", "withdrawn"].includes(motion.status)) fail(400, "Motion is already closed");
    const updated = await updateGovernanceStatus(db, motion.id, "tabled");
    return await mapGovernanceMotion(db, updated);
  }
  if (action === "withdraw") {
    const motion = await requireGovernanceMotion(db, motionId!);
    if (motion.proposer_id !== user.id && !isOperator) fail(403, "Only the proposer can withdraw this motion");
    if (["passed", "failed"].includes(motion.status)) fail(400, "Motion is already resolved");
    const updated = await updateGovernanceStatus(db, motion.id, "withdrawn");
    return await mapGovernanceMotion(db, updated);
  }
  if (action === "vote") {
    const motion = await requireGovernanceMotion(db, motionId!);
    if (motion.status !== "voting") fail(400, "Voting is not open for this motion");
    const choice = stringField(payload, "choice", 20);
    if (!choice || !["yea", "nay", "abstain"].includes(choice)) fail(400, "choice must be yea, nay, or abstain");
    await db.prepare(
      `INSERT INTO governance_votes (id, motion_id, user_id, user_name, choice, cast_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(motion_id, user_id) DO UPDATE SET choice = excluded.choice, user_name = excluded.user_name, cast_at = excluded.cast_at`,
    )
      .bind(`vote-${crypto.randomUUID()}`, motion.id, user.id, userName(user), choice, nowIso())
      .run();
    const updated = await requireGovernanceMotion(db, motion.id);
    return await mapGovernanceMotion(db, updated);
  }
  if (action === "resolve") {
    const motion = await requireGovernanceMotion(db, motionId!);
    if (motion.status !== 'voting') fail(409, 'Voting must be open before resolving a motion');
    const result = await formalVoteCounts(db, motion.id, Number(motion.quorum_required || 1));
    const status = result.passed ? "passed" : "failed";
    const updatedAt = nowIso();
    await db.prepare("UPDATE governance_motions SET status = ?, result = ?, updated_at = ? WHERE id = ?")
      .bind(status, JSON.stringify(result), updatedAt, motion.id)
      .run();
    return await mapGovernanceMotion(db, await requireGovernanceMotion(db, motion.id));
  }
  if (action === "comment") {
    const motion = await requireGovernanceMotion(db, motionId!);
    const body = stringField(payload, "body", 10000);
    if (!body) fail(400, "body is required");
    const id = `comment-${crypto.randomUUID()}`;
    const timestamp = nowIso();
    await db.prepare(
      "INSERT INTO governance_comments (id, motion_id, user_id, user_name, body, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
      .bind(id, motion.id, user.id, userName(user), body, timestamp, timestamp)
      .run();
    return { id, motion_id: motion.id, author_id: user.id, author_name: userName(user), body, created_at: timestamp };
  }
  fail(400, 'Unknown governance action');
}

app.route('/api/governance/documents', governanceDocumentRoutes(currentUser, governanceService));

app.get("/api/governance/motions", async (c) => {
  const url = new URL(c.req.url);
  const search = (url.searchParams.get("search") || "").trim().toLowerCase();
  const statuses = url.searchParams.getAll("status").map((item) => item.trim()).filter(Boolean);
  const type = (url.searchParams.get("type") || "").trim();
  const parentMotionId = url.searchParams.get("parent_motion_id");
  const filters: string[] = [];
  const binds: unknown[] = [];
  if (search) {
    filters.push("(lower(title) LIKE ? OR lower(body) LIKE ?)");
    binds.push(`%${search}%`, `%${search}%`);
  }
  if (statuses.length > 0) {
    filters.push(`status IN (${statuses.map(() => "?").join(", ")})`);
    binds.push(...statuses);
  }
  if (type) {
    filters.push("type = ?");
    binds.push(type);
  }
  if (parentMotionId) {
    filters.push("parent_motion_id = ?");
    binds.push(parentMotionId);
  }
  const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
  const rows = await c.env.DB.prepare(
    `SELECT m.*,
      COALESCE((SELECT SUM(CASE WHEN ev.direction = 'up' THEN 1 WHEN ev.direction = 'down' THEN -1 ELSE 0 END)
        FROM governance_engagement_votes ev WHERE ev.motion_id = m.id), 0) AS score
     FROM governance_motions m
     ${where}
     ORDER BY created_at DESC
     LIMIT 500`,
  )
    .bind(...binds)
    .all<GovernanceMotionRow>();
  return c.json(await Promise.all((rows.results || []).map((row) => mapGovernanceMotion(c.env.DB, row))));
});

app.post("/api/governance/motions", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await executeGovernanceAction(c.env.DB, user, "propose", null, await c.req.json().catch(() => ({})), adminUser(user, c.env)), 201);
});

app.get("/api/governance/motions/:motionId", async (c) => {
  return c.json(await mapGovernanceMotion(c.env.DB, await requireGovernanceMotion(c.env.DB, c.req.param("motionId"))));
});

app.post("/api/governance/motions/:motionId/second", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await executeGovernanceAction(c.env.DB, user, "second", c.req.param("motionId"), {}, adminUser(user, c.env)));
});

app.post("/api/governance/motions/:motionId/open-voting", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await executeGovernanceAction(c.env.DB, user, "open-voting", c.req.param("motionId"), {}, adminUser(user, c.env)));
});

app.post("/api/governance/motions/:motionId/table", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await executeGovernanceAction(c.env.DB, user, "table", c.req.param("motionId"), {}, adminUser(user, c.env)));
});

app.post("/api/governance/motions/:motionId/withdraw", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await executeGovernanceAction(c.env.DB, user, "withdraw", c.req.param("motionId"), {}, adminUser(user, c.env)));
});

app.post("/api/governance/motions/:motionId/vote", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await executeGovernanceAction(c.env.DB, user, "vote", c.req.param("motionId"), await c.req.json().catch(() => ({})), adminUser(user, c.env)));
});
app.post("/api/governance/motions/:motionId/votes", (c) => app.fetch(new Request(new URL(`/api/governance/motions/${c.req.param("motionId")}/vote`, c.req.url), c.req.raw), c.env));

app.post("/api/governance/motions/:motionId/resolve", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await executeGovernanceAction(c.env.DB, user, "resolve", c.req.param("motionId"), {}, adminUser(user, c.env)));
});

app.get("/api/governance/motions/:motionId/results", async (c) => {
  const motion = await requireGovernanceMotion(c.env.DB, c.req.param("motionId"));
  if (motion.document_id) return c.json((await documentMotionDetail(c.env.DB, motion)).results);
  return c.json(await formalVoteCounts(c.env.DB, motion.id, Number(motion.quorum_required || 1)));
});

app.post("/api/governance/motions/:motionId/upvote", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const motion = await requireGovernanceMotion(c.env.DB, c.req.param("motionId"));
  const existing = await c.env.DB.prepare("SELECT direction FROM governance_engagement_votes WHERE motion_id = ? AND user_id = ?")
    .bind(motion.id, user.id)
    .first<{ direction: string }>();
  let userVote: "up" | null = "up";
  if (existing?.direction === "up") {
    await c.env.DB.prepare("DELETE FROM governance_engagement_votes WHERE motion_id = ? AND user_id = ?").bind(motion.id, user.id).run();
    userVote = null;
  } else {
    const timestamp = nowIso();
    await c.env.DB.prepare(
      `INSERT INTO governance_engagement_votes (motion_id, user_id, user_name, direction, created_at, updated_at)
       VALUES (?, ?, ?, 'up', ?, ?)
       ON CONFLICT(motion_id, user_id) DO UPDATE SET direction = 'up', user_name = excluded.user_name, updated_at = excluded.updated_at`,
    )
      .bind(motion.id, user.id, userName(user), timestamp, timestamp)
      .run();
  }
  return c.json({ score: await governanceScore(c.env.DB, motion.id), user_vote: userVote });
});

app.post("/api/governance/motions/:motionId/downvote", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const motion = await requireGovernanceMotion(c.env.DB, c.req.param("motionId"));
  const existing = await c.env.DB.prepare("SELECT direction FROM governance_engagement_votes WHERE motion_id = ? AND user_id = ?")
    .bind(motion.id, user.id)
    .first<{ direction: string }>();
  let userVote: "down" | null = "down";
  if (existing?.direction === "down") {
    await c.env.DB.prepare("DELETE FROM governance_engagement_votes WHERE motion_id = ? AND user_id = ?").bind(motion.id, user.id).run();
    userVote = null;
  } else {
    const timestamp = nowIso();
    await c.env.DB.prepare(
      `INSERT INTO governance_engagement_votes (motion_id, user_id, user_name, direction, created_at, updated_at)
       VALUES (?, ?, ?, 'down', ?, ?)
       ON CONFLICT(motion_id, user_id) DO UPDATE SET direction = 'down', user_name = excluded.user_name, updated_at = excluded.updated_at`,
    )
      .bind(motion.id, user.id, userName(user), timestamp, timestamp)
      .run();
  }
  return c.json({ score: await governanceScore(c.env.DB, motion.id), user_vote: userVote });
});

app.get("/api/governance/motions/:motionId/user-vote", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const motion = await requireGovernanceMotion(c.env.DB, c.req.param("motionId"));
  const row = await c.env.DB.prepare("SELECT direction FROM governance_engagement_votes WHERE motion_id = ? AND user_id = ?")
    .bind(motion.id, user.id)
    .first<{ direction: string }>();
  return c.json({ user_vote: row?.direction || null });
});

app.get("/api/governance/motions/:motionId/vote-counts", async (c) => {
  const motion = await requireGovernanceMotion(c.env.DB, c.req.param("motionId"));
  return c.json(await governanceVoteCounts(c.env.DB, motion.id));
});

app.get("/api/governance/motions/:motionId/comments", async (c) => {
  const motion = await requireGovernanceMotion(c.env.DB, c.req.param("motionId"));
  const rows = await c.env.DB.prepare("SELECT * FROM governance_comments WHERE motion_id = ? ORDER BY created_at ASC")
    .bind(motion.id)
    .all<GovernanceCommentRow>();
  return c.json((rows.results || []).map((row) => ({
    id: row.id,
    motion_id: row.motion_id,
    author_id: row.user_id,
    author_name: row.user_name,
    body: row.body,
    created_at: row.created_at,
  })));
});

app.post("/api/governance/motions/:motionId/comments", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  return c.json(await executeGovernanceAction(c.env.DB, user, "comment", c.req.param("motionId"), await c.req.json().catch(() => ({})), adminUser(user, c.env)), 201);
});

app.get("/api/network/contact/:slug", async (c) => { c.header("Cache-Control", "no-store"); return c.json(await publicContact(c.env, c.req.raw, c.req.param("slug"))); });
app.get('/api/network/users/by-id/:userId/profile', async c => {
  c.header('Cache-Control', 'no-store');
  const row = await c.env.DB.prepare('SELECT slug FROM user_contact_pages WHERE user_id = ?').bind(c.req.param('userId')).first<{slug:string}>();
  const profile = await publicContact(c.env, c.req.raw, row?.slug || c.req.param('userId'));
  return c.redirect(`/users/${encodeURIComponent(profile.slug)}`, 302);
});
app.get("/api/network/users/public/:slug", async (c) => { c.header("Cache-Control", "no-store"); return c.json(await publicContact(c.env, c.req.raw, c.req.param("slug"))); });
app.get("/api/network/users/public/:slug/favorite-companies", async c => {
  c.header('Cache-Control', 'no-store');
  const contact = await publicContact(c.env, c.req.raw, c.req.param('slug'));
  const owner = c.req.header('Authorization') ? (await currentUser(c.env, c.req.raw)).id === contact.user_id : false;
  return c.json(await profileFavoriteCompanies(c.env.DB, contact.user_id, contact.enabled, owner));
});
app.put("/api/network/contact/me/favorite-companies", async c => {
  c.header('Cache-Control', 'no-store');
  const user = await currentUser(c.env, c.req.raw);
  const contact = await contactForUser(c.env, c.req.raw, user);
  await setFavoriteCompaniesSharing(c.env.DB, user.id, await c.req.json().catch(() => null));
  return c.json(await profileFavoriteCompanies(c.env.DB, user.id, Boolean(contact.enabled), true));
});
app.get("/api/network/users/public/:slug/events", async (c) => {
  const contact = await publicContact(c.env, c.req.raw, c.req.param("slug"));
  const limit = Math.max(1, Math.min(Number.parseInt(c.req.query("limit") || "60", 10) || 60, 200));
  const upcomingOnly = (c.req.query("upcoming_only") || "true").toLowerCase() !== "false";
  const registered = c.req.query('participation') === 'registered';
  if (registered && !contact.enabled) {
    let owner = false;
    if (c.req.header('Authorization')) { try { owner = (await currentUser(c.env,c.req.raw)).id === contact.user_id; } catch {} }
    if (!owner) return c.json([]);
  }
  const rows = await profileEvents<EventRow>(c.env.DB, contact.user_id, registered, upcomingOnly, limit);
  return c.json(await Promise.all(rows.map((row) => mapEvent(c.env, c.req.raw, row))));
});

app.post("/api/health-insurance/services", async (c) => {
  const user = await currentUser(c.env, c.req.raw);
  const payload = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const requestedHostType = String(payload.host_type || "individual").trim().toLowerCase();
  let host;
  if (requestedHostType === "org") {
    const requestedOrgId = String(payload.host_org_id || "").trim();
    if (!requestedOrgId) fail(400, "host_org_id is required");
    const organization = await organizationByIdOrSlug(c.env.DB, requestedOrgId);
    if (!organization) fail(404, "Organization not found");
    await authorizeOrganization(c.env.DB, organizationActor(user, c.env), "manage", organization.id);
    host = {
      host_type: "org" as const,
      host_user_id: null,
      host_user_name: null,
      host_org_id: organization.id,
      host_org_name: organization.name,
    };
  } else {
    host = {
      host_type: "individual" as const,
      host_user_id: user.id,
      host_user_name: userName(user),
      host_org_id: null,
      host_org_name: null,
    };
  }
  const service = await publishHealthInsuranceService(c.env.DB, validateHealthInsuranceServicePublish(payload, host));
  if (service?.host_user_id && Number((service as { google_calendar_sync?: number | boolean }).google_calendar_sync || 0)) {
    try {
      await pidpServiceJson(c.env, "/service/google-calendar/availability", {
        owner_user_id: service.host_user_id,
        external_service_id: service.id,
        summary: service.name,
        description: service.description,
        timezone: service.timezone,
        weekdays: Array.isArray(payload.weekdays) ? payload.weekdays : [],
        starts_at: payload.starts_at,
        ends_at: payload.ends_at,
      });
    } catch (error) {
      await c.env.DB.batch([
        c.env.DB.prepare("DELETE FROM health_insurance_service_hours WHERE service_id = ?").bind(service.id),
        c.env.DB.prepare("DELETE FROM health_insurance_services WHERE id = ?").bind(service.id),
      ]);
      throw error;
    }
  }
  return c.json(service, 201);
});

app.post("/api/network/chat/bootstrap", async (c) => {
  await currentUser(c.env, c.req.raw);
  if (!c.env.ORG_MATRIX_HOMESERVER_URL || !c.env.ORG_MATRIX_ADMIN_TOKEN || !c.env.ORG_MATRIX_PASSWORD_SECRET) {
    return c.json({ detail: "Matrix bootstrap is not configured for the Cloudflare org worker" }, 503);
  }
  return c.json({ detail: "Matrix bootstrap is not implemented in the Cloudflare org worker yet" }, 501);
});

app.all("/api/chat", (c) => proxyChatRequest(c.req.raw, c.env));
app.all("/api/chat/*", (c) => proxyChatRequest(c.req.raw, c.env));

app.route('/api/email', emailRoutes(currentUser));
app.route('/api/support', supportRoutes(currentUser));

app.all("*", (c) => c.json({ detail: "Endpoint is not implemented in the Cloudflare org worker" }, 501));

function orgWorkerFetch(request: Request, env: Env, ctx: ExecutionContext) {
  const url = new URL(request.url);
const privateFollowRoute = /^\/api\/network\/(following\/(events|orgs)|orgs\/[^/]+\/follow|notifications(?:\/.*)?)$/.test(url.pathname);
  if (env.ORGANIZATION_REPLICA_SOURCE && (privateFollowRoute || /^\/api\/support(?:\/|$)/.test(url.pathname))) {
    const upstream = new URL(env.ORGANIZATION_REPLICA_SOURCE);
    upstream.pathname = upstream.pathname.replace(/\/network\/replication\/snapshot$/, "") + url.pathname.replace(/^\/api/, "");
    upstream.search = url.search;
    return fetch(new Request(upstream.href,request),{redirect:'manual'});
  }
  if (env.ORGANIZATION_REPLICA_SOURCE && ["GET","HEAD"].includes(request.method)
    && (/^\/api\/network\/orgs\/public\/[^/]+\/media\/[^/]+$/.test(url.pathname)
      || /^\/api\/network\/initiatives\/public(?:\/[^/]+\/history)?$/.test(url.pathname)
      || /^\/api\/network\/users\/public\/[^/]+\/favorite-companies$/.test(url.pathname)
      || url.pathname.startsWith('/api/network/ecosystem/public/')
      || url.pathname === '/api/network/search')) {
    const upstream = new URL(env.ORGANIZATION_REPLICA_SOURCE);
    upstream.pathname = upstream.pathname.replace(/\/network\/replication\/snapshot$/, "") + url.pathname.replace(/^\/api/, "");
    upstream.search = url.search;
    return fetch(upstream.href,{method:request.method,redirect:"manual",
      headers: url.pathname.endsWith("/favorite-companies") && request.headers.has("Authorization")
        ? {Authorization: request.headers.get("Authorization")!} : undefined});
  }
  if (request.method === "GET" && (url.pathname === "/.well-known/oauth-protected-resource"
    || url.pathname === "/.well-known/oauth-protected-resource/api/org/mcp"
    || url.pathname.startsWith("/.well-known/oauth-protected-resource/"))) {
    try { return oauthProtectedResourceMetadataResponse(env, request); } catch (error) { return eventErrorResponse(error, env, request); }
  }
  return app.fetch(request, env, ctx);
}

export default {
  fetch: orgWorkerFetch,
  async email(message:ForwardableEmailMessage,env:Env){
    const {receiveSupportEmail}=await import('./supportEmail');
    await receiveSupportEmail(message,env);
  },
  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext) {
    if (env.ORGANIZATION_REPLICA_SOURCE) { ctx.waitUntil(replicateOrganizations(env)); return; }
    ctx.waitUntil(runRetention(env.DB, controller.scheduledTime, false, env.SCAN_IMAGES).then(counts => {
      console.info(JSON.stringify({event:'orgportal.retention',counts,backlog:Object.values(counts).some(n=>n===500)}));
    }).catch(() => { console.error(JSON.stringify({event:'orgportal.retention',outcome:'error'})); throw new Error('Retention cleanup failed'); }));
    ctx.waitUntil(pruneWebsiteObservatory(env));
    ctx.waitUntil(dispatchFollowEventNotifications(env.DB));
    ctx.waitUntil(replicateChangeJournal(env));
    ctx.waitUntil(Promise.all([runUbiTick(env.DB, controller.scheduledTime), dispatchTimebankPush(env)]));
    ctx.waitUntil(runOrganizationStatusEmail(env));
    ctx.waitUntil(runPresentationHostEmail(env).then(counts=>{console.info(JSON.stringify({event:'orgportal.presentation_host_email',counts}));}));
    ctx.waitUntil(runOrganizationInvitations(env));
    ctx.waitUntil(runEmailDelivery(env));
    ctx.waitUntil(dispatchOrganizationStatusPush(env));
    ctx.waitUntil(dispatchPushOutbox(env));
    ctx.waitUntil(provisionPendingOrganizationChats(env));
  },
  async queue(batch: MessageBatch<import("./push").PushDeliveryJob>, env: Env) {
    if (env.ORGANIZATION_REPLICA_SOURCE) { batch.retryAll(); return; }
    await consumePushBatch(batch, env);
  },
};
