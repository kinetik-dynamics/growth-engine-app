import type { ComposerChannel, Idea } from "./api";

/** What a post becomes. A Facebook Page's story and reels are channels of their own, told apart by their id. */
export type PostFormat = "post" | "story" | "reel";

export function formatOf(channelId: string): PostFormat {
  if (!channelId.startsWith("facebook_")) return "post";
  return channelId.endsWith("_story") ? "story" : channelId.endsWith("_reel") ? "reel" : "post";
}

/** True for a video's address in the UI and for its file name. */
export const isVideo = (source: string | null | undefined) => !!source && (source.startsWith("data:video/") || source.endsWith(".mp4"));

/** What templates are made to suit: stories and reels are vertical, a reel always moves. */
export function templatePlatform(channel: ComposerChannel) {
  const format = formatOf(channel.id);
  return format === "story" ? "Facebook Story" : format === "reel" ? "Facebook Reel" : channel.platform;
}

/** What still keeps the idea from going out on a story or reel channel. */
export function missingMedia(idea: Idea, channelIds: string[]): string[] {
  const own = (id: string) => idea.channelImages[id];
  const problems = [];
  if (channelIds.some((id) => formatOf(id) === "story" && !own(id) && !idea.imageFile)) problems.push("The Facebook story needs an image or video.");
  if (channelIds.some((id) => formatOf(id) === "reel" && !isVideo(own(id)))) problems.push("The Facebook reel needs a vertical video.");
  return problems;
}

/** Why Facebook would refuse this video, or "" when it looks fine. */
export function videoProblem(channelId: string, video: { duration: number; videoWidth: number; videoHeight: number }) {
  const [least, most] = formatOf(channelId) === "reel" ? [3, 90] : [1, 60];
  if (video.videoWidth >= video.videoHeight) return "This video isn't vertical. Facebook wants 9:16.";
  if (video.videoWidth < 540) return "This video is too small. Facebook wants at least 540 × 960.";
  if (video.duration < least || video.duration > most + 0.5) return `This video is ${Math.round(video.duration)} seconds. Facebook takes ${least} to ${most}.`;
  return "";
}
