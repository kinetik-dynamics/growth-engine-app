<script setup lang="ts">
import { onMounted, ref } from "vue";
import { openUrl } from "@tauri-apps/plugin-opener";
import { api, errorMessage, type VercelAccount, type VercelStatus } from "../api";
import Icon from "./Icon.vue";

const emit = defineEmits<{ status: [status: VercelStatus] }>();

const status = ref<VercelStatus | null>(null);
const token = ref("");
const showToken = ref(false);
const account = ref<VercelAccount | null>(null);
/** "" deploys to the personal account. */
const teamId = ref("");
const busy = ref<"" | "checking" | "saving" | "removing">("");
const error = ref("");
const notice = ref("");

function apply(next: VercelStatus) {
  status.value = next;
  teamId.value = next.teamId ?? "";
  token.value = "";
  emit("status", next);
}

onMounted(async () => {
  try {
    apply(await api.getVercel());
    // Load the team list for the saved token, so the team can be changed.
    if (status.value?.configured) account.value = await api.checkVercelToken(null).catch(() => null);
  } catch (caught) {
    error.value = errorMessage(caught);
  }
});

async function run(kind: "checking" | "saving" | "removing", action: () => Promise<void>) {
  error.value = notice.value = "";
  busy.value = kind;
  try {
    await action();
  } catch (caught) {
    error.value = errorMessage(caught);
  } finally {
    busy.value = "";
  }
}

const check = () =>
  run("checking", async () => {
    account.value = await api.checkVercelToken(token.value.trim() || null);
    notice.value = `The token works. It belongs to ${account.value.username}.`;
  });

const save = () =>
  run("saving", async () => {
    apply(await api.saveVercel(token.value.trim() || null, teamId.value || null));
    notice.value = "Saved. Sites can now deploy to Vercel.";
  });

const remove = () =>
  run("removing", async () => {
    apply(await api.removeVercel());
    account.value = null;
    notice.value = "The Vercel token was removed.";
  });
</script>

<template>
  <div class="pub-section st-narrow">
    <div class="pub-section-head st-section-head">
      <div>
        <h2>Vercel</h2>
        <p>Deploys lead sites from their GitHub repository. After the first deploy, Vercel redeploys by itself on every push.</p>
      </div>
    </div>

    <div v-if="!status && !error" class="skeleton" style="height: 240px"></div>

    <div v-else class="st-card">
      <div class="st-card-head">
        <div class="st-card-title">
          <span class="st-card-icon" :class="{ info: status?.configured }"><Icon name="upload" :size="16" /></span>
          <div class="st-card-meta">
            <div class="st-card-name">
              <span>{{ status?.configured ? `Connected as ${status.username}` : "No Vercel token yet" }}</span>
              <span class="st-pill" :class="status?.configured ? 'ok' : 'off'">
                <span class="st-dot" :class="status?.configured ? 'ok' : 'off'"></span>
                {{ status?.configured ? "Connected" : "Not set" }}
              </span>
            </div>
            <div class="st-card-path">
              {{ status?.configured ? `Deploys to ${status.teamName ?? "the personal account"} · token ${status.tokenHint}` : "Without it, sites can only go to GitHub." }}
            </div>
          </div>
        </div>
      </div>

      <div class="ia-form">
        <label class="ia-field">
          <span class="st-label">Token</span>
          <span class="ia-key">
            <input
              v-model="token"
              class="sk-name"
              :type="showToken ? 'text' : 'password'"
              autocomplete="off"
              spellcheck="false"
              :placeholder="status?.configured ? `Saved (${status.tokenHint}). Paste a new token to replace it.` : 'Paste your Vercel token'"
            />
            <button type="button" class="ia-eye" :aria-label="showToken ? 'Hide token' : 'Show token'" @click="showToken = !showToken">
              <Icon :name="showToken ? 'eyeOff' : 'eye'" :size="14" />
            </button>
          </span>
          <span class="st-hint">
            Make one at
            <button type="button" class="vc-link" @click="openUrl('https://vercel.com/account/tokens')">vercel.com/account/tokens</button>.
            It is stored only on this computer.
          </span>
        </label>

        <label v-if="account" class="ia-field">
          <span class="st-label">Deploy to</span>
          <select v-model="teamId" class="sk-name">
            <option value="">{{ account.username }} (personal account)</option>
            <option v-for="team in account.teams" :key="team.id" :value="team.id">{{ team.name }} (team)</option>
          </select>
        </label>

        <div class="st-hint vc-note">
          <Icon name="alertCircle" :size="13" />
          <span>
            Vercel also needs its GitHub App with access to the sites' repositories ("All repositories", or each new one under "Only select repositories"):
            <button type="button" class="vc-link" @click="openUrl('https://github.com/apps/vercel/installations/new')">github.com/apps/vercel</button>.
          </span>
        </div>
      </div>

      <div class="st-card-foot ia-foot">
        <button v-if="status?.configured" class="st-btn sk-danger" :disabled="busy !== ''" @click="remove">
          <Icon name="trash" :size="14" /> Remove token
        </button>
        <span v-else></span>
        <span class="vc-actions">
          <button class="st-btn" :disabled="busy !== '' || (!token.trim() && !status?.configured)" @click="check">
            <span v-if="busy === 'checking'" class="spinner"></span>
            {{ busy === "checking" ? "Checking…" : "Check token" }}
          </button>
          <button class="btn btn-primary btn-sm" :disabled="busy !== '' || (!token.trim() && !status?.configured)" @click="save">
            <span v-if="busy === 'saving'" class="spinner"></span>
            {{ busy === "saving" ? "Saving…" : "Save" }}
          </button>
        </span>
      </div>
    </div>

    <div v-if="error" class="alert alert-error" role="alert">{{ error }}</div>
    <div v-if="notice" class="alert alert-success" role="status">{{ notice }}</div>
  </div>
</template>

<style scoped>
.vc-link { border: 0; background: none; padding: 0; color: #2563eb; cursor: pointer; font: inherit; }
.vc-note { display: flex; gap: 6px; align-items: flex-start; }
.vc-actions { display: inline-flex; gap: 6px; }
</style>
