<script setup lang="ts">
import { onMounted, ref } from "vue";
import { api, errorMessage, TARGET_HAS_DATABASE, type Backup, type DataLocation, type DataMoveMode } from "../api";
import Icon from "./Icon.vue";

const emit = defineEmits<{ location: [location: DataLocation] }>();

const location = ref<DataLocation | null>(null);
const busy = ref<"" | "moving" | "opening">("");
const error = ref("");
const notice = ref("");
/** A picked folder that already holds a database, waiting for the user to choose. */
const conflict = ref<string | null>(null);

function apply(next: DataLocation) {
  location.value = next;
  emit("location", next);
}

/* Backups: automatic once a day, kept in <data folder>/backups */
const backups = ref<Backup[] | null>(null);
const backupBusy = ref("");
const confirmingRestore = ref<string | null>(null);
const SHOWN_BACKUPS = 8;

async function loadBackups() {
  try {
    backups.value = await api.listBackups();
  } catch {
    backups.value = [];
  }
}

async function backupNow() {
  error.value = notice.value = "";
  backupBusy.value = "now";
  try {
    await api.backupNow();
    await loadBackups();
    notice.value = "Backed up. The copy is in the backups folder.";
  } catch (caught) {
    error.value = errorMessage(caught);
  } finally {
    backupBusy.value = "";
  }
}

async function restore(file: string) {
  error.value = notice.value = "";
  confirmingRestore.value = null;
  backupBusy.value = file;
  try {
    await api.restoreBackup(file);
    // Every page should show the restored data.
    window.location.reload();
  } catch (caught) {
    error.value = errorMessage(caught);
    backupBusy.value = "";
  }
}

async function openFolder(kind: "backups" | "prompts") {
  error.value = "";
  try {
    await (kind === "backups" ? api.openBackupsFolder() : api.openPromptsFolder());
  } catch (caught) {
    error.value = errorMessage(caught);
  }
}

function when(ms: number) {
  return new Date(ms).toLocaleString();
}

function size(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

onMounted(async () => {
  loadBackups();
  try {
    apply(await api.getDataLocation());
  } catch (caught) {
    error.value = errorMessage(caught);
  }
});

async function moveTo(path: string, mode: DataMoveMode) {
  const previous = location.value;
  error.value = notice.value = "";
  conflict.value = null;
  busy.value = "moving";
  try {
    const next = await api.changeDataLocation(path, mode);
    if (mode === "useExisting") {
      // A different database: reload so every page shows its data.
      window.location.reload();
      return;
    }
    apply(next);
    notice.value =
      previous && previous.reachable && previous.path !== next.path
        ? `Your data is now in ${next.path}. The old copy in ${previous.path} was kept as a backup; delete it when you no longer need it.`
        : `Your data is now in ${next.path}.`;
  } catch (caught) {
    const message = errorMessage(caught);
    if (message === TARGET_HAS_DATABASE) conflict.value = path;
    else error.value = message;
  } finally {
    busy.value = "";
  }
}

async function choose() {
  error.value = notice.value = "";
  try {
    const path = await api.pickDataFolder();
    if (!path) return;
    // When the current folder is gone there is nothing to copy: point at the picked one.
    await moveTo(path, location.value?.reachable === false ? "useExisting" : "copy");
  } catch (caught) {
    error.value = errorMessage(caught);
  }
}

async function open() {
  error.value = "";
  busy.value = "opening";
  try {
    await api.openDataFolder();
  } catch (caught) {
    error.value = errorMessage(caught);
  } finally {
    busy.value = "";
  }
}
</script>

<template>
  <div class="pub-section st-narrow">
    <div class="pub-section-head st-section-head">
      <div>
        <h2>Data folder</h2>
        <p>
          Everything you save in the app (skills, prompts, the image API, channel and Vercel tokens, ideas and lead
          sites) is kept on this computer in one SQLite database (growth-engine.db), with cover images and site
          projects next to it. Keep it on another drive, like D:, so it survives a Windows reinstall.
        </p>
      </div>
    </div>

    <div v-if="!location && !error" class="skeleton" style="height: 180px"></div>

    <div v-else-if="location" class="st-card">
      <div class="st-card-head">
        <div class="st-card-title">
          <span class="st-card-icon" :class="{ info: !location.isDefault && location.reachable }"><Icon name="server" :size="16" /></span>
          <div class="st-card-meta">
            <div class="st-card-name">
              <span>{{ location.isDefault ? "App data folder" : "Your folder" }}</span>
              <span class="st-pill" :class="location.reachable ? (location.isDefault ? 'off' : 'ok') : 'warn'">
                <span class="st-dot" :class="location.reachable ? (location.isDefault ? 'off' : 'ok') : 'warn'"></span>
                {{ !location.reachable ? "Not found" : location.isDefault ? "Default" : "Moved" }}
              </span>
            </div>
            <div class="st-card-path" :title="location.path">{{ location.path }}</div>
          </div>
        </div>
        <button class="st-btn" :disabled="busy !== '' || !location.reachable" @click="open">
          <Icon name="share" :size="12" /> Open
        </button>
      </div>

      <div v-if="!location.reachable" class="alert alert-error" role="alert">
        This folder can't be found. Connect the drive it is on, or choose the folder where growth-engine.db is now.
      </div>

      <div v-if="conflict" class="st-notes">
        <span class="st-label">{{ conflict }} already has a database</span>
        <p>Use the data that is already there, or replace it with the data this app uses now?</p>
        <div class="df-actions">
          <button class="st-btn" :disabled="busy !== ''" @click="moveTo(conflict, 'useExisting')">Use the data there</button>
          <button class="st-btn sk-danger" :disabled="busy !== ''" @click="moveTo(conflict, 'replace')">Replace it</button>
          <button class="st-btn" :disabled="busy !== ''" @click="conflict = null">Cancel</button>
        </div>
      </div>

      <div class="st-card-foot ia-foot">
        <button
          v-if="!location.isDefault"
          class="st-btn"
          :disabled="busy !== ''"
          :title="location.defaultPath"
          @click="moveTo(location.defaultPath, location.reachable ? 'copy' : 'useExisting')"
        >
          Move back to the default folder
        </button>
        <span v-else></span>
        <button class="btn btn-primary btn-sm" :disabled="busy !== ''" @click="choose">
          <span v-if="busy === 'moving'" class="spinner"></span>
          {{ busy === "moving" ? "Copying…" : "Change folder…" }}
        </button>
      </div>
      <span class="st-hint df-hint">
        Changing the folder copies the data there and keeps the old copy as a backup. Don't change it while a plan
        or research is running.
      </span>
    </div>

    <div v-if="location?.reachable" class="st-card">
      <div class="st-card-head">
        <div class="st-card-title">
          <span class="st-card-icon info"><Icon name="history" :size="16" /></span>
          <div class="st-card-meta">
            <div class="st-card-name"><span>Backups and prompt copies</span></div>
            <div class="st-card-path">
              The database is backed up automatically once a day (the newest 30 are kept). Every skill and prompt is also kept as a
              readable .md file in the prompts folder, rewritten after each change.
            </div>
          </div>
        </div>
      </div>

      <div v-if="backups === null" class="skeleton" style="height: 80px"></div>
      <p v-else-if="!backups.length" class="st-hint">No backups yet. The first one is made when the app starts.</p>
      <ul v-else class="df-backups">
        <li v-for="backup in backups.slice(0, SHOWN_BACKUPS)" :key="backup.file">
          <span class="df-backup-when">{{ when(backup.createdAt) }}</span>
          <span class="st-hint">{{ size(backup.size) }}</span>
          <template v-if="confirmingRestore === backup.file">
            <span class="st-hint">Replace the current data with this backup? (The current data is backed up first.)</span>
            <button class="st-btn sk-danger" :disabled="backupBusy !== ''" @click="restore(backup.file)">Restore</button>
            <button class="st-btn" @click="confirmingRestore = null">Cancel</button>
          </template>
          <button v-else class="st-btn" :disabled="backupBusy !== ''" @click="confirmingRestore = backup.file">
            <span v-if="backupBusy === backup.file" class="spinner"></span>
            Restore
          </button>
        </li>
      </ul>
      <p v-if="backups && backups.length > SHOWN_BACKUPS" class="st-hint">{{ backups.length - SHOWN_BACKUPS }} older backups are in the backups folder.</p>

      <div class="st-card-foot ia-foot">
        <span class="df-actions">
          <button class="st-btn" @click="openFolder('backups')"><Icon name="folder" :size="13" /> Backups folder</button>
          <button class="st-btn" @click="openFolder('prompts')"><Icon name="fileText" :size="13" /> Prompt copies</button>
        </span>
        <button class="btn btn-primary btn-sm" :disabled="backupBusy !== ''" @click="backupNow">
          <span v-if="backupBusy === 'now'" class="spinner"></span>
          {{ backupBusy === "now" ? "Backing up…" : "Back up now" }}
        </button>
      </div>
    </div>

    <div v-if="error" class="alert alert-error" role="alert">{{ error }}</div>
    <div v-if="notice" class="alert alert-success" role="status">{{ notice }}</div>
  </div>
</template>

<style scoped>
.df-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 8px;
}
.df-backups {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}
.df-backups li {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 8px 0;
  border-top: 1px solid #f3f4f6;
}
.df-backup-when {
  flex: 1;
  font-size: 13px;
  color: #111827;
}
.df-hint {
  display: block;
  margin-top: 10px;
}
</style>
