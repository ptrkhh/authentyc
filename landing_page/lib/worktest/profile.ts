/** Limits and choices shared by the work-test page and its API routes. */

export const MAX_CODE_CHARS = 50_000;
export const VOICE_SECONDS = { min: 20, max: 180 };
export const MAX_AUDIO_BYTES = 3 * 1024 * 1024;
export const AUDIO_TYPES: Record<string, string> = { 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a' };

/** A nickname on the public leaderboard. */
export const NICKNAME = /^[A-Za-z0-9_-]{3,20}$/;

export const EXPERIENCE = {
  '0-1': 'Less than 1 year',
  '1-3': '1 to 3 years',
  '3-5': '3 to 5 years',
  '5+': 'More than 5 years',
};

export const AVAILABILITY = {
  full_time: 'Full time',
  part_time: 'Part time',
};

/** https://github.com/<user> from a profile URL or a bare username, or null if it is neither. */
export function githubUrl(value: string): string | null {
  const user = value.trim().match(/^(?:(?:https?:\/\/)?(?:www\.)?github\.com\/)?@?([A-Za-z0-9-]{1,39})\/?$/i)?.[1];
  return user ? `https://github.com/${user}` : null;
}
