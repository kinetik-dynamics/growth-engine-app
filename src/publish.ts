import type { PublishChannel, SitePost } from "./api";

export const CONNECTIONS_PATH = "/settings/connections_destinations";

/** The web app's Publish tab that holds this post and its actions. */
export function publishTabPath(post: SitePost) {
  // "queue" is the web app's own tab id for scheduled posts.
  const tab = isScheduledPost(post) ? "queue" : isSentPost(post) ? "sent" : post.status === "Draft" ? "drafts" : "approvals";
  return `/publish?tab=${tab}`;
}

/** A post that has left the queue: delivered or failed. A send time or platform id counts even if the status lags behind. */
export function isSentPost(post: SitePost) {
  return post.status === "Sent" || post.status === "Failed" || !!post.sentAt || !!post.platformPostId;
}

/** A post still waiting in the queue (including one being published right now). */
export function isScheduledPost(post: SitePost) {
  return (post.status === "Scheduled" || post.status === "Publishing") && !isSentPost(post);
}

/** Posts are written and edited on their idea's Write post page. */
export function editPath(post: SitePost) {
  return post.ideaId ? `/ideas/${post.ideaId}/write` : publishTabPath(post);
}

export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const FULL_DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const DEFAULT_POST_TIME = "09:00";

/** Today in this computer's timezone, as "YYYY-MM-DD". Schedules are wall-clock times. */
export function todayLocalDate() {
  return localDateFromToday(0);
}

/** A date `daysAhead` days from today in this computer's timezone, as "YYYY-MM-DD". */
export function localDateFromToday(daysAhead: number) {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function parseDateStr(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function addDays(dateStr: string, days: number) {
  const date = parseDateStr(dateStr);
  date.setUTCDate(date.getUTCDate() + days);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

export function dayOfWeek(dateStr: string) {
  return DAY_NAMES[parseDateStr(dateStr).getUTCDay()];
}

/** "Today", "Tomorrow" or "Thursday, Oct 29". */
export function friendlyDate(dateStr: string, today: string) {
  if (dateStr === today) return "Today";
  if (dateStr === addDays(today, 1)) return "Tomorrow";
  const date = parseDateStr(dateStr);
  return `${FULL_DAY_NAMES[date.getUTCDay()]}, ${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

/** The short label the web app's channel panel shows for each channel. */
export function channelLabel(channel: PublishChannel) {
  if (channel.platform === "LinkedIn") return channel.id === "linkedin_personal" ? "LinkedIn · Personal" : "LinkedIn · Company";
  if (channel.platform === "Facebook") return channel.name; // Page, Story or Reel
  if (channel.platform === "X") return "X · Account";
  return "Website";
}
