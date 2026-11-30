<script setup lang="ts">
import { onMounted, ref } from "vue";
import { api, errorMessage, TARGET_HAS_DATABASE, type DataLocation, type DataMoveMode } from "../api";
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

onMounted(async () => {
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
          Skills, prompts, the image API, channel tokens and your ideas are saved in one SQLite database
          (growth-engine.db), with cover images next to it. Keep it on another drive, like D:, so it survives a
          Windows reinstall.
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
.df-hint {
  display: block;
  margin-top: 10px;
}
</style>
