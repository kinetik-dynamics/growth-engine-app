import { ref } from "vue";

/** The site to open on the Sites page next, when another page sends the user there. */
export const openSiteId = ref<string | null>(null);
