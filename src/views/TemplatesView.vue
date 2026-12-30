<script setup lang="ts">
import ReactIsland from "../components/ReactIsland.vue";

const nothing = {};
</script>

<template>
  <div class="tv">
    <ReactIsland name="TemplatesPage" :with="nothing">
      <div class="tv-loading" aria-busy="true"><div v-for="n in 8" :key="n" class="skeleton"></div></div>
    </ReactIsland>
  </div>
</template>
