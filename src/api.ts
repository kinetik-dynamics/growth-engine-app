import { convertFileSrc, invoke } from "@tauri-apps/api/core";
import type { CoverDesign, CustomTemplate, SavedCoverTemplate } from "./coverDesign";

export interface Session {
  baseUrl: string;
  userName: string;
  userEmail: string;
  companyName: string | null;
  websiteUrl: string | null;
}

export interface Offer {
  id: number;
  name: string;
  promise: string;
  description: string | null;
  price_range: string | null;
  timeline: string | null;
  deliverables: string[];
  drafted_by_agent: boolean;
  case_studies_count: number;
  leads_count: number;
  icps: { id: number; name: string; pain: string | null }[];
  case_studies: { id: number; title: string; client_name: string | null; result: string }[];
}

export type OfferPricing = "all" | "priced" | "unpriced";
export type OfferSource = "all" | "agent" | "manual";
export type OfferSort = "newest" | "drafted" | "name" | "proof" | "recent";

export interface OfferFilters {
  search?: string;
  icpId?: number | null;
  pricing?: OfferPricing;
  source?: OfferSource;
  sort?: OfferSort;
}

/** One page of offers from the server, plus totals that ignore the filters. */
export interface OfferPage {
  offers: Offer[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
  stats: { total: number; drafted_by_agent: number; priced: number; with_proof: number };
  icp_options: { id: number; name: string }[];
}

/** An offer the AI agent drafted, kept in the app until it is synced to the main site. */
export interface OfferDraft {
  id: string;
  name: string;
  promise: string;
  description: string;
  priceRange: string;
  timeline: string;
  deliverables: string[];
  /** Ids of the main site's ICPs this offer is for. */
  icpIds: number[];
  /** Ids of the main site's case studies that prove it. */
  caseStudyIds: number[];
  /** Why the agent picked this offer. */
  rationale: string;
  provider: string | null;
  createdAt: number;
  updatedAt: number;
  syncedAt: number | null;
  remoteId: number | null;
}

export type OfferDraftEdit = Pick<
  OfferDraft,
  "id" | "name" | "promise" | "description" | "priceRange" | "timeline" | "deliverables" | "icpIds" | "caseStudyIds"
>;

export interface OfferRequest {
  provider: string;
  count: number;
  /** Optional steer for the agent; blank lets it pick from all the material. */
  focus: string;
  /** ICPs to base the offers on; empty means all of them. */
  icpIds: number[];
  /** Case studies to base the offers on; empty means all of them. */
  proofIds: number[];
  /** The offer skill the agent follows, or null for the built-in rules. */
  skillId: string | null;
}

export type OfferOutcome =
  | { kind: "created"; offers: OfferDraft[] }
  | { kind: "permissionNeeded"; provider: string; tools: string[] };

export type IdeaTab = "drafts" | "sent";

/** One page of the local ideas, latest first, plus the totals of both tabs. */
export interface IdeaPage {
  ideas: Idea[];
  page: number;
  lastPage: number;
  /** Ideas in the requested tab, across all pages. */
  total: number;
  draftCount: number;
  sentCount: number;
}

export interface CliStatus {
  id: string;
  name: string;
  command: string;
  installed: boolean;
  path: string | null;
  version: string | null;
}

export interface Idea {
  id: string;
  title: string;
  shortNotes: string;
  painAddressed: string;
  targetKeyword: string;
  pattern: string;
  tag: string;
  source: string;
  channelId: string | null;
  channelName: string | null;
  /** The platform the idea was planned for: LinkedIn, Facebook, X or Website. */
  channelPlatform: string | null;
  /** The topic the plan was focused on, if one was given. */
  topicTitle: string | null;
  topicDescription: string | null;
  scheduledDate: string | null;
  scheduledTime: string | null;
  offerName: string | null;
  suggestedDraft: string;
  imagePrompt: string | null;
  status: string;
  provider: string | null;
  createdAt: number;
  /** When the idea was last sent to the main site (ms since epoch), if ever. */
  sentAt: number | null;
  remoteId: number | null;
  /** The channels picked on the Write post page, each with its schedule. */
  publishChannels: ChannelSchedule[];
  /** When the idea's post last joined the main site's publish queue (ms since epoch). */
  publishedAt: number | null;
  /** The cover image's file in the app folder; load it with api.ideaImage. */
  imageFile: string | null;
  /** Channel id → image file, for channels with their own image; load one with api.channelImage. */
  channelImages: Record<string, string>;
  /** The design the cover was drawn from; null when it was uploaded or generated. */
  coverDesign: CoverDesign | null;
  /** Channel id → design, for channel images drawn from a template. */
  channelDesigns: Record<string, CoverDesign>;
  /** The idea skill the plan wrote this idea with. */
  skillName: string | null;
}

/** One text of a cover template the AI agent writes. */
export interface CoverField {
  id: string;
  kind: string;
  hint: string;
  maxChars: number;
}

/** The post a cover is made for. */
export interface CoverPost {
  id: string;
  title: string;
  text: string;
}

export interface ChannelSchedule {
  id: string;
  scheduledDate: string | null;
  scheduledTime: string | null;
  /** Off when the post goes out here as text only. */
  withImage: boolean;
}

/** The fields the idea page can change. */
export type IdeaEdit = Pick<
  Idea,
  | "id"
  | "title"
  | "shortNotes"
  | "painAddressed"
  | "targetKeyword"
  | "pattern"
  | "tag"
  | "channelId"
  | "channelName"
  | "suggestedDraft"
  | "imagePrompt"
  | "publishChannels"
>;

/** A connected account on the main site a post can go out on. */
export interface ComposerChannel {
  id: string;
  platform: string;
  name: string;
  handleOrSub: string;
  avatarUrl: string | null;
}

/** The main site's copy of a sent idea, as its Write post page shows it. */
export interface RemoteComposer {
  idea: {
    id: number;
    title: string;
    shortNotes: string | null;
    painAddressed: string | null;
    targetKeyword: string | null;
    pattern: string | null;
    tag: string | null;
    source: string;
    provider: string | null;
    offerName: string | null;
    plannedDate: string | null;
    plannedTime: string | null;
    suggestedDraft: string | null;
    imagePrompt: string | null;
    publishStatus: "Draft" | "Sent" | null;
  };
  channels: ComposerChannel[];
  posts: {
    channelId: string;
    text: string;
    pattern: string | null;
    status: string;
    scheduledDate: string | null;
    scheduledTime: string | null;
    /** Missing on a main site that can't set images per channel yet. */
    withImage?: boolean;
  }[];
}

export interface BulkIdeaSchedule {
  id: string;
  scheduledDate: string;
  scheduledTime: string;
  /** The channels this idea goes out on. */
  channels: string[];
}

export interface PlanSlot {
  channelId: string;
  channelName: string;
  platform: string;
}

export interface PlanRequest {
  provider: string;
  /** Focus offers in pick order. Slots are shared out across them in turn. */
  offerIds: number[];
  slots: PlanSlot[];
  withImages: boolean;
  /** Draw the images with the image API, not only write their briefs. */
  generateImages: boolean;
  topicTitle: string;
  topicDescription: string;
  /** Planner channel id → idea skill id. Channels left out use the default skill. */
  channelSkills: Record<string, string>;
}

/** A named set of writing instructions sent to the AI agent with a plan. */
export interface Skill {
  id: string;
  name: string;
  content: string;
  isDefault: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface ChannelSkill {
  channelId: string;
  skillId: string;
}

export type ImageProvider = "gemini" | "openai";

/** The lead a site is built for, as the Queue shows it. */
export interface SiteLead {
  /** "lead:12" or "prospect:7": one site per Queue item. */
  key: string;
  name: string;
  website: string;
  category: string | null;
  location: string | null;
  phone: string | null;
  email: string | null;
  description: string | null;
}

/** A prototype website for a lead, built in a chat with the AI agent. */
export interface Site {
  id: string;
  leadKey: string;
  name: string;
  website: string;
  slug: string;
  provider: string | null;
  status: string;
  createdAt: number;
  updatedAt: number;
  /** "owner/name" of the GitHub repository, once made. */
  githubRepo: string | null;
  githubUrl: string | null;
  /** The commit last pushed to GitHub. */
  pushedCommit: string | null;
  pushedAt: number | null;
  /** The Vercel project linked to the repository, once deployed. */
  vercelProjectId: string | null;
  vercelProjectName: string | null;
  /** The live production address. */
  vercelUrl: string | null;
  /** The site skill last used to build it. */
  skillId: string | null;
}

export interface SiteMessage {
  id: number;
  siteId: string;
  role: "user" | "assistant";
  content: string;
  provider: string | null;
  /** The version the agent's changes were saved as, if it changed files. */
  commitHash: string | null;
  createdAt: number;
}

/** One saved version (git commit) of a site. */
export interface SiteVersion {
  hash: string;
  subject: string;
  createdAt: number;
}

export interface SiteDetail {
  site: Site;
  messages: SiteMessage[];
  versions: SiteVersion[];
  /** Set while the preview server runs. */
  previewUrl: string | null;
  folder: string;
  /** Versions made since the last push to GitHub. */
  unpushed: number;
}

/** What Settings shows about the Vercel connection; the token stays in the backend. */
export interface VercelStatus {
  configured: boolean;
  username: string | null;
  teamId: string | null;
  teamName: string | null;
  tokenHint: string | null;
}

export interface VercelAccount {
  username: string;
  teams: { id: string; name: string }[];
}

/** One Vercel production deployment of a site. */
export interface VercelDeployment {
  id: string;
  /** QUEUED, INITIALIZING, BUILDING, READY, ERROR or CANCELED. */
  state: string;
  url: string | null;
  /** The project's live address, once the deployment is ready. */
  productionUrl: string | null;
  createdAt: number | null;
  /** The deployment's page on vercel.com, with its build logs. */
  inspectorUrl: string | null;
}

/** Whether the gh CLI can be used to publish. */
export interface GithubStatus {
  installed: boolean;
  login: string | null;
  problem: string | null;
}

export interface SiteTurn {
  detail: SiteDetail;
  /** Tools the agent was refused; allow them and send again. */
  denied: string[];
}

/** Where the database (skills, prompts, settings, ideas) and images live. */
export interface DataLocation {
  path: string;
  defaultPath: string;
  isDefault: boolean;
  /** False when the folder is gone, say on a drive that is not connected. */
  reachable: boolean;
}

/** copy: refused when the folder already has a database; replace: overwrite it; useExisting: switch to it. */
export type DataMoveMode = "copy" | "replace" | "useExisting";

/** Error text from changeDataLocation when the picked folder already holds a database. */
export const TARGET_HAS_DATABASE = "TARGET_HAS_DATABASE";

/** A copy of the database in <data folder>/backups. */
export interface Backup {
  file: string;
  createdAt: number;
  size: number;
}

export interface ImageApiStatus {
  provider: ImageProvider;
  model: string;
  configured: boolean;
  /** The last characters of the saved key, e.g. "••••x9Qa". */
  keyHint: string | null;
}

export interface OfferIdeaCount {
  offerId: number | null;
  offerName: string | null;
  count: number;
}

export interface Permission {
  provider: string;
  tool: string;
}

export type PlanOutcome =
  | { kind: "created"; ideas: Idea[] }
  | { kind: "permissionNeeded"; provider: string; tools: string[] };

/** One line of the live activity feed emitted while a plan generates. */
export interface PlanProgress {
  kind: "stage" | "text" | "tool" | "denied" | "log";
  message: string;
}

export interface Named {
  id: number;
  name: string;
}

export interface Overview {
  profile: { company_name: string | null; website_url: string | null; logo_url: string | null };
  stats: {
    leads: { total: number; thisWeek: number; lastWeek: number };
    companies: { total: number; thisWeek: number };
    emails: { found: number; missing: number };
    posts: { sent30d: number; sentPrev30d: number; scheduled: number; drafts: number; failed: number };
    ideas: { total: number; unused: number };
  };
  trend: { date: string; leads: number; posts: number }[];
  pipeline: { id: number | null; name: string; color: string; count: number }[];
  icps: { id: number; name: string; count: number }[];
  recentLeads: {
    key: string;
    type: "lead" | "prospect";
    name: string;
    subtitle: string | null;
    avatarUrl: string | null;
    domain: string | null;
    hasEmail: boolean;
    createdAt: string;
  }[];
  upcomingPosts: { id: number; channel: string; platform: string | null; text: string; scheduledAt: string | null }[];
  channels: { id: string; platform: string; name: string; handle: string; avatarUrl: string | null }[];
  brain: { offers: number; icps: number; proof: number };
}

export interface SiteIcp {
  id: number;
  name: string;
  who_they_are: string;
  roles_to_contact: string | null;
  buying_triggers: string | null;
  pain: string | null;
  criteria: string[] | null;
  offers: Named[];
  drafted_by_agent: boolean;
  leads_count: number;
  prospects_count: number;
  searches_count: number;
  updated_at: string;
}

export interface SiteProof {
  id: number;
  title: string;
  client_name: string | null;
  client_type: string | null;
  industry: string | null;
  result: string;
  can_name_client: boolean;
  drafted_by_agent: boolean;
  offer_id: number | null;
  offer: Named | null;
  updated_at: string;
}

export interface PublishChannel {
  id: string;
  platform: string;
  name: string;
  handleOrSub: string;
  avatarUrl: string | null;
  status: string;
  isPaused: boolean;
}

export type PostStatus = "Draft" | "Needs approval" | "Scheduled" | "Publishing" | "Sent" | "Failed";

export interface SitePost {
  id: string;
  ideaId: number | null;
  channelId: string;
  text: string;
  status: PostStatus;
  scheduledDate: string | null;
  scheduledTime: string | null;
  sentAt: string | null;
  errorMessage: string | null;
  siblingPostIds: string[];
  tag: string | null;
  pattern: string | null;
  platformPostId?: string | null;
  postUrl?: string | null;
}

export interface MetricValue {
  value: number | null;
  formatted: string;
  available: boolean;
  unavailableReason?: string | null;
}

export interface PostComment {
  id: string;
  author: string;
  authorAvatar?: string | null;
  text: string;
  createdAt?: string | null;
}

export interface PostAnalytics {
  postId: string;
  platformPostId: string | null;
  postUrl: string | null;
  channelId: string;
  platform: string;
  impressions: MetricValue;
  views: MetricValue;
  likes: MetricValue;
  comments: MetricValue;
  latestComments: PostComment[];
  lastUpdated: number;
  error?: string | null;
}

export interface SitePages {
  overview: { overview: Overview | null };
  icps: { icps: SiteIcp[]; offerOptions: Named[] };
  proof: { proof: SiteProof[]; offerOptions: Named[] };
  publish: { channels: PublishChannel[]; posts: SitePost[] };
  queue: { items: QueueItem[]; icps: Named[]; runs: SearchRun[]; emailTool?: { connected: boolean } };
  pipeline: { stages: PipelineStage[]; cards: PipelineCard[] };
}

/** One row of the Queue: a LinkedIn/Maps lead (a person) or a scanned company (a prospect). */
export interface QueueItem {
  id: number;
  type: "lead" | "prospect";
  company_name: string | null;
  company_domain: string | null;
  first_name: string | null;
  last_name: string | null;
  contact_name: string | null;
  contact_title: string | null;
  headline: string | null;
  about: string | null;
  experience: string[] | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  avatar_url: string | null;
  location: string | null;
  source_label: string;
  linkedin_url: string | null;
  maps_url: string | null;
  category: string | null;
  rating: number | null;
  reviews_count: number | null;
  notes: string | null;
  description: string | null;
  search_label: string | null;
  icp: Named | null;
  enriched_at: string | null;
  company_details: string | null;
  contacts: KeyPerson[] | null;
  researched_at: string | null;
  /** What the signal agent found on the sites picked in Settings > Signals. */
  signals?: LeadSignals | null;
  signals_checked_at?: string | null;
  /** When the item was last sent to the Email Tool, if ever. */
  email_tool_sent_at?: string | null;
  /** Research found in the app that has not been synced to the website yet. */
  unsynced?: boolean;
  /** The extension imports (search runs) this lead came in with. Prospects always have []. */
  import_run_ids: number[];
  created_at: string;
}

/** One click on Import in the Chrome extension: the leads it brought in. */
export interface SearchRun {
  id: number;
  label: string;
  platform: "linkedin" | "google_maps";
  icp: Named | null;
  leads_count: number;
  imported_count: number;
  skipped_count: number;
  created_at: string;
}

export interface EmailToolSummary {
  sent: number;
  skipped: number;
  /** Why sending stopped early, if it did. */
  error: string | null;
}

export interface SyncSummary {
  sent: number;
  updated: number;
  fieldsFilled: number;
  /** Items whose signals were sent. */
  signalsSent: number;
}

export type SignalKind = "post" | "hiring" | "looking_for" | "topic" | "news" | "other";

/** Something a lead posted, is hiring for or is looking for, found on one of the signal sites. */
export interface Signal {
  kind: SignalKind;
  title: string;
  summary: string | null;
  url: string | null;
  /** The signal site it was found on, e.g. LinkedIn. */
  source: string | null;
  date: string | null;
  /** The offers and ICPs it relates to; both empty means it relates to none. */
  offers: Named[];
  icps: Named[];
}

export interface LeadSignals {
  summary: string | null;
  /** Which offer to lead with and the hook for the email. */
  email_angle: string | null;
  items: Signal[];
}

/** A website the signal agent may search. */
export interface SignalSite {
  name: string;
  domain: string;
  /** What to look for there. */
  focus: string;
}

export interface SignalSites {
  sites: SignalSite[];
  isDefault: boolean;
}

export interface SignalOptions {
  provider: string;
  /** The most leads to check in this run; null means all. */
  limit: number | null;
  /** Check leads that were checked before too. */
  includeChecked: boolean;
  /** Check only these items (ignores the limit and history). */
  only: ResearchTarget[];
}

export interface SignalPlan {
  total: number;
  needing: number;
  /** Leads skipped because they were checked before. */
  alreadyChecked: number;
  /** The names of the sites the agent searches. */
  sites: string[];
}

export type SignalOutcome =
  | { kind: "done"; checked: number; withSignals: number; signals: number; related: number; failed: number; cancelled: boolean; denied: string[]; retry: ResearchTarget[] }
  | { kind: "permissionNeeded"; provider: string; tools: string[] };

/** A person worth approaching at a company, found by the research agent. */
export interface KeyPerson {
  name: string;
  role: string | null;
  email: string | null;
  phone: string | null;
  linkedin_url: string | null;
}

export interface ResearchPrompt {
  prompt: string;
  isDefault: boolean;
}

/** One queue item picked by hand for research. */
export interface ResearchTarget {
  type: "lead" | "prospect";
  id: number;
}

export interface ResearchOptions {
  provider: string;
  /** The most leads to research in this run; null means all. */
  limit: number | null;
  /** Research leads that were researched before too. */
  includeResearched: boolean;
  /** Research only these items (ignores the limit and history). */
  only: ResearchTarget[];
}

export interface ResearchPlan {
  total: number;
  needing: number;
  /** Leads with gaps that are skipped because they were researched before. */
  alreadyResearched: number;
  fields: { field: string; count: number }[];
}

export type ResearchOutcome =
  | { kind: "done"; checked: number; updated: number; fieldsFilled: number; failed: number; cancelled: boolean; denied: string[]; retry: ResearchTarget[] }
  | { kind: "permissionNeeded"; provider: string; tools: string[] };

export interface PipelineStage {
  id: number;
  name: string;
  color: string;
  is_default: boolean;
}

export interface PipelineCard {
  key: string;
  id: number;
  type: "lead" | "prospect";
  stage_id: number;
  name: string | null;
  company_name: string | null;
  contact_title?: string | null;
  avatar_url?: string | null;
  company_domain: string | null;
  location: string | null;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  icp: Named | null;
  source_label: string;
}

/** Ideas generated from an offer. Older ideas only recorded the offer's name. */
export function ideaCountFor(offer: Offer, counts: OfferIdeaCount[]): number {
  return counts
    .filter((c) => c.offerId === offer.id || (c.offerId === null && c.offerName === offer.name))
    .reduce((sum, c) => sum + c.count, 0);
}

export const api = {
  offerIdeaCounts: () => invoke<OfferIdeaCount[]>("offer_idea_counts"),
  listPermissions: () => invoke<Permission[]>("list_permissions"),
  grantPermissions: (provider: string, tools: string[]) => invoke<void>("grant_permissions", { provider, tools }),
  revokePermission: (provider: string, tool: string) => invoke<void>("revoke_permission", { provider, tool }),
  updateIdea: (idea: IdeaEdit) => invoke<Idea>("update_idea", { idea }),
  sendIdea: (id: string) => invoke<Idea>("send_idea", { id }),
  publishIdea: (id: string) => invoke<Idea>("publish_idea", { id }),
  publishIdeas: (ideas: BulkIdeaSchedule[]) => invoke<Idea[]>("publish_ideas", { ideas }),
  listChannels: () => invoke<{ channels: ComposerChannel[] }>("list_channels"),
  getRemoteIdea: (remoteId: number) => invoke<RemoteComposer>("get_remote_idea", { remoteId }),
  listPatterns: () => invoke<string[]>("list_patterns"),
  cancelPlan: () => invoke<void>("cancel_plan"),
  getSession: () => invoke<Session | null>("get_session"),
  login: (baseUrl: string, token: string) => invoke<Session>("login", { baseUrl, token }),
  logout: () => invoke<void>("logout"),
  listOffers: (page = 1, filters: OfferFilters = {}) =>
    invoke<OfferPage>("list_offers", {
      page,
      search: filters.search ?? "",
      icpId: filters.icpId ?? null,
      pricing: filters.pricing ?? null,
      source: filters.source ?? null,
      sort: filters.sort ?? null,
    }),
  sitePage: <K extends keyof SitePages>(page: K) => invoke<SitePages[K]>("site_page", { page }),
  detectClis: () => invoke<CliStatus[]>("detect_clis"),
  testCli: (provider: string) => invoke<string>("test_cli", { provider }),
  listSkills: () => invoke<Skill[]>("list_skills"),
  createSkill: (name: string, content: string) => invoke<Skill>("create_skill", { name, content }),
  updateSkill: (id: string, name: string, content: string) => invoke<Skill>("update_skill", { id, name, content }),
  deleteSkill: (id: string) => invoke<void>("delete_skill", { id }),
  setDefaultSkill: (id: string) => invoke<void>("set_default_skill", { id }),
  skillTemplate: () => invoke<string>("skill_template"),
  getResearchPrompt: () => invoke<ResearchPrompt>("get_research_prompt"),
  saveResearchPrompt: (prompt: string) => invoke<ResearchPrompt>("save_research_prompt", { prompt }),
  resetResearchPrompt: () => invoke<ResearchPrompt>("reset_research_prompt"),
  pendingResearchCount: () => invoke<number>("pending_research_count"),
  /** Sends the research found so far to the website. */
  syncLeadResearch: () => invoke<SyncSummary>("sync_lead_research"),
  /** Sends queue items to the Email Tool connected on the website. */
  sendToEmailTool: (items: { type: "lead" | "prospect"; id: number }[]) =>
    invoke<EmailToolSummary>("send_to_email_tool", { items }),
  researchPlan: (includeResearched: boolean, only: ResearchTarget[]) =>
    invoke<ResearchPlan>("research_plan", { includeResearched, only }),
  researchLeads: (options: ResearchOptions) => invoke<ResearchOutcome>("research_leads", { request: options }),
  getSignalSites: () => invoke<SignalSites>("get_signal_sites"),
  saveSignalSites: (sites: SignalSite[]) => invoke<SignalSites>("save_signal_sites", { sites }),
  resetSignalSites: () => invoke<SignalSites>("reset_signal_sites"),
  signalsPlan: (includeChecked: boolean, only: ResearchTarget[]) => invoke<SignalPlan>("signals_plan", { includeChecked, only }),
  findSignals: (options: SignalOptions) => invoke<SignalOutcome>("find_signals", { request: options }),
  listOfferSkills: () => invoke<Skill[]>("list_offer_skills"),
  createOfferSkill: (name: string, content: string) => invoke<Skill>("create_offer_skill", { name, content }),
  updateOfferSkill: (id: string, name: string, content: string) => invoke<Skill>("update_offer_skill", { id, name, content }),
  deleteOfferSkill: (id: string) => invoke<void>("delete_offer_skill", { id }),
  offerSkillTemplate: () => invoke<string>("offer_skill_template"),
  listSiteSkills: () => invoke<Skill[]>("list_site_skills"),
  createSiteSkill: (name: string, content: string) => invoke<Skill>("create_site_skill", { name, content }),
  updateSiteSkill: (id: string, name: string, content: string) => invoke<Skill>("update_site_skill", { id, name, content }),
  deleteSiteSkill: (id: string) => invoke<void>("delete_site_skill", { id }),
  siteSkillTemplate: () => invoke<string>("site_skill_template"),
  listChannelSkills:() => invoke<ChannelSkill[]>("list_channel_skills"),
  setChannelSkill: (channelId: string, skillId: string | null) => invoke<void>("set_channel_skill", { channelId, skillId }),
  getImageApi: () => invoke<ImageApiStatus>("get_image_api"),
  saveImageApi: (provider: ImageProvider, model: string, apiKey: string | null) =>
    invoke<ImageApiStatus>("save_image_api", { provider, model, apiKey }),
  removeImageApi: () => invoke<ImageApiStatus>("remove_image_api"),
  testImageApi: () => invoke<string>("test_image_api"),
  getDataLocation: () => invoke<DataLocation>("get_data_location"),
  pickDataFolder: () => invoke<string | null>("pick_data_folder"),
  exportLeads: (format: "csv" | "xlsx", rows: string[][]) => invoke<string | null>("export_leads", { format, rows }),
  changeDataLocation: (path: string, mode: DataMoveMode) => invoke<DataLocation>("change_data_location", { path, mode }),
  openDataFolder: () => invoke<void>("open_data_folder"),
  listBackups: () => invoke<Backup[]>("list_backups"),
  backupNow: () => invoke<Backup>("backup_now"),
  /** Backs up the current database first. Reload the app afterwards. */
  restoreBackup: (file: string) => invoke<void>("restore_backup", { file }),
  openBackupsFolder: () => invoke<void>("open_backups_folder"),
  /** Opens <data folder>/prompts: readable copies of every skill and prompt. */
  openPromptsFolder: () => invoke<void>("open_prompts_folder"),
  listSites: () => invoke<Site[]>("list_sites"),
  getSite: (id: string) => invoke<SiteDetail>("get_site", { id }),
  createSite: (lead: SiteLead) => invoke<Site>("create_site", { lead }),
  deleteSite: (id: string) => invoke<void>("delete_site", { id }),
  sendSiteMessage: (id: string, provider: string, skillId: string | null, message: string) =>
    invoke<SiteTurn>("send_site_message", { id, provider, skillId, message }),
  startSitePreview: (id: string) => invoke<string>("start_site_preview", { id }),
  stopSitePreview: (id: string) => invoke<void>("stop_site_preview", { id }),
  restoreSiteVersion: (id: string, hash: string) => invoke<SiteDetail>("restore_site_version", { id, hash }),
  openSiteFolder: (id: string) => invoke<void>("open_site_folder", { id }),
  githubStatus: () => invoke<GithubStatus>("github_status"),
  getVercel: () => invoke<VercelStatus>("get_vercel"),
  /** A blank token checks the saved one. */
  checkVercelToken: (token: string | null) => invoke<VercelAccount>("check_vercel_token", { token }),
  /** A blank token keeps the saved one; no team means the personal account. */
  saveVercel: (token: string | null, teamId: string | null) => invoke<VercelStatus>("save_vercel", { token, teamId }),
  removeVercel: () => invoke<VercelStatus>("remove_vercel"),
  deploySite: (id: string) => invoke<VercelDeployment>("deploy_site", { id }),
  siteDeployment: (id: string) => invoke<VercelDeployment | null>("site_deployment", { id }),
  /** Progress arrives as `site-publish` events. `repoName` is only used on the first publish. */
  publishSite: (id: string, repoName: string | null, isPrivate: boolean) =>
    invoke<SiteDetail>("publish_site", { id, repoName, private: isPrivate }),
  ideaImage: (id: string) => invoke<string | null>("idea_image", { id }),
  setIdeaImage: (id: string, dataUrl: string) => invoke<Idea>("set_idea_image", { id, dataUrl }),
  removeIdeaImage: (id: string) => invoke<Idea>("remove_idea_image", { id }),
  generateIdeaImage: (id: string, prompt: string | null) => invoke<Idea>("generate_idea_image", { id, prompt }),
  channelImage: (id: string, channelId: string) => invoke<string | null>("channel_image", { id, channelId }).then((source) => (source && !source.startsWith("data:") ? convertFileSrc(source) : source)),
  /** Opens a file dialog for an MP4; null when cancelled. */
  pickChannelVideo: (id: string, channelId: string) => invoke<Idea | null>("pick_channel_video", { id, channelId }),
  setChannelImage: (id: string, channelId: string, dataUrl: string) => invoke<Idea>("set_channel_image", { id, channelId, dataUrl }),
  removeChannelImage: (id: string, channelId: string) => invoke<Idea>("remove_channel_image", { id, channelId }),
  /** Saves an image drawn from a template, as the cover or as one channel's own image. */
  setDesignedImage: (id: string, channelId: string | null, dataUrl: string, design: CoverDesign) =>
    invoke<Idea>("set_designed_image", { id, channelId, dataUrl, design }),
  /** The templates the user saved, oldest first. */
  listCoverTemplates: () => invoke<SavedCoverTemplate[]>("list_cover_templates"),
  /** A null id, or one that doesn't exist yet, creates a template. */
  saveCoverTemplate: (id: string | null, name: string, design: CoverDesign) => invoke<SavedCoverTemplate[]>("save_cover_template", { id, name, design }),
  deleteCoverTemplate: (id: string) => invoke<SavedCoverTemplate[]>("delete_cover_template", { id }),
  /** The templates the user added as HTML files, newest first. */
  listCustomTemplates: () => invoke<CustomTemplate[]>("list_custom_templates"),
  /** Asks for a folder: the paths of the HTML files in it, or null when cancelled. */
  pickTemplateFolder: () => invoke<string[] | null>("pick_template_folder"),
  readTemplateFile: (path: string) => invoke<string>("read_template_file", { path }),
  /** Returns the new template's id. */
  addCustomTemplate: (template: Pick<CustomTemplate, "name" | "category" | "html"> & { industries: string[]; styles: string[] }) =>
    invoke<string>("add_custom_template", { ...template }),
  /** Also deletes the saved designs made from it. */
  deleteCustomTemplate: (id: string) => invoke<void>("delete_custom_template", { id }),
  templateAsset: (file: string) => invoke<string | null>("template_asset", { file }),
  addTemplateAsset: (dataUrl: string) => invoke<string>("add_template_asset", { dataUrl }),
  /** Asks where to save a picture or video; null when cancelled. */
  saveMedia: (name: string, dataUrl: string) => invoke<string | null>("save_media", { name, dataUrl }),
  /** For at most five posts at once. Posts the agent skipped are missing from the answer. */
  writeCoverTexts: (provider: string, fields: CoverField[], posts: CoverPost[]) =>
    invoke<{ id: string; texts: Record<string, string> }[]>("write_cover_texts", { provider, fields, posts }),
  listIdeas: (tab: IdeaTab, page = 1) => invoke<IdeaPage>("list_ideas", { tab, page }),
  addIdea: (title: string) => invoke<Idea>("add_idea", { title }),
  deleteIdea: (id: string) => invoke<void>("delete_idea", { id }),
  generatePlan: (request: PlanRequest) => invoke<PlanOutcome>("generate_plan", { request }),
  /** Progress arrives as `plan-progress` events; `cancelPlan` stops it. */
  generateOffers: (request: OfferRequest) => invoke<OfferOutcome>("generate_offers", { request }),
  listOfferDrafts: () => invoke<OfferDraft[]>("list_offer_drafts"),
  updateOfferDraft: (draft: OfferDraftEdit) => invoke<OfferDraft>("update_offer_draft", { draft }),
  deleteOfferDraft: (id: string) => invoke<void>("delete_offer_draft", { id }),
  /** Puts every draft not synced yet on the main site; resolves to how many went. */
  syncOfferDrafts: () => invoke<number>("sync_offer_drafts"),
  fetchPostAnalytics: (postId: string, channelId: string, platformPostId?: string | null, postUrl?: string | null) =>
    invoke<PostAnalytics>("fetch_post_analytics", {
      postId,
      channelId,
      platformPostId: platformPostId ?? null,
      postUrl: postUrl ?? null,
    }),
  getPostAnalytics: (postId: string) => invoke<PostAnalytics | null>("get_post_analytics", { postId }),
  setPostPlatformId: (postId: string, platformPostId: string, postUrl?: string | null) =>
    invoke<void>("set_post_platform_id", { postId, platformPostId, postUrl: postUrl ?? null }),
  getChannelTokens: () => invoke<Record<string, string>>("get_channel_tokens"),
  saveChannelToken: (channelId: string, token: string) => invoke<void>("save_channel_token", { channelId, token }),
};

/** Tauri commands reject with a plain string; anything else is unexpected. */
export function errorMessage(error: unknown): string {
  return typeof error === "string" ? error : error instanceof Error ? error.message : String(error);
}
