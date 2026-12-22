<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { openUrl } from "@tauri-apps/plugin-opener";
import { api, errorMessage, type Named, type QueueItem, type SearchRun, type Signal, type SignalKind } from "../api";
import { externalUrl, primaryLabel, ratingLabel, secondaryLabel, timeAgo } from "../leads";
import CompanyAvatar from "../components/CompanyAvatar.vue";
import Icon from "../components/Icon.vue";
import InfoRow from "../components/InfoRow.vue";
import RefreshControls from "../components/RefreshControls.vue";
import SearchRunPicker from "../components/SearchRunPicker.vue";
import ResearchLeadsView from "./ResearchLeadsView.vue";
import { createAutoRefresh } from "../autoRefresh";
import { openSiteId } from "../sitesNav";

const emit = defineEmits<{ openSettings: []; openSite: [] }>();

/** The research (or signals) page replaces the queue while it is open. */
const researching = ref(false);
const runMode = ref<"research" | "signals">("research");

/* Research found in the app waits here until it is synced to the website. */
const pendingCount = ref(0);
const syncing = ref(false);
const syncError = ref("");
const syncNotice = ref("");

async function sync() {
  syncError.value = syncNotice.value = "";
  syncing.value = true;
  try {
    const summary = await api.syncLeadResearch();
    const parts: string[] = [];
    if (summary.sent)
      parts.push(
        `research for ${summary.sent} ${summary.sent === 1 ? "lead" : "leads"} (${summary.updated} updated, ${summary.fieldsFilled} ${summary.fieldsFilled === 1 ? "field" : "fields"} filled)`,
      );
    if (summary.signalsSent) parts.push(`signals for ${summary.signalsSent} ${summary.signalsSent === 1 ? "lead" : "leads"}`);
    syncNotice.value = `Sent ${parts.join(" and ")} to the website.`;
  } catch (caught) {
    syncError.value = errorMessage(caught);
  } finally {
    syncing.value = false;
    await load();
  }
}
type Target = { type: "lead" | "prospect"; id: number; name: string };
/** The leads picked for research; empty means the whole queue. */
const researchTargets = ref<Target[]>([]);

function openResearch(picked?: QueueItem | QueueItem[], mode: "research" | "signals" = "research") {
  const list = picked === undefined ? [] : Array.isArray(picked) ? picked : [picked];
  researchTargets.value = list.map((item) => ({ type: item.type, id: item.id, name: primaryLabel(item) }));
  runMode.value = mode;
  researching.value = true;
}

function openSignals(picked?: QueueItem | QueueItem[]) {
  openResearch(picked, "signals");
}

/* Signals: posts, hiring and needs found on the sites in Settings > Signals */
const SIGNAL_KINDS: Record<SignalKind, string> = {
  post: "Post",
  hiring: "Hiring",
  looking_for: "Looking for",
  topic: "Topic",
  news: "News",
  other: "Other",
};

function isRelated(signal: Signal) {
  return (signal.offers?.length ?? 0) > 0 || (signal.icps?.length ?? 0) > 0;
}

function signalItems(item: QueueItem) {
  return item.signals?.items ?? [];
}

function relatedCount(item: QueueItem) {
  return signalItems(item).filter(isRelated).length;
}

/** Related signals first, otherwise in the agent's order. */
function sortedSignals(item: QueueItem) {
  const items = signalItems(item);
  return [...items.filter(isRelated), ...items.filter((signal) => !isRelated(signal))];
}

function signalsTitle(item: QueueItem) {
  if (!item.signals_checked_at) return "Find signals for this lead";
  const count = signalItems(item).length;
  return `Checked for signals ${timeAgo(item.signals_checked_at)}: ${count} found, ${relatedCount(item)} related. Check again`;
}

type Presence = "all" | "has" | "missing";
type Enrichment = "all" | "enriched" | "not_enriched";
type SignalFilter = "all" | "related" | "any" | "none" | "unchecked";
type SortKey = "newest" | "oldest" | "name";

const items = ref<QueueItem[] | null>(null);
const icps = ref<Named[]>([]);
const error = ref("");
const busy = ref(false);
const selectedKey = ref<string | null>(null);

const search = ref("");
const icpFilter = ref("all");
const enrichment = ref<Enrichment>("all");
const emailFilter = ref<Presence>("all");
const phoneFilter = ref<Presence>("all");
const websiteFilter = ref<Presence>("all");
const source = ref("all");
const signalFilter = ref<SignalFilter>("all");
const sort = ref<SortKey>("newest");

function passesSignals(item: QueueItem) {
  switch (signalFilter.value) {
    case "related":
      return relatedCount(item) > 0;
    case "any":
      return signalItems(item).length > 0;
    case "none":
      return !!item.signals_checked_at && signalItems(item).length === 0;
    case "unchecked":
      return !item.signals_checked_at;
    default:
      return true;
  }
}

/* The extension import (search run) the list is narrowed to; null shows every lead. */
const RUN_FILTER_KEY = "queue.runFilter";

function savedRunFilter() {
  try {
    const raw = localStorage.getItem(RUN_FILTER_KEY);
    const value = raw === null ? NaN : Number(raw);
    return Number.isInteger(value) ? value : null;
  } catch {
    return null;
  }
}

const runs = ref<SearchRun[]>([]);
const runFilter = ref<number | null>(savedRunFilter());
const activeRun = computed(() => runs.value.find((run) => run.id === runFilter.value) ?? null);

watch(runFilter, (value) => {
  try {
    if (value === null) localStorage.removeItem(RUN_FILTER_KEY);
    else localStorage.setItem(RUN_FILTER_KEY, String(value));
  } catch {
    /* Storage blocked: the choice just won't survive a reload. */
  }
});

function inRun(item: QueueItem) {
  return runFilter.value === null || (item.import_run_ids ?? []).includes(runFilter.value);
}

function keyOf(item: Pick<QueueItem, "id" | "type">) {
  return `${item.type}-${item.id}`;
}

/* Lead sites: a prototype of a better website for the lead, built on the Sites page */
const siteByLead = ref<Record<string, string>>({});
const startingSite = ref<string | null>(null);
const siteError = ref("");

function siteKey(item: Pick<QueueItem, "id" | "type">) {
  return `${item.type}:${item.id}`;
}

async function loadSites() {
  try {
    siteByLead.value = Object.fromEntries((await api.listSites()).map((site) => [site.leadKey, site.id]));
  } catch {
    // The button still works; it finds an existing site when pressed.
  }
}

async function buildSite(item: QueueItem) {
  const website = item.website || item.company_domain;
  if (!website) return;
  siteError.value = "";
  startingSite.value = keyOf(item);
  try {
    const site = await api.createSite({
      key: siteKey(item),
      name: item.company_name || primaryLabel(item),
      website,
      category: item.category,
      location: item.location,
      phone: item.phone,
      email: item.email,
      description: item.description || item.company_details,
    });
    openSiteId.value = site.id;
    emit("openSite");
  } catch (caught) {
    siteError.value = errorMessage(caught);
  } finally {
    startingSite.value = null;
  }
}

async function load() {
  if (busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    const result = await api.sitePage("queue");
    items.value = result.items;
    icps.value = result.icps;
    runs.value = result.runs ?? [];
    emailToolConnected.value = result.emailTool?.connected ?? false;
    if (runFilter.value !== null && !runs.value.some((run) => run.id === runFilter.value)) runFilter.value = null;
    pendingCount.value = await api.pendingResearchCount().catch(() => pendingCount.value);
  } catch (caught) {
    error.value = errorMessage(caught);
  } finally {
    busy.value = false;
    autoRefresh.restart();
  }
}

const autoRefresh = createAutoRefresh("queue.autoRefresh", () => load(), () => busy.value);
const { enabled: autoRefreshOn, countdown } = autoRefresh;

watch(researching, (open) => (open ? autoRefresh.stop() : autoRefresh.start()));

function closeResearch() {
  researching.value = false;
  researchTargets.value = [];
  load();
}

/** Blank strings count as missing. */
function passes(filter: Presence, value: string | null | undefined) {
  if (filter === "all") return true;
  const present = !!value && value.trim() !== "";
  return filter === "has" ? present : !present;
}

const icpOptions = computed(() => [...new Set((items.value ?? []).filter((item) => item.icp).map((item) => item.icp!.name))].sort());

const visible = computed(() => {
  const needle = search.value.trim().toLowerCase();
  const rows = (items.value ?? []).filter((item) => {
    if (!inRun(item)) return false;
    if (source.value !== "all" && item.source_label !== source.value) return false;
    if (icpFilter.value === "none" ? item.icp !== null : icpFilter.value !== "all" && item.icp?.name !== icpFilter.value) return false;
    if (!passes(emailFilter.value, item.email) || !passes(phoneFilter.value, item.phone)) return false;
    // Scanned companies carry a domain instead of a website.
    if (!passes(websiteFilter.value, item.website || item.company_domain)) return false;
    if (enrichment.value === "enriched" && !item.enriched_at) return false;
    if (enrichment.value === "not_enriched" && (item.type !== "lead" || item.enriched_at)) return false;
    if (!passesSignals(item)) return false;
    if (!needle) return true;
    return [item.contact_name, item.company_name, item.contact_title, item.email, item.location, item.headline].some((field) =>
      field?.toLowerCase().includes(needle),
    );
  });
  if (sort.value === "name") return [...rows].sort((a, b) => primaryLabel(a).localeCompare(primaryLabel(b)));
  if (sort.value === "oldest") return [...rows].reverse();
  return rows;
});

/** The leads of the picked run (or all leads); counts and stats use this as their base. */
const scoped = computed(() => (items.value ?? []).filter(inRun));

/** Resets the list filters but keeps the picked search run. */
function clearFilters() {
  search.value = "";
  icpFilter.value = "all";
  enrichment.value = "all";
  emailFilter.value = phoneFilter.value = websiteFilter.value = "all";
  source.value = "all";
  signalFilter.value = "all";
}

/** Leads ticked in the list, by keyOf(). Always replaced, never mutated, so Vue re-renders. */
const checked = ref<Set<string>>(new Set());

function toggleChecked(item: QueueItem) {
  const key = keyOf(item);
  const next = new Set(checked.value);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  checked.value = next;
}

const checkedItems = computed(() => visible.value.filter((item) => checked.value.has(keyOf(item))));
const allChecked = computed(() => visible.value.length > 0 && checkedItems.value.length === visible.value.length);
const someChecked = computed(() => checkedItems.value.length > 0 && !allChecked.value);

function toggleAll() {
  checked.value = allChecked.value ? new Set() : new Set(visible.value.map(keyOf));
}

function clearChecked() {
  checked.value = new Set();
}

/* Export the ticked leads to CSV or Excel. */
const EXPORT_HEADER = [
  "Type",
  "Name",
  "First name",
  "Last name",
  "Title",
  "Headline",
  "Company",
  "Company domain",
  "Email",
  "Phone",
  "Website",
  "Location",
  "Category",
  "Rating",
  "Reviews",
  "LinkedIn URL",
  "Google Maps URL",
  "Source",
  "Search",
  "ICP",
  "Enriched at",
  "Researched at",
  "Created at",
  "Notes",
];

const exportOpen = ref(false);
const exporting = ref(false);
const exportRoot = ref<HTMLElement | null>(null);

function exportCell(value: string | number | null | undefined) {
  return value == null ? "" : String(value);
}

function exportRows() {
  return [
    EXPORT_HEADER,
    ...checkedItems.value.map((item) => [
      exportCell(item.type),
      exportCell(primaryLabel(item)),
      exportCell(item.first_name),
      exportCell(item.last_name),
      exportCell(item.contact_title),
      exportCell(item.headline),
      exportCell(item.company_name),
      exportCell(item.company_domain),
      exportCell(item.email),
      exportCell(item.phone),
      exportCell(item.website),
      exportCell(item.location),
      exportCell(item.category),
      exportCell(item.rating),
      exportCell(item.reviews_count),
      exportCell(item.linkedin_url),
      exportCell(item.maps_url),
      exportCell(item.source_label),
      exportCell(item.search_label),
      exportCell(item.icp?.name),
      exportCell(item.enriched_at),
      exportCell(item.researched_at),
      exportCell(item.created_at),
      exportCell(item.notes),
    ]),
  ];
}

function toggleExport() {
  if (exporting.value) return;
  exportOpen.value = !exportOpen.value;
}

function closeExport() {
  exportOpen.value = false;
}

function exportOutside(event: MouseEvent) {
  if (exportRoot.value && !exportRoot.value.contains(event.target as Node)) closeExport();
}

function exportKeyDown(event: KeyboardEvent) {
  if (exportOpen.value && event.key === "Escape") closeExport();
}

async function exportSelected(format: "csv" | "xlsx") {
  closeExport();
  if (exporting.value) return;
  syncError.value = syncNotice.value = "";
  exporting.value = true;
  try {
    const path = await api.exportLeads(format, exportRows());
    if (path) syncNotice.value = `Exported ${checkedItems.value.length} ${checkedItems.value.length === 1 ? "lead" : "leads"} to ${path}`;
  } catch (caught) {
    syncError.value = errorMessage(caught);
  } finally {
    exporting.value = false;
  }
}

/* Send leads to the Email Tool connected on the website (Settings > Connections & Destinations there). */
const emailToolConnected = ref(false);
const sendingToEmailTool = ref(false);

const emailToolTitle = computed(() =>
  emailToolConnected.value
    ? "Send to the Email Tool connected on the website"
    : "Connect the Email Tool on the website first: Settings > Connections & Destinations",
);

function emailToolSentLabel(item: QueueItem) {
  if (!item.email_tool_sent_at) return "";
  return `Sent to Email Tool ${timeAgo(item.email_tool_sent_at)} · ${new Date(item.email_tool_sent_at).toLocaleString()}`;
}

async function sendToEmailTool(picked: QueueItem[]) {
  if (!picked.length || sendingToEmailTool.value || !emailToolConnected.value) return;
  const alreadySent = picked.filter((item) => item.email_tool_sent_at).length;
  if (
    alreadySent > 0 &&
    !window.confirm(
      `${alreadySent === picked.length ? (picked.length === 1 ? "This lead was" : "These leads were") : `${alreadySent} of these leads were`} already sent to the Email Tool. Send again? The Email Tool updates the existing lead and resets its status.`,
    )
  )
    return;

  syncError.value = syncNotice.value = "";
  sendingToEmailTool.value = true;
  syncNotice.value = `Sending ${picked.length === 1 ? "1 lead" : `${picked.length} leads`} to the Email Tool… it verifies emails as it imports, so this can take a minute.`;
  try {
    const summary = await api.sendToEmailTool(picked.map((item) => ({ type: item.type, id: item.id })));
    const parts = [`Sent ${summary.sent} ${summary.sent === 1 ? "lead" : "leads"} to the Email Tool.`];
    if (summary.skipped) parts.push(`Skipped ${summary.skipped} with no company name or website.`);
    syncNotice.value = parts.join(" ");
    if (summary.error) syncError.value = `${parts.join(" ")}\nStopped: ${summary.error}`;
    if (summary.sent) clearChecked();
  } catch (caught) {
    syncNotice.value = "";
    syncError.value = errorMessage(caught);
  } finally {
    sendingToEmailTool.value = false;
    await load();
  }
}

/* Keep a valid row selected as the list changes, and drop ticks on rows that are no longer shown. */
watch(
  visible,
  (rows) => {
    if (!rows.some((item) => keyOf(item) === selectedKey.value)) selectedKey.value = rows[0] ? keyOf(rows[0]) : null;
    const keys = new Set(rows.map(keyOf));
    if ([...checked.value].some((key) => !keys.has(key))) checked.value = new Set([...checked.value].filter((key) => keys.has(key)));
  },
  { immediate: true },
);

const selected = computed(() => visible.value.find((item) => keyOf(item) === selectedKey.value) ?? null);
const selectedIndex = computed(() => visible.value.findIndex((item) => keyOf(item) === selectedKey.value));

const stats = computed(() => {
  const all = scoped.value;
  const leads = all.filter((item) => item.type === "lead");
  return [
    { label: "Total", value: all.length },
    { label: "With email", value: leads.filter((item) => item.email).length },
    { label: "With phone", value: leads.filter((item) => item.phone).length },
    { label: "Enriched", value: leads.filter((item) => item.enriched_at).length },
  ];
});

function onKeyDown(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null;
  if (target && ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName)) return;
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  const step = event.key === "ArrowDown" ? 1 : -1;
  const next = visible.value[Math.min(Math.max(selectedIndex.value + step, 0), visible.value.length - 1)];
  if (next) {
    event.preventDefault();
    selectedKey.value = keyOf(next);
  }
}

onMounted(() => {
  load();
  loadSites();
  autoRefresh.start();
  window.addEventListener("keydown", onKeyDown);
  document.addEventListener("mousedown", exportOutside);
  document.addEventListener("keydown", exportKeyDown);
});
onUnmounted(() => {
  autoRefresh.stop();
  window.removeEventListener("keydown", onKeyDown);
  document.removeEventListener("mousedown", exportOutside);
  document.removeEventListener("keydown", exportKeyDown);
});
</script>

<template>
  <ResearchLeadsView
    v-if="researching"
    :targets="researchTargets"
    :mode="runMode"
    @close="closeResearch"
    @changed="load()"
    @open-settings="researching = false; emit('openSettings')"
  />

  <div v-else class="lq-page">
    <div class="pub-header">
      <div class="pub-header-left"><h1 class="pub-title">Lead Approval Queue</h1></div>
      <div class="lq-head-actions">
        <button
          type="button"
          class="lq-research"
          :disabled="!items?.length"
          :title="checkedItems.length ? `Research only the ${checkedItems.length} selected leads` : 'Fill the empty fields of every lead with the AI agent'"
          @click="checkedItems.length ? openResearch(checkedItems) : openResearch()"
        >
          <Icon name="sparkles" :size="14" />
          {{ checkedItems.length ? `Research ${checkedItems.length} selected` : "Research leads" }}
        </button>
        <button
          type="button"
          class="lq-research"
          :disabled="!items?.length"
          :title="
            checkedItems.length
              ? `Find signals for only the ${checkedItems.length} selected leads`
              : 'Look for posts, hiring and needs on the websites in Settings > Signals, tagged with your offers and ICPs'
          "
          @click="checkedItems.length ? openSignals(checkedItems) : openSignals()"
        >
          <Icon name="radio" :size="14" />
          {{ checkedItems.length ? `Signals ${checkedItems.length}` : "Find signals" }}
        </button>
        <button
          v-if="checkedItems.length"
          type="button"
          class="lq-research"
          :disabled="sendingToEmailTool || !emailToolConnected"
          :title="emailToolTitle"
          @click="sendToEmailTool(checkedItems)"
        >
          <span v-if="sendingToEmailTool" class="spinner" style="width: 12px; height: 12px; border-width: 1.5px"></span>
          <Icon v-else name="send" :size="14" />
          {{ sendingToEmailTool ? "Sending…" : `Email Tool ${checkedItems.length}` }}
        </button>
        <div v-if="checkedItems.length" ref="exportRoot" class="lq-export">
          <button
            type="button"
            class="lq-research"
            :disabled="exporting"
            :aria-expanded="exportOpen"
            aria-haspopup="menu"
            @click="toggleExport"
          >
            <Icon name="download" :size="14" />
            {{ exporting ? "Exporting…" : `Export ${checkedItems.length}` }}
            <Icon v-if="!exporting" name="chevronDown" :size="12" />
          </button>
          <div v-if="exportOpen" class="lq-export-menu" role="menu">
            <button type="button" role="menuitem" @click="exportSelected('csv')">CSV (.csv)</button>
            <button type="button" role="menuitem" @click="exportSelected('xlsx')">Excel (.xlsx)</button>
          </div>
        </div>
        <RefreshControls v-model="autoRefreshOn" :countdown="countdown" :refreshing="busy" size="sm" @refresh="load()" />
        <button
          type="button"
          class="lq-sync"
          :class="{ pending: pendingCount > 0 }"
          :disabled="syncing || !pendingCount"
          :title="pendingCount ? 'Send the research found in this app to the website' : 'Nothing to sync. Research changes show up here until they are sent.'"
          @click="sync"
        >
          <span v-if="syncing" class="spinner" style="width: 12px; height: 12px; border-width: 1.5px"></span>
          <Icon v-else name="upload" :size="14" />
          {{ syncing ? "Syncing…" : "Sync to website" }}
          <span v-if="pendingCount && !syncing" class="lq-sync-count">{{ pendingCount }}</span>
        </button>
      </div>
    </div>

    <div v-if="syncError || syncNotice" class="lq-sync-msg" :class="syncError ? 'bad' : 'ok'" :role="syncError ? 'alert' : 'status'">
      <span style="white-space: pre-wrap">{{ syncError || syncNotice }}</span>
      <button type="button" class="lq-linkbtn" @click="syncError = syncNotice = ''">Dismiss</button>
    </div>

    <div v-if="items && !error" class="lq-runbar">
      <SearchRunPicker v-model="runFilter" :runs="runs" :total-leads="items.length" />
      <span v-if="activeRun" class="lq-runbar-date">{{ new Date(activeRun.created_at).toLocaleDateString() }}</span>
    </div>

    <div v-if="error" class="lq-state">
      <div class="alert alert-error" role="alert">
        {{ error }}
        <div style="margin-top: 8px"><button class="btn btn-sm" :disabled="busy" @click="load()">Try again</button></div>
      </div>
    </div>

    <div v-else-if="!items" class="lq-state" aria-busy="true">
      <div class="skeleton" style="height: 320px"></div>
    </div>

    <div v-else class="lq-body">
      <!-- Left: list -->
      <div class="lq-list">
        <div class="lq-filters">
          <div class="lq-stats">
            <div v-for="stat in stats" :key="stat.label" class="lq-stat">
              <div class="lq-stat-value">{{ stat.value }}</div>
              <div class="lq-stat-label">{{ stat.label }}</div>
            </div>
          </div>

          <div class="lq-search">
            <Icon name="search" :size="14" />
            <input v-model="search" type="search" placeholder="Search name, company, title, email…" aria-label="Search leads" />
          </div>

          <div class="lq-selects">
            <select v-model="icpFilter" aria-label="Filter by ICP">
              <option value="all">All ICPs</option>
              <option value="none">No ICP</option>
              <option v-for="name in icpOptions" :key="name" :value="name">{{ name }}</option>
            </select>
            <select v-model="enrichment" aria-label="Filter by contact info">
              <option value="all">Any enrichment</option>
              <option value="enriched">Enriched</option>
              <option value="not_enriched">Not enriched yet</option>
            </select>
          </div>
          <div class="lq-selects">
            <select v-model="emailFilter" aria-label="Filter by email">
              <option value="all">Email: any</option>
              <option value="has">Has email</option>
              <option value="missing">No email</option>
            </select>
            <select v-model="phoneFilter" aria-label="Filter by phone">
              <option value="all">Phone: any</option>
              <option value="has">Has phone</option>
              <option value="missing">No phone</option>
            </select>
            <select v-model="websiteFilter" aria-label="Filter by website">
              <option value="all">Website: any</option>
              <option value="has">Has website</option>
              <option value="missing">No website</option>
            </select>
          </div>
          <div class="lq-selects">
            <select v-model="source" aria-label="Filter by source">
              <option value="all">All sources</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Onboarding Scan">Onboarding scan</option>
            </select>
            <select v-model="signalFilter" aria-label="Filter by signals">
              <option value="all">Signals: any</option>
              <option value="related">Related signals</option>
              <option value="any">Has signals</option>
              <option value="none">No signals found</option>
              <option value="unchecked">Not checked yet</option>
            </select>
            <select v-model="sort" aria-label="Sort leads">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>
        </div>

        <div class="lq-bar">
          <label class="lq-check-all">
            <input
              type="checkbox"
              :checked="allChecked"
              :indeterminate="someChecked"
              :disabled="!visible.length"
              aria-label="Select all leads in the list"
              @change="toggleAll"
            />
            <span>{{ checkedItems.length ? `${checkedItems.length}/${visible.length} selected` : "Select all" }}</span>
          </label>
          <button v-if="checkedItems.length" type="button" class="lq-linkbtn" @click="clearChecked">Clear</button>
          <span class="lq-bar-count">{{ visible.length === scoped.length ? `${scoped.length} leads` : `${visible.length} of ${scoped.length}` }}</span>
        </div>

        <div class="lq-rows">
          <div v-if="!visible.length" class="lq-none">
            <template v-if="!items.length">
              <p>No leads yet. Open a saved search from an ICP and import the results with the Chrome extension.</p>
            </template>
            <template v-else>
              <p>No leads match these filters.</p>
              <button type="button" class="lq-linkbtn" @click="clearFilters">Clear filters</button>
              <button v-if="runFilter !== null" type="button" class="lq-linkbtn" @click="runFilter = null">Show all leads</button>
            </template>
          </div>
          <div
            v-for="item in visible"
            :key="keyOf(item)"
            class="lq-row"
            :class="{ active: keyOf(item) === selectedKey, checked: checked.has(keyOf(item)) }"
            @click="selectedKey = keyOf(item)"
          >
            <input
              type="checkbox"
              class="lq-row-check"
              :checked="checked.has(keyOf(item))"
              :aria-label="`Select ${primaryLabel(item)}`"
              @click.stop
              @change="toggleChecked(item)"
            />
            <CompanyAvatar :label="primaryLabel(item)" :image-url="item.avatar_url" :domain="item.company_domain" round style="margin-top: 2px" />
            <div class="lq-row-main">
              <div class="lq-row-top">
                <span class="lq-row-name">{{ primaryLabel(item) }}</span>
                <span class="lq-row-age">{{ timeAgo(item.created_at) }}</span>
              </div>
              <div class="lq-row-sub">{{ secondaryLabel(item) || item.location || item.source_label }}</div>
              <div class="lq-row-tags">
                <span v-if="item.icp" class="lq-tag lq-tag-blue">{{ item.icp.name }}</span>
                <span v-if="item.type === 'prospect'" class="lq-tag lq-tag-gray">Company</span>
                <span
                  v-if="relatedCount(item)"
                  class="lq-tag lq-tag-green"
                  :title="`${relatedCount(item)} of ${signalItems(item).length} signals relate to your offers or ICPs`"
                >
                  {{ relatedCount(item) }} {{ relatedCount(item) === 1 ? "signal" : "signals" }}
                </span>
                <span class="lq-row-icons">
                  <button
                    type="button"
                    class="lq-row-research"
                    :title="item.researched_at ? `Researched ${timeAgo(item.researched_at)}. Research again` : 'Research this lead'"
                    :aria-label="`Research ${primaryLabel(item)}`"
                    @click.stop="openResearch(item)"
                  >
                    <Icon name="sparkles" :size="12" :style="item.researched_at ? 'color:#059669' : ''" />
                  </button>
                  <button
                    type="button"
                    class="lq-row-research"
                    :title="signalsTitle(item)"
                    :aria-label="`Find signals for ${primaryLabel(item)}`"
                    @click.stop="openSignals(item)"
                  >
                    <Icon name="radio" :size="12" :style="item.signals_checked_at ? 'color:#059669' : ''" />
                  </button>
                  <span v-if="item.email" title="Has email"><Icon name="mail" :size="12" style="color: #059669" /></span>
                  <span v-if="item.phone" title="Has phone"><Icon name="phone" :size="12" style="color: #059669" /></span>
                  <span v-if="item.enriched_at" title="Enriched from LinkedIn profile"><Icon name="sparkles" :size="12" style="color: #f59e0b" /></span>
                  <span v-if="item.email_tool_sent_at" :title="emailToolSentLabel(item)" aria-label="Sent to Email Tool">
                    <Icon name="send" :size="12" style="color: #7c3aed" />
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: detail -->
      <div class="lq-detail">
        <div v-if="!selected" class="lq-detail-empty">Select a lead to see its details.</div>
        <div v-else class="lq-detail-inner">
          <div class="ld-head">
            <div class="ld-head-top">
              <CompanyAvatar :label="primaryLabel(selected)" :image-url="selected.avatar_url" :domain="selected.company_domain" round size="lg" />
              <div class="ld-head-main">
                <h2 class="ld-title" :title="primaryLabel(selected)">{{ primaryLabel(selected) }}</h2>
                <p class="ld-sub">{{ secondaryLabel(selected) || selected.source_label }}</p>
                <p v-if="selected.headline" class="ld-headline">{{ selected.headline }}</p>
                <div class="ld-badges">
                  <span class="ld-badge ld-badge-gray">{{ selected.source_label }}</span>
                  <span v-if="selected.icp" class="ld-badge ld-badge-blue">{{ selected.icp.name }}</span>
                  <span v-if="selected.search_label" class="ld-badge ld-badge-outline">Search: {{ selected.search_label }}</span>
                  <span v-if="(selected.import_run_ids?.length ?? 0) > 1" class="ld-badge ld-badge-gray">In {{ selected.import_run_ids.length }} runs</span>
                  <span v-if="selected.unsynced" class="ld-badge ld-badge-amber" title="Found in this app. Press Sync to website to send it.">Not synced yet</span>
                  <span v-if="selected.researched_at" class="ld-badge ld-badge-green">
                    <Icon name="check" :size="12" /> Researched {{ timeAgo(selected.researched_at) }}
                  </span>
                  <span v-if="selected.signals_checked_at" class="ld-badge ld-badge-green">
                    <Icon name="radio" :size="12" /> Signals checked {{ timeAgo(selected.signals_checked_at) }}
                  </span>
                  <span v-if="selected.enriched_at" class="ld-badge ld-badge-amber">
                    <Icon name="sparkles" :size="12" /> Enriched {{ timeAgo(selected.enriched_at) }}
                  </span>
                  <span v-if="selected.email_tool_sent_at" class="ld-badge ld-badge-violet" :title="emailToolSentLabel(selected)">
                    <Icon name="send" :size="12" /> Sent to Email Tool {{ timeAgo(selected.email_tool_sent_at) }}
                  </span>
                </div>
              </div>
            </div>

            <div class="ld-toolbar">
              <div class="ld-toolbar-group">
                <div class="ld-seg" role="group" aria-label="AI agent">
                  <button type="button" class="ld-btn" :title="selected.researched_at ? `Researched ${timeAgo(selected.researched_at)}. Research again` : 'Fill the empty fields with the AI agent'" @click="openResearch(selected)">
                    <Icon name="sparkles" :size="13" /> {{ selected.researched_at ? "Research again" : "Research" }}
                  </button>
                  <button type="button" class="ld-btn" :title="signalsTitle(selected)" @click="openSignals(selected)">
                    <Icon name="radio" :size="13" /> {{ selected.signals_checked_at ? "Signals again" : "Find signals" }}
                  </button>
                </div>
                <button
                  v-if="selected.website || selected.company_domain"
                  type="button"
                  class="ld-btn"
                  :disabled="startingSite !== null"
                  :title="siteByLead[siteKey(selected)] ? 'Open the prototype site for this lead' : 'Read their website and start a better prototype with the AI agent'"
                  @click="buildSite(selected)"
                >
                  <span v-if="startingSite === keyOf(selected)" class="spinner ld-btn-spinner"></span>
                  <Icon v-else name="globe" :size="13" />
                  {{ startingSite === keyOf(selected) ? "Reading their site…" : siteByLead[siteKey(selected)] ? "Open site" : "Build site" }}
                </button>
              </div>

              <div class="ld-toolbar-group">
                <button v-if="selected.linkedin_url" type="button" class="ld-btn ld-btn-ghost" title="Open their LinkedIn profile" @click="openUrl(selected.linkedin_url)">
                  LinkedIn <Icon name="externalLink" :size="12" />
                </button>
                <button v-if="selected.maps_url" type="button" class="ld-btn ld-btn-ghost" title="Open the place on Google Maps" @click="openUrl(selected.maps_url)">
                  Google Maps <Icon name="externalLink" :size="12" />
                </button>
                <button
                  type="button"
                  class="ld-btn ld-btn-solid"
                  :disabled="sendingToEmailTool || !emailToolConnected"
                  :title="emailToolTitle"
                  @click="sendToEmailTool([selected])"
                >
                  <span v-if="sendingToEmailTool" class="spinner ld-btn-spinner"></span>
                  <Icon v-else name="send" :size="13" />
                  {{ sendingToEmailTool ? "Sending…" : selected.email_tool_sent_at ? "Send again" : "Send to Email Tool" }}
                </button>
              </div>
            </div>
          </div>

          <div v-if="siteError" class="alert alert-error" role="alert">{{ siteError }}</div>

          <div v-if="selected.type === 'lead' && !selected.enriched_at" class="ld-banner">
            <Icon name="sparkles" :size="14" style="margin-top: 2px; color: #d97706" />
            <p v-if="selected.maps_url">
              Only search-result details so far. Open the place on Google Maps and click <strong>Save place details</strong> in the extension to
              pull its phone, website and full address.
            </p>
            <p v-else>
              Only search-result details so far. Open their LinkedIn profile and click <strong>Save profile details</strong> in the extension to
              pull the headline, about, experience and any email, phone or website LinkedIn shows you.
            </p>
          </div>

          <div class="ld-grid">
            <section class="ld-section">
              <h3>Contact</h3>
              <div class="ld-rows">
                <InfoRow icon="mail" label="Email" :value="selected.email" :href="selected.email ? `mailto:${selected.email}` : undefined" copyable />
                <InfoRow icon="phone" label="Phone" :value="selected.phone" copyable />
                <InfoRow
                  icon="globe"
                  label="Website"
                  :value="selected.website || selected.company_domain"
                  :href="selected.website || selected.company_domain ? externalUrl((selected.website || selected.company_domain)!) : undefined"
                />
                <InfoRow icon="mapPin" label="Location" :value="selected.location" />
              </div>
            </section>

            <section class="ld-section">
              <h3>{{ selected.type === "lead" ? "Role" : "Company" }}</h3>
              <div class="ld-rows">
                <template v-if="selected.type === 'lead' && selected.maps_url">
                  <InfoRow label="Category" :value="selected.category" />
                  <InfoRow label="Rating" :value="ratingLabel(selected)" />
                </template>
                <template v-if="selected.type === 'lead' && !selected.maps_url">
                  <InfoRow label="First name" :value="selected.first_name" />
                  <InfoRow label="Last name" :value="selected.last_name" />
                  <InfoRow label="Title" :value="selected.contact_title" />
                </template>
                <InfoRow icon="building" label="Company" :value="selected.company_name" />
                <InfoRow label="ICP" :value="selected.icp?.name" />
                <InfoRow label="Added" :value="`${timeAgo(selected.created_at)} · ${new Date(selected.created_at).toLocaleDateString()}`" />
              </div>
            </section>
          </div>

          <section v-if="selected.signals_checked_at" class="ld-section">
            <h3>Signals{{ signalItems(selected).length ? ` · ${relatedCount(selected)} of ${signalItems(selected).length} related` : "" }}</h3>
            <div v-if="selected.signals?.summary || selected.signals?.email_angle" class="ld-signal-brief">
              <p v-if="selected.signals?.summary">{{ selected.signals.summary }}</p>
              <p v-if="selected.signals?.email_angle" class="ld-signal-angle">
                <Icon name="mail" :size="12" /> <span><b>Email angle:</b> {{ selected.signals.email_angle }}</span>
              </p>
            </div>
            <p v-if="!signalItems(selected).length" class="ld-text ld-dash">
              No signals found on the websites in Settings &gt; Signals.
            </p>
            <ul v-else class="ld-rows">
              <li v-for="(signal, index) in sortedSignals(selected)" :key="index" class="ld-signal">
                <div class="ld-signal-top">
                  <span class="lq-tag" :class="isRelated(signal) ? 'lq-tag-green' : 'lq-tag-gray'">{{ SIGNAL_KINDS[signal.kind] ?? signal.kind }}</span>
                  <span class="ld-signal-title">{{ signal.title }}</span>
                  <span v-if="signal.date" class="ld-signal-date">{{ signal.date }}</span>
                </div>
                <p v-if="signal.summary" class="ld-signal-text">{{ signal.summary }}</p>
                <div class="ld-signal-tags">
                  <span v-for="offer in signal.offers" :key="`o${offer.id}`" class="lq-tag lq-tag-green">Offer: {{ offer.name }}</span>
                  <span v-for="icp in signal.icps" :key="`i${icp.id}`" class="lq-tag lq-tag-blue">ICP: {{ icp.name }}</span>
                  <span v-if="!isRelated(signal)" class="lq-tag lq-tag-gray">Not related to an offer or ICP</span>
                  <a v-if="signal.url" class="ld-link ld-signal-src" href="#" @click.prevent="openUrl(signal.url)">
                    {{ signal.source || "Source" }} <Icon name="externalLink" :size="11" />
                  </a>
                </div>
              </li>
            </ul>
          </section>

          <section v-if="selected.about || selected.description" class="ld-section">
            <h3>{{ selected.type === "lead" ? "About" : "Lead brief" }}</h3>
            <p class="ld-text">{{ selected.about || selected.description }}</p>
          </section>

          <section v-if="selected.experience && selected.experience.length" class="ld-section">
            <h3>Experience</h3>
            <ul class="ld-rows">
              <li v-for="(entry, index) in selected.experience" :key="index" class="ld-li">{{ entry }}</li>
            </ul>
          </section>

          <section v-if="selected.type === 'lead'" class="ld-section">
            <h3>Notes</h3>
            <p v-if="selected.notes" class="ld-text">{{ selected.notes }}</p>
            <p v-else class="ld-text ld-dash">No notes. Add them in the web app.</p>
          </section>

          <section v-if="selected.company_details" class="ld-section">
            <h3>Company details</h3>
            <p class="ld-text">{{ selected.company_details }}</p>
          </section>

          <section v-if="selected.contacts && selected.contacts.length" class="ld-section">
            <h3>Key people</h3>
            <ul class="ld-rows">
              <li v-for="(person, index) in selected.contacts" :key="index" class="ld-person">
                <span class="ld-person-name">{{ person.name }}</span>
                <span v-if="person.role" class="ld-person-role">{{ person.role }}</span>
                <span class="ld-person-contact">
                  <a v-if="person.email" class="ld-link" href="#" @click.prevent="openUrl(`mailto:${person.email}`)">{{ person.email }}</a>
                  <span v-if="person.phone">{{ person.phone }}</span>
                  <a v-if="person.linkedin_url" class="ld-link" href="#" @click.prevent="openUrl(externalUrl(person.linkedin_url))">LinkedIn</a>
                </span>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>
