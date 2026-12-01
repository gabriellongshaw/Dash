import { dayKey } from './quests.js';

export const STREAK_CYCLE = [10, 15, 25, 35, 50, 75, 150];
export const WEEK_BONUS = 10;
export const MAX_WEEK_BONUS = 100;

const DAY = 86400000;

export const emptyStreak = () => ({ count: 0, last: '', best: 0 });

const validDay = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const whole = v => (Number.isFinite(v) && v > 0 ? Math.min(100000, Math.floor(v)) : 0);

export function cleanStreak(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const count = whole(src.count);
  return { count, last: validDay(src.last) ? src.last : '', best: Math.max(count, whole(src.best)) };
}

export const yesterdayKey = (now = new Date()) => dayKey(new Date(now.getTime() - DAY));

export function rewardFor(day) {
  const n = Math.max(1, whole(day));
  const weeks = Math.floor((n - 1) / 7);
  return STREAK_CYCLE[(n - 1) % 7] + Math.min(MAX_WEEK_BONUS, weeks * WEEK_BONUS);
}

export function streakStatus(streak, now = new Date()) {
  const today = dayKey(now);
  if (streak.last === today) return { canClaim: false, day: streak.count, reward: 0, broken: false };
  const continues = streak.last === yesterdayKey(now);
  const day = continues ? streak.count + 1 : 1;
  return { canClaim: true, day, reward: rewardFor(day), broken: !continues && streak.count > 0 };
}

export function claimStreak(streak, now = new Date()) {
  const status = streakStatus(streak, now);
  if (!status.canClaim) return { streak, reward: 0, claimed: false };
  const count = status.day;
  return { streak: { count, last: dayKey(now), best: Math.max(streak.best, count) }, reward: status.reward, claimed: true };
}