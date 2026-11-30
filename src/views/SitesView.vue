<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import { openUrl } from "@tauri-apps/plugin-opener";
import {
  api,
  errorMessage,
  type CliStatus,
  type GithubStatus,
  type PlanProgress,
  type Site,
  type SiteDetail,
  type Skill,
  type VercelDeployment,
  type VercelStatus,
} from "../api";
import { settingsSection } from "../settingsNav";
import { externalUrl, timeAgo } from "../leads";
import Icon from "../components/Icon.vue";
import { openSiteId } from "../sitesNav";

const emit = defineEmits<{ openSettings: [] }>();

const FIRST_REQUEST = "Build the first version of the new site: a home page with every section this business needs, using their real name, logo, colours and contact details.";
const SUGGESTIONS = [
  "Make the design feel more premium",
  "Add an About page and a Contact page",
  "Make the hero image and headline stronger",
  "Check the phone layout and fix anything cramped",
];

/* List */
const sites = ref<Site[] | null>(null);
const listError = ref("");

/* Open site */
const detail = ref<SiteDetail | null>(null);
const opening = ref(false);
const error = ref("");
const clis = ref<CliStatus[]>([]);
const provider = ref("");
const installed = computed(() => clis.value.filter((cli) => cli.installed));
/* Site skills (Settings > Site skills): the instructions each turn runs with */
const skills = ref<Skill[]>([]);
const skillId = ref("");
const providerName = computed(() => clis.value.find((cli) => cli.id === provider.value)?.name ?? "The AI agent");

/* Chat turn */
const draft = ref("");
const sending = ref(false);
const stopping = ref(false);
const activity = ref<PlanProgress[]>([]);
const liveText = ref("");
const neededTools = ref<string[]>([]);
const lastRequest = ref("");
const elapsed = ref(0);
const chatBox = ref<HTMLElement | null>(null);
let timer: number | undefined;

/* Preview */
const previewUrl = ref<string | null>(null);
const previewState = ref<"off" | "starting" | "on" | "failed">("off");
const previewStage = ref("");
const previewError = ref("");
const previewKey = ref(0);
const device = ref<"desktop" | "mobile">("desktop");
const showVersions = ref(false);
const restoring = ref("");
const confirmingDelete = ref(false);

/* Publish to GitHub */
const showPublish = ref(false);
const github = ref<GithubStatus | null>(null);
const checkingGithub = ref(false);
const repoName = ref("");
const repoPrivate = ref(true);
const publishing = ref(false);
const publishStages = ref<string[]>([]);
const publishError = ref("");
const publishNotice = ref("");
const published = computed(() => !!detail.value?.site.githubRepo && !!detail.value?.site.pushedCommit);

/* Deploy to Vercel */
const POLL_MS = 4000;
const POLL_LIMIT_MS = 10 * 60 * 1000;
const vercelStatus = ref<VercelStatus | null>(null);
const deployment = ref<VercelDeployment | null>(null);
const deploying = ref(false);
const deployError = ref("");
const watchingDeploy = ref(false);
let pollTimer: number | undefined;
/** Vercel's GitHub App: install it, or let it see more repositories. */
const VERCEL_GITHUB_APP = "https://github.com/apps/vercel/installations/new";
const needsGithubAccess = computed(() => deployError.value.includes("github.com/apps/vercel"));
const deployLive = computed(() => deployment.value?.productionUrl ?? detail.value?.site.vercelUrl ?? null);
const deployBusy = computed(() => deploying.value || (!!deployment.value && !["READY", "ERROR", "CANCELED"].includes(deployment.value.state)));
const STATE_LABELS: Record<string, string> = {
  QUEUED: "Queued",
  INITIALIZING: "Starting",
  BUILDING: "Building",
  READY: "Live",
  ERROR: "Failed",
  CANCELED: "Canceled",
};

const elapsedLabel = computed(() => `${Math.floor(elapsed.value / 60)}:${String(elapsed.value % 60).padStart(2, "0")}`);
const versionCount = computed(() => detail.value?.versions.length ?? 0);

let unlistenProgress: UnlistenFn | undefined;
let unlistenPreview: UnlistenFn | undefined;
let unlistenPublish: UnlistenFn | undefined;

onMounted(async () => {
  unlistenPublish = await listen<string>("site-publish", ({ payload }) => {
    if (publishing.value) publishStages.value.push(payload);
  });
  unlistenProgress = await listen<PlanProgress>("plan-progress", ({ payload }) => onProgress(payload));
  unlistenPreview = await listen<string>("site-preview", ({ payload }) => (previewStage.value = payload));
  api.detectClis().then((detected) => {
    clis.value = detected;
    if (!provider.value) provider.value = installed.value[0]?.id ?? "";
  }).catch(() => {});
  await loadList();
  if (openSiteId.value) {
    const id = openSiteId.value;
    openSiteId.value = null;
    await open(id);
  }
});

onUnmounted(() => {
  unlistenProgress?.();
  unlistenPreview?.();
  unlistenPublish?.();
  stopPolling();
  window.clearInterval(timer);
  if (detail.value) api.stopSitePreview(detail.value.site.id).catch(() => {});
});

/* Another page (the Queue) asked for a site while this page is open. */
watch(openSiteId, (id) => {
  if (id) {
    openSiteId.value = null;
    open(id);
  }
});

async function loadList() {
  listError.value = "";
  try {
    sites.value = await api.listSites();
  } catch (caught) {
    listError.value = errorMessage(caught);
    sites.value = [];
  }
}

async function open(id: string) {
  if (detail.value && detail.value.site.id !== id) await close();
  error.value = "";
  opening.value = true;
  try {
    apply(await api.getSite(id));
    await loadSkills();
    if (detail.value?.site.provider && clis.value.some((cli) => cli.id === detail.value?.site.provider && cli.installed)) {
      provider.value = detail.value.site.provider;
    }
    draft.value = detail.value?.messages.length ? "" : FIRST_REQUEST;
    scrollChat();
    startPreview();
  } catch (caught) {
    error.value = errorMessage(caught);
  } finally {
    opening.value = false;
  }
}

/** Reloads the skills (they may have changed in Settings) and picks the site's last one. */
async function loadSkills() {
  try {
    skills.value = await api.listSiteSkills();
  } catch {
    skills.value = [];
  }
  const last = detail.value?.site.skillId;
  skillId.value = skills.value.some((skill) => skill.id === last) ? last! : (skills.value[0]?.id ?? "");
}

async function close() {
  const current = detail.value;
  detail.value = null;
  previewUrl.value = null;
  previewState.value = "off";
  activity.value = [];
  liveText.value = "";
  neededTools.value = [];
  showVersions.value = confirmingDelete.value = showPublish.value = false;
  stopPolling();
  deployment.value = null;
  deployError.value = "";
  publishStages.value = [];
  publishError.value = publishNotice.value = "";
  if (current) await api.stopSitePreview(current.site.id).catch(() => {});
  await loadList();
}

function apply(next: SiteDetail) {
  detail.value = next;
  if (next.previewUrl) {
    previewUrl.value = next.previewUrl;
    previewState.value = "on";
  }
}

function scrollChat() {
  nextTick(() => chatBox.value?.scrollTo({ top: chatBox.value.scrollHeight }));
}

async function startPreview() {
  if (!detail.value || previewState.value === "starting") return;
  previewError.value = "";
  previewStage.value = "Starting the preview…";
  previewState.value = "starting";
  try {
    previewUrl.value = await api.startSitePreview(detail.value.site.id);
    previewState.value = "on";
    previewKey.value++;
  } catch (caught) {
    previewError.value = errorMessage(caught);
    previewState.value = "failed";
  }
}

async function stopPreview() {
  if (!detail.value) return;
  await api.stopSitePreview(detail.value.site.id).catch(() => {});
  previewUrl.value = null;
  previewState.value = "off";
}

function onProgress(progress: PlanProgress) {
  if (!sending.value) return;
  if (progress.kind === "text") liveText.value += progress.message;
  else activity.value.push(progress);
  scrollChat();
}

async function send(text = draft.value) {
  const message = text.trim();
  if (!detail.value || !message || sending.value || !provider.value) return;
  error.value = "";
  neededTools.value = [];
  activity.value = [];
  liveText.value = "";
  lastRequest.value = message;
  elapsed.value = 0;
  stopping.value = false;
  sending.value = true;
  timer = window.setInterval(() => elapsed.value++, 1000);
  scrollChat();
  try {
    const turn = await api.sendSiteMessage(detail.value.site.id, provider.value, skillId.value || null, message);
    apply(turn.detail);
    neededTools.value = turn.denied;
    // Saved as a turn: clear the box. Refused before any change: keep it to resend.
    if (turn.detail.messages.some((item) => item.role === "user" && item.content === message)) draft.value = "";
    previewKey.value++;
  } catch (caught) {
    error.value = errorMessage(caught);
  } finally {
    window.clearInterval(timer);
    sending.value = false;
    scrollChat();
  }
}

async function stop() {
  stopping.value = true;
  await api.cancelPlan();
}

async function allowAndResend() {
  try {
    await api.grantPermissions(provider.value, neededTools.value);
  } catch (caught) {
    error.value = errorMessage(caught);
    return;
  }
  neededTools.value = [];
  await send(lastRequest.value);
}

function onComposerKey(event: KeyboardEvent) {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    send();
  }
}

async function restore(hash: string) {
  if (!detail.value) return;
  restoring.value = hash;
  error.value = "";
  try {
    apply(await api.restoreSiteVersion(detail.value.site.id, hash));
    previewKey.value++;
    showVersions.value = false;
  } catch (caught) {
    error.value = errorMessage(caught);
  } finally {
    restoring.value = "";
  }
}

async function checkGithub() {
  checkingGithub.value = true;
  try {
    github.value = await api.githubStatus();
  } catch (caught) {
    github.value = { installed: false, login: null, problem: errorMessage(caught) };
  } finally {
    checkingGithub.value = false;
  }
}

function togglePublish() {
  showPublish.value = !showPublish.value;
  showVersions.value = false;
  if (!showPublish.value || !detail.value) return;
  if (!repoName.value || !detail.value.site.githubRepo) repoName.value = `${detail.value.site.slug}-site`;
  publishError.value = publishNotice.value = "";
  if (!github.value?.login) checkGithub();
  api.getVercel().then((status) => (vercelStatus.value = status)).catch(() => {});
  if (detail.value.site.vercelProjectId && !watchingDeploy.value) refreshDeployment();
}

async function publish() {
  if (!detail.value || publishing.value) return;
  const first = !detail.value.site.githubRepo;
  publishError.value = publishNotice.value = "";
  publishStages.value = [];
  publishing.value = true;
  try {
    apply(await api.publishSite(detail.value.site.id, first ? repoName.value.trim() : null, repoPrivate.value));
    publishNotice.value = first ? `Pushed to ${detail.value?.site.githubRepo}.` : "Pushed the latest versions.";
    // Vercel redeploys linked projects on push: follow the new deployment.
    if (detail.value?.site.vercelProjectId) watchDeployment(Date.now() - 10_000);
  } catch (caught) {
    publishError.value = errorMessage(caught);
    // The repository may exist even though the push failed; show it.
    if (detail.value) apply(await api.getSite(detail.value.site.id).catch(() => detail.value!));
  } finally {
    publishing.value = false;
  }
}

function stopPolling() {
  window.clearTimeout(pollTimer);
  pollTimer = undefined;
  watchingDeploy.value = false;
}

async function refreshDeployment() {
  if (!detail.value) return;
  try {
    deployment.value = await api.siteDeployment(detail.value.site.id);
    deployError.value = "";
    if (deployment.value?.productionUrl) detail.value.site.vercelUrl = deployment.value.productionUrl;
  } catch (caught) {
    deployError.value = errorMessage(caught);
  }
}

/** Polls until a deployment made after `since` (ms) has finished. */
function watchDeployment(since: number) {
  stopPolling();
  watchingDeploy.value = true;
  const started = Date.now();
  const tick = async () => {
    await refreshDeployment();
    const current = deployment.value;
    const isNew = !!current && (current.createdAt ?? 0) >= since;
    const done = isNew && ["READY", "ERROR", "CANCELED"].includes(current!.state);
    if (done || Date.now() - started > POLL_LIMIT_MS || !detail.value) {
      stopPolling();
      return;
    }
    pollTimer = window.setTimeout(tick, POLL_MS);
  };
  pollTimer = window.setTimeout(tick, 1500);
}

async function deploy() {
  if (!detail.value || deploying.value) return;
  deployError.value = "";
  deploying.value = true;
  const since = Date.now() - 10_000;
  try {
    deployment.value = await api.deploySite(detail.value.site.id);
    apply(await api.getSite(detail.value.site.id));
    watchDeployment(since);
  } catch (caught) {
    deployError.value = errorMessage(caught);
    // The project may have been made before the deploy failed.
    if (detail.value) apply(await api.getSite(detail.value.site.id).catch(() => detail.value!));
  } finally {
    deploying.value = false;
  }
}

function openSiteSkills() {
  settingsSection.value = "siteSkills";
  emit("openSettings");
}

function openVercelSettings() {
  settingsSection.value = "vercel";
  emit("openSettings");
}

async function copyLive() {
  if (deployLive.value) await navigator.clipboard.writeText(deployLive.value).catch(() => {});
}

async function remove() {
  if (!detail.value) return;
  const id = detail.value.site.id;
  try {
    await api.deleteSite(id);
    detail.value = null;
    previewState.value = "off";
    confirmingDelete.value = false;
    await loadList();
  } catch (caught) {
    error.value = errorMessage(caught);
  }
}

function agentLabel(id: string | null) {
  return clis.value.find((cli) => cli.id === id)?.name ?? id ?? "Agent";
}

function ago(ms: number) {
  return timeAgo(new Date(ms).toISOString());
}
</script>

<template>
  <!-- One site: chat on the left, live preview on the right -->
  <div v-if="detail" class="sb">
    <div class="sb-head">
      <div class="sb-head-left">
        <button class="wp-back" title="Back to Sites" aria-label="Back to Sites" :disabled="sending" @click="close">
          <Icon name="arrowLeft" />
        </button>
        <div class="sb-title">
          <h1>{{ detail.site.name }}</h1>
          <button class="sb-link" :title="`Open ${detail.site.website}`" @click="openUrl(externalUrl(detail.site.website))">
            Current site: {{ detail.site.website }} <Icon name="externalLink" :size="11" />
          </button>
        </div>
      </div>
      <div class="sb-head-right">
        <select
          v-model="skillId"
          class="wp-input sb-agent"
          :disabled="sending"
          aria-label="Site skill"
          title="The site skill the agent follows (Settings > Site skills)"
        >
          <option v-if="!skills.length" value="">Built-in skill</option>
          <option v-for="skill in skills" :key="skill.id" :value="skill.id">{{ skill.name }}</option>
        </select>
        <button class="wp-btn" title="Manage site skills" aria-label="Manage site skills" :disabled="sending" @click="openSiteSkills">
          <Icon name="pencil" :size="13" />
        </button>
        <select v-if="installed.length" v-model="provider" class="wp-input sb-agent" :disabled="sending" aria-label="AI agent">
          <option v-for="cli in installed" :key="cli.id" :value="cli.id">{{ cli.name }}</option>
        </select>
        <button class="wp-btn" title="Open the project folder" @click="api.openSiteFolder(detail.site.id)">
          <Icon name="folder" :size="14" /> Folder
        </button>
        <div class="sb-publish-wrap">
          <button class="wp-btn" :class="{ 'wp-btn-primary': !published, active: showPublish }" :disabled="sending" @click="togglePublish">
            <span v-if="publishing" class="spinner"></span>
            <Icon v-else name="upload" :size="14" />
            {{ published ? (detail.unpushed ? `Push ${detail.unpushed} new` : "On GitHub") : "Publish" }}
          </button>

          <div v-if="showPublish" class="sb-publish" role="dialog" aria-label="Publish to GitHub">
            <div class="sb-publish-head">
              <b>{{ detail.site.githubRepo ? "GitHub repository" : "Publish to GitHub" }}</b>
              <button class="sb-close" aria-label="Close" @click="showPublish = false"><Icon name="x" :size="14" /></button>
            </div>

            <template v-if="detail.site.githubRepo">
              <button class="sb-repo" @click="openUrl(detail.site.githubUrl ?? `https://github.com/${detail.site.githubRepo}`)">
                {{ detail.site.githubRepo }} <Icon name="externalLink" :size="11" />
              </button>
              <p class="wp-muted">
                <template v-if="detail.site.pushedAt">Last pushed {{ ago(detail.site.pushedAt) }}. </template>
                <template v-else>Not pushed yet. </template>
                {{ detail.unpushed ? `${detail.unpushed} new ${detail.unpushed === 1 ? "version" : "versions"} since then.` : detail.site.pushedAt ? "Up to date." : "" }}
              </p>
            </template>

            <template v-else>
              <p class="wp-muted">
                The app builds the site to check it works, creates the repository with the GitHub CLI
                <template v-if="github?.login"> as <b>{{ github.login }}</b></template>, and pushes every version.
              </p>
              <label class="wp-field">
                <span>Repository name</span>
                <input v-model="repoName" class="wp-input" spellcheck="false" :disabled="publishing" placeholder="acme-site or my-org/acme-site" />
              </label>
              <label class="sb-check">
                <input v-model="repoPrivate" type="checkbox" :disabled="publishing" /> Private repository
              </label>
            </template>

            <div v-if="checkingGithub" class="wp-muted"><span class="spinner"></span> Checking the GitHub CLI…</div>
            <div v-else-if="github?.problem" class="wp-alert wp-alert-info">
              <Icon name="alertTriangle" :size="16" />
              <div class="wp-details">
                <span>{{ github.problem }}</span>
                <button class="sb-inline" @click="checkGithub">Check again</button>
              </div>
            </div>

            <ol v-if="publishStages.length" class="activity">
              <li v-for="(entry, index) in publishStages" :key="index" class="activity-stage">
                <span class="activity-mark" aria-hidden="true">{{ !publishing || index < publishStages.length - 1 ? "✓" : "•" }}</span>
                <span>{{ entry }}</span>
              </li>
            </ol>
            <pre v-if="publishError" class="sb-preview-error">{{ publishError }}</pre>
            <div v-if="publishNotice" class="wp-alert wp-alert-success" role="status">
              <Icon name="checkCircle" :size="16" /><span>{{ publishNotice }}</span>
            </div>

            <button
              class="wp-btn wp-btn-primary sb-publish-go"
              :disabled="publishing || !github?.login || (!detail.site.githubRepo && !repoName.trim()) || (published && !detail.unpushed)"
              @click="publish"
            >
              <span v-if="publishing" class="spinner"></span>
              {{
                publishing
                  ? "Publishing…"
                  : !detail.site.githubRepo
                    ? "Build and push"
                    : !published
                      ? "Push"
                      : detail.unpushed
                        ? `Build and push ${detail.unpushed} new ${detail.unpushed === 1 ? "version" : "versions"}`
                        : "Up to date"
              }}
            </button>

            <!-- Vercel: deploys from the GitHub repository -->
            <div v-if="published" class="sb-vercel">
              <div class="sb-publish-head">
                <b>Vercel</b>
                <span v-if="deployment" class="sb-tag" :class="{ 'sb-tag-ok': deployment.state === 'READY', 'sb-tag-bad': deployment.state === 'ERROR' }">
                  <span v-if="deployBusy" class="spinner"></span>
                  {{ STATE_LABELS[deployment.state] ?? deployment.state }}
                </span>
              </div>

              <template v-if="vercelStatus && !vercelStatus.configured">
                <p class="wp-muted">Add a Vercel token to put this site online.</p>
                <button class="wp-btn" @click="openVercelSettings">Open Settings › Vercel</button>
              </template>

              <template v-else-if="!detail.site.vercelProjectId">
                <p class="wp-muted">
                  Links a Vercel project to <b>{{ detail.site.githubRepo }}</b> and deploys it. After that, every push redeploys by itself.
                </p>
                <button class="wp-btn wp-btn-primary sb-publish-go" :disabled="deploying || !vercelStatus" @click="deploy">
                  <span v-if="deploying" class="spinner"></span>
                  {{ deploying ? "Creating the project…" : "Deploy to Vercel" }}
                </button>
              </template>

              <template v-else>
                <div v-if="deployLive" class="sb-live-url">
                  <button class="sb-repo" @click="openUrl(deployLive)">{{ deployLive.replace(/^https:\/\//, "") }} <Icon name="externalLink" :size="11" /></button>
                  <button class="sb-close" title="Copy link" aria-label="Copy link" @click="copyLive"><Icon name="copy" :size="13" /></button>
                </div>
                <p v-else class="wp-muted">Not live yet.</p>
                <p v-if="deployment?.state === 'ERROR'" class="wp-muted">
                  The last deploy failed.
                  <button v-if="deployment.inspectorUrl" class="sb-inline" @click="openUrl(deployment.inspectorUrl)">See the build log on Vercel</button>
                </p>
                <div class="sb-vercel-actions">
                  <button class="wp-btn" :disabled="deployBusy" @click="refreshDeployment">
                    <Icon name="refresh" :size="13" /> Refresh
                  </button>
                  <button class="wp-btn" :disabled="deployBusy" @click="deploy">
                    <span v-if="deploying" class="spinner"></span>
                    Redeploy
                  </button>
                </div>
              </template>

              <pre v-if="deployError" class="sb-preview-error">{{ deployError }}</pre>
              <div v-if="needsGithubAccess" class="sb-vercel-actions">
                <button class="wp-btn wp-btn-primary" @click="openUrl(VERCEL_GITHUB_APP)">Give Vercel access on GitHub</button>
                <button class="wp-btn" :disabled="deploying" @click="deploy">Try again</button>
              </div>
            </div>
          </div>
        </div>
        <template v-if="confirmingDelete">
          <button class="wp-btn sb-danger" @click="remove">Delete site and files</button>
          <button class="wp-btn" @click="confirmingDelete = false">Keep</button>
        </template>
        <button v-else class="wp-btn" title="Delete this site" aria-label="Delete this site" :disabled="sending" @click="confirmingDelete = true">
          <Icon name="trash" :size="14" />
        </button>
      </div>
    </div>

    <div class="sb-body">
      <!-- Chat -->
      <section class="sb-chat" aria-label="Chat with the AI agent">
        <div ref="chatBox" class="sb-messages">
          <div v-if="!detail.messages.length && !sending" class="sb-intro">
            <Icon name="sparkles" :size="18" />
            <p>
              The agent has read <b>{{ detail.site.website }}</b>. Ask it for the first version, then keep chatting to refine it.
              Every change is saved as a version you can go back to.
            </p>
          </div>

          <div v-for="message in detail.messages" :key="message.id" class="sb-msg" :class="message.role">
            <div class="sb-msg-meta">
              <span>{{ message.role === "user" ? "You" : agentLabel(message.provider) }}</span>
              <span>{{ ago(message.createdAt) }}</span>
              <span v-if="message.role === 'assistant' && !message.commitHash" class="sb-tag">No file changes</span>
            </div>
            <div class="sb-msg-text">{{ message.content }}</div>
          </div>

          <!-- The turn in progress -->
          <template v-if="sending">
            <div class="sb-msg user">
              <div class="sb-msg-meta"><span>You</span></div>
              <div class="sb-msg-text">{{ lastRequest }}</div>
            </div>
            <div class="sb-msg assistant sb-working">
              <div class="sb-msg-meta">
                <span>{{ providerName }} is working · {{ elapsedLabel }}</span>
                <button class="sb-stop" :disabled="stopping" @click="stop">{{ stopping ? "Stopping…" : "Stop" }}</button>
              </div>
              <ol class="activity" aria-live="polite">
                <li v-for="(entry, index) in activity" :key="index" :class="`activity-${entry.kind}`">
                  <span class="activity-mark" aria-hidden="true">{{ entry.kind === "denied" ? "!" : "•" }}</span>
                  <span>{{ entry.message }}</span>
                </li>
              </ol>
              <pre v-if="liveText" class="live-output sb-live">{{ liveText }}</pre>
              <p v-else class="wp-muted">Agents usually think for a while before the first words appear.</p>
            </div>
          </template>

          <div v-if="neededTools.length && !sending" class="wp-alert wp-alert-info" role="alert">
            <Icon name="alertTriangle" :size="16" />
            <div class="wp-details">
              <b>{{ providerName }} needs your permission</b>
              <p>
                It asked to use
                <template v-for="(tool, index) in neededTools" :key="tool"><code class="wp-code">{{ tool }}</code>{{ index < neededTools.length - 1 ? ", " : "" }}</template>,
                which was denied because it runs in the background.
              </p>
              <div class="wp-actions">
                <button class="wp-btn wp-btn-primary" @click="allowAndResend">Allow and send again</button>
                <button class="wp-btn" @click="neededTools = []">Don't allow</button>
              </div>
            </div>
          </div>

          <div v-if="error" class="wp-alert wp-alert-error" role="alert">
            <Icon name="alertCircle" :size="16" />
            <span style="white-space: pre-wrap; word-break: break-word">{{ error }}</span>
          </div>
        </div>

        <div class="sb-composer">
          <div v-if="detail.messages.length && !sending" class="sb-chips">
            <button v-for="suggestion in SUGGESTIONS" :key="suggestion" type="button" class="sb-chip" @click="draft = suggestion">
              {{ suggestion }}
            </button>
          </div>
          <div v-if="!installed.length" class="wp-alert wp-alert-info">
            <Icon name="alertCircle" :size="16" />
            <span>No AI agent CLI found. <button class="sb-inline" @click="emit('openSettings')">Check Settings</button></span>
          </div>
          <textarea
            v-model="draft"
            class="wp-input sb-input"
            rows="3"
            :disabled="sending"
            placeholder="Tell the agent what to change…  (Ctrl+Enter to send)"
            @keydown="onComposerKey"
          ></textarea>
          <div class="sb-composer-foot">
            <span class="wp-muted">{{ versionCount }} {{ versionCount === 1 ? "version" : "versions" }} saved</span>
            <button class="wp-btn wp-btn-primary" :disabled="sending || !draft.trim() || !provider" @click="send()">
              <span v-if="sending" class="spinner"></span>
              <Icon v-else name="send" :size="13" />
              {{ sending ? "Working…" : "Send" }}
            </button>
          </div>
        </div>
      </section>

      <!-- Preview -->
      <section class="sb-preview" aria-label="Live preview">
        <div class="sb-bar">
          <div class="sb-devices" role="radiogroup" aria-label="Preview size">
            <button :class="{ active: device === 'desktop' }" role="radio" :aria-checked="device === 'desktop'" title="Desktop" @click="device = 'desktop'">
              <Icon name="monitor" :size="14" />
            </button>
            <button :class="{ active: device === 'mobile' }" role="radio" :aria-checked="device === 'mobile'" title="Phone" @click="device = 'mobile'">
              <Icon name="smartphone" :size="14" />
            </button>
          </div>
          <span class="sb-url" :title="previewUrl ?? ''">{{ previewState === "on" ? previewUrl : previewState === "starting" ? "Starting…" : "Preview off" }}</span>
          <button v-if="previewState === 'on'" class="wp-btn" title="Reload" aria-label="Reload preview" @click="previewKey++">
            <Icon name="refresh" :size="13" />
          </button>
          <button v-if="previewState === 'on' && previewUrl" class="wp-btn" title="Open in browser" aria-label="Open in browser" @click="openUrl(previewUrl)">
            <Icon name="externalLink" :size="13" />
          </button>
          <div class="sb-versions-wrap">
            <button class="wp-btn" :class="{ active: showVersions }" :disabled="!versionCount" @click="showVersions = !showVersions">
              <Icon name="history" :size="13" /> Versions
            </button>
            <div v-if="showVersions" class="sb-versions" role="dialog" aria-label="Saved versions">
              <div v-for="(version, index) in detail.versions" :key="version.hash" class="sb-version">
                <div class="sb-version-text">
                  <span class="sb-version-subject">{{ version.subject }}</span>
                  <span class="wp-muted">{{ ago(version.createdAt) }} · {{ version.hash.slice(0, 7) }}</span>
                </div>
                <span v-if="index === 0" class="sb-tag">Current</span>
                <button v-else class="wp-btn" :disabled="sending || restoring !== ''" @click="restore(version.hash)">
                  <span v-if="restoring === version.hash" class="spinner"></span>
                  Restore
                </button>
              </div>
            </div>
          </div>
          <button v-if="previewState === 'on'" class="wp-btn" @click="stopPreview">Stop preview</button>
          <button v-else-if="previewState !== 'starting'" class="wp-btn wp-btn-primary" @click="startPreview">
            <Icon name="play" :size="12" /> Start preview
          </button>
        </div>

        <div class="sb-stage">
          <iframe
            v-if="previewState === 'on' && previewUrl"
            :key="previewKey"
            :src="previewUrl"
            class="sb-frame"
            :class="device"
            title="Site preview"
          ></iframe>
          <div v-else class="sb-placeholder">
            <template v-if="previewState === 'starting'">
              <span class="spinner"></span>
              <p>{{ previewStage }}</p>
            </template>
            <template v-else-if="previewState === 'failed'">
              <Icon name="alertTriangle" :size="20" />
              <pre class="sb-preview-error">{{ previewError }}</pre>
              <button class="wp-btn wp-btn-primary" @click="startPreview">Try again</button>
            </template>
            <template v-else>
              <Icon name="monitor" :size="20" />
              <p>The preview is off.</p>
            </template>
          </div>
        </div>
      </section>
    </div>
  </div>

  <!-- All sites -->
  <div v-else class="sb-list-page">
    <div class="pub-header">
      <div class="pub-header-left">
        <h1 class="pub-title">Sites</h1>
      </div>
    </div>
    <p class="sb-list-intro">
      Prototypes of better websites for your leads. Open a lead with a website in the Queue and press <b>Build site</b>, then refine it here
      in a chat with your AI agent.
    </p>

    <div v-if="listError || error" class="wp-alert wp-alert-error" role="alert">
      <Icon name="alertCircle" :size="16" />
      <span>{{ listError || error }}</span>
    </div>

    <div v-if="sites === null || opening" class="sb-grid">
      <div v-for="n in 3" :key="n" class="skeleton" style="height: 110px"></div>
    </div>
    <div v-else-if="!sites.length" class="sb-empty">
      <Icon name="globe" :size="22" />
      <p class="sb-empty-title">No sites yet</p>
      <p>Open a lead in the Queue and press Build site.</p>
    </div>
    <div v-else class="sb-grid">
      <button v-for="site in sites" :key="site.id" type="button" class="sb-card" @click="open(site.id)">
        <span class="sb-card-name">{{ site.name }}</span>
        <span class="sb-card-site">{{ site.website }}</span>
        <span class="sb-card-meta">
          <span class="sb-tag" :class="{ 'sb-tag-ok': site.pushedCommit }">{{ site.vercelUrl ? "Live" : site.pushedCommit ? "On GitHub" : "Draft" }}</span>
          <span>{{ site.provider ? agentLabel(site.provider) + " · " : "" }}updated {{ ago(site.updatedAt) }}</span>
        </span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.sb { display: flex; flex-direction: column; height: 100%; min-height: 0; }
.sb-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 20px; border-bottom: 1px solid #e5e7eb; background: #fff; }
.sb-head-left, .sb-head-right { display: flex; align-items: center; gap: 8px; min-width: 0; }
.sb-title { min-width: 0; }
.sb-title h1 { margin: 0; font-size: 17px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sb-link { display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; padding: 0; color: #6b7280; font-size: 12px; cursor: pointer; }
.sb-link:hover { color: #2563eb; }
.sb-agent { width: auto; min-width: 150px; }
.sb-danger { color: #b91c1c; border-color: #fecaca; }

.sb-body { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(320px, 400px) 1fr; }
.sb-chat { display: flex; flex-direction: column; min-height: 0; border-right: 1px solid #e5e7eb; background: #fafafa; }
.sb-messages { flex: 1; min-height: 0; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
.sb-intro { display: flex; gap: 10px; align-items: flex-start; padding: 12px; border: 1px dashed #d1d5db; border-radius: 8px; color: #4b5563; font-size: 13px; background: #fff; }
.sb-intro p { margin: 0; }
.sb-msg { max-width: 92%; display: flex; flex-direction: column; gap: 4px; }
.sb-msg.user { align-self: flex-end; }
.sb-msg.assistant { align-self: flex-start; }
.sb-msg-meta { display: flex; align-items: center; gap: 8px; font-size: 11px; color: #9ca3af; }
.sb-msg.user .sb-msg-meta { justify-content: flex-end; }
.sb-msg-text { white-space: pre-wrap; word-break: break-word; font-size: 13px; line-height: 1.5; padding: 9px 12px; border-radius: 10px; }
.sb-msg.user .sb-msg-text { background: #2563eb; color: #fff; border-bottom-right-radius: 3px; }
.sb-msg.assistant .sb-msg-text { background: #fff; border: 1px solid #e5e7eb; color: #111827; border-bottom-left-radius: 3px; }
.sb-working { width: 92%; padding: 10px 12px; border: 1px solid #dbeafe; border-radius: 10px; background: #fff; }
.sb-live { max-height: 220px; margin: 6px 0 0; }
.sb-stop { margin-left: auto; border: 1px solid #d1d5db; background: #fff; border-radius: 5px; font-size: 11px; padding: 2px 8px; cursor: pointer; }
.sb-tag { display: inline-flex; align-items: center; padding: 1px 7px; border-radius: 999px; background: #f3f4f6; color: #6b7280; font-size: 11px; }

.sb-composer { border-top: 1px solid #e5e7eb; padding: 12px 16px; background: #fff; display: flex; flex-direction: column; gap: 8px; }
.sb-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.sb-chip { border: 1px solid #e5e7eb; background: #f9fafb; border-radius: 999px; padding: 3px 10px; font-size: 11px; color: #374151; cursor: pointer; }
.sb-chip:hover { border-color: #93c5fd; background: #eff6ff; }
.sb-input { resize: vertical; min-height: 64px; }
.sb-composer-foot { display: flex; align-items: center; justify-content: space-between; }
.sb-inline { border: 0; background: none; color: #2563eb; padding: 0; cursor: pointer; font: inherit; }

.sb-preview { display: flex; flex-direction: column; min-height: 0; min-width: 0; background: #f3f4f6; }
.sb-bar { display: flex; align-items: center; gap: 6px; padding: 8px 12px; background: #fff; border-bottom: 1px solid #e5e7eb; }
.sb-devices { display: inline-flex; border: 1px solid #d1d5db; border-radius: 6px; overflow: hidden; }
.sb-devices button { border: 0; background: #fff; padding: 5px 8px; cursor: pointer; color: #6b7280; display: inline-flex; }
.sb-devices button.active { background: #eff6ff; color: #2563eb; }
.sb-url { flex: 1; min-width: 0; font-size: 12px; color: #6b7280; font-family: ui-monospace, monospace; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 4px 8px; background: #f9fafb; border-radius: 5px; }
.sb-versions-wrap { position: relative; }
.sb-versions { position: absolute; right: 0; top: calc(100% + 6px); z-index: 20; width: 340px; max-height: 360px; overflow-y: auto; background: #fff; border: 1px solid #e5e7eb; border-radius: 8px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12); padding: 6px; }
.sb-version { display: flex; align-items: center; gap: 8px; padding: 8px; border-radius: 6px; }
.sb-version:hover { background: #f9fafb; }
.sb-version-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; font-size: 12px; }
.sb-version-subject { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #111827; }
.sb-stage { flex: 1; min-height: 0; display: flex; justify-content: center; padding: 12px; overflow: auto; }
.sb-frame { border: 1px solid #e5e7eb; border-radius: 8px; background: #fff; width: 100%; height: 100%; }
.sb-frame.mobile { width: 390px; flex: none; }
.sb-placeholder { align-self: center; display: flex; flex-direction: column; align-items: center; gap: 10px; color: #6b7280; font-size: 13px; text-align: center; max-width: 560px; }
.sb-placeholder p { margin: 0; }
.sb-preview-error { white-space: pre-wrap; word-break: break-word; font-size: 11px; background: #fff; border: 1px solid #fecaca; color: #991b1b; border-radius: 6px; padding: 10px; max-height: 260px; overflow: auto; text-align: left; margin: 0; }

.sb-publish-wrap { position: relative; }
.sb-publish { position: absolute; right: 0; top: calc(100% + 6px); z-index: 30; width: 360px; display: flex; flex-direction: column; gap: 10px; background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.14); padding: 14px; font-size: 13px; }
.sb-publish p { margin: 0; }
.sb-publish-head { display: flex; align-items: center; justify-content: space-between; }
.sb-close { border: 0; background: none; cursor: pointer; color: #6b7280; display: inline-flex; padding: 2px; }
.sb-repo { align-self: flex-start; display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; padding: 0; color: #2563eb; font-family: ui-monospace, monospace; font-size: 13px; cursor: pointer; }
.sb-check { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: #374151; }
.sb-publish-go { justify-content: center; }
.sb-tag-ok { background: #ecfdf5; color: #047857; }
.sb-tag-bad { background: #fef2f2; color: #b91c1c; }
.sb-tag .spinner { width: 9px; height: 9px; margin-right: 4px; }
.sb-vercel { display: flex; flex-direction: column; gap: 8px; padding-top: 12px; border-top: 1px solid #f3f4f6; }
.sb-live-url { display: flex; align-items: center; gap: 6px; }
.sb-vercel-actions { display: flex; gap: 6px; }

.sb-list-page { padding: 0 0 24px; }
.sb-list-intro { margin: 0 24px 16px; color: #6b7280; font-size: 13px; max-width: 720px; }
.sb-list-page .wp-alert { margin: 0 24px 16px; }
.sb-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; padding: 0 24px; }
.sb-card { display: flex; flex-direction: column; gap: 4px; text-align: left; border: 1px solid #e5e7eb; border-radius: 10px; background: #fff; padding: 14px; cursor: pointer; }
.sb-card:hover { border-color: #93c5fd; box-shadow: 0 2px 10px rgba(37, 99, 235, 0.08); }
.sb-card-name { font-weight: 600; font-size: 14px; color: #111827; }
.sb-card-site { font-size: 12px; color: #6b7280; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sb-card-meta { display: flex; align-items: center; gap: 8px; margin-top: 8px; font-size: 11px; color: #9ca3af; }
.sb-empty { margin: 24px; padding: 40px; border: 1px dashed #d1d5db; border-radius: 10px; text-align: center; color: #6b7280; font-size: 13px; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.sb-empty-title { font-weight: 600; color: #111827; margin: 6px 0 0; }
.sb-empty p { margin: 0; }
</style>
