import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { findItem } from '../assets/js/core/cosmetics.js';
import { distanceAt } from '../assets/js/core/difficulty.js';
import { cleanPrivacy, defaultPrivacy } from '../assets/js/core/privacy.js';
import { createSocial, pickPhoto, profileFixups } from '../server/social.js';
import { createAnnouncements } from '../server/announcements.js';
import { createPolls, isAdmin } from '../server/polls.js';
import { MAX_MULT, POWERUP_IDS, cleanLevels, durationOf, emptyLevels, pickupCap, upgradeCost } from '../assets/js/core/powerups.js';
import { applyLife, cleanLife, cleanUnlocked, emptyLife, findAchievement, newlyUnlocked } from '../assets/js/core/achievements.js';
import { claimStreak, cleanStreak, emptyStreak } from '../assets/js/core/streak.js';
import { allQuests, applyRun, cleanQuests, freshQuests, isClaimed, markClaimed, progressOf, rollQuests, weekBoardScore } from '../assets/js/core/quests.js';

const ORIGINS = ['https://gabriellongshaw.co.uk', 'https://www.gabriellongshaw.co.uk'];
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || '';
const RELEASE_SECRET = process.env.RELEASE_SECRET || '';
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const PX_PER_METER = 30;
const LEAD_SECONDS = 4;
const SPEED_SLACK = 1.12;
const MIN_RUN_SECONDS = 2;
const MAX_RUN_SECONDS = 3600;
const COINS_BASE = 10;
const COINS_PER_METER = 0.4;
const DODGED_BASE = 5;
const DODGED_PER_METER = 0.2;
const ACTIONS_BASE = 6;
const ACTIONS_PER_SECOND = 6;
const MAGNET_COIN_SLACK = 1.35;

const PHOTO_MODES = ['google', 'custom', 'none'];

const ANON_ACTIONS = new Set(['syncProfile', 'startRun', 'submitRun', 'doubleCoins', 'claimQuest', 'buyItem', 'upgradePowerup', 'claimLogin', 'viewProfile', 'listPosts', 'listReplies', 'listAnnouncements']);

const DEFAULT_OWNED = ['skin:emerald', 'hat:none', 'char:bot', 'world:skyline'];

class Fail extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

const whole = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);

const cleanWeekThird = v => ({
  week: v && typeof v.week === 'string' && /^\d{4}-W\d{2}$/.test(v.week) ? v.week : '',
  score: v ? whole(v.score) : 0
});

const MODES = ['side', 'third'];

const defaults = () => ({
  coins: 0,
  best: 0,
  vBest: 0,
  bestThird: 0,
  weekThird: { week: '', score: 0 },
  runs: 0,
  owned: [...DEFAULT_OWNED],
  equipped: { skin: 'skin:emerald', hat: 'hat:none', char: 'char:bot', world: 'world:skyline' },
  quests: freshQuests(),
  powerups: emptyLevels(),
  life: emptyLife(),
  achievements: [],
  streak: emptyStreak(),
  publicBoard: true,
  lastRun: 0,
  username: null,
  usernameAt: 0,
  displayName: null,
  searchable: true,
  photoMode: 'google',
  photoData: null,
  privacy: defaultPrivacy()
});

function sanitize(raw) {
  const base = defaults();
  const data = raw && typeof raw === 'object' ? raw : {};
  const owned = new Set(base.owned);
  if (Array.isArray(data.owned)) data.owned.forEach(id => typeof id === 'string' && findItem(id) && owned.add(id));
  const equipped = { ...base.equipped };
  const eq = data.equipped || {};
  for (const kind of Object.keys(equipped)) {
    const id = eq[kind];
    if (typeof id === 'string' && owned.has(id) && id.split(':')[0] === kind) equipped[kind] = id;
  }
  return {
    coins: whole(data.coins),
    best: whole(data.best),
    vBest: whole(data.vBest),
    bestThird: whole(data.bestThird),
    weekThird: cleanWeekThird(data.weekThird),
    runs: whole(data.runs),
    owned: [...owned],
    equipped,
    quests: cleanQuests(data.quests),
    powerups: cleanLevels(data.powerups),
    life: cleanLife(data.life),
    achievements: cleanUnlocked(data.achievements),
    streak: cleanStreak(data.streak),
    publicBoard: data.publicBoard !== false,
    lastRun: whole(data.lastRun),
    lastCoins: whole(data.lastCoins),
    bonusRun: whole(data.bonusRun),
    username: typeof data.username === 'string' ? data.username.toLowerCase() : null,
    usernameAt: whole(data.usernameAt),
    displayName: typeof data.displayName === 'string' && data.displayName ? data.displayName : null,
    searchable: data.searchable !== false,
    photoMode: PHOTO_MODES.includes(data.photoMode) ? data.photoMode : data.photoOn === false ? 'none' : 'google',
    photoData: typeof data.photoData === 'string' && data.photoData ? data.photoData : null,
    privacy: cleanPrivacy(data.privacy)
  };
}

const view = p => ({
  coins: p.coins,
  best: p.best,
  bestThird: p.bestThird,
  weekThird: p.weekThird,
  runs: p.runs,
  owned: p.owned,
  equipped: p.equipped,
  quests: p.quests,
  powerups: p.powerups,
  life: p.life,
  achievements: p.achievements,
  streak: p.streak,
  publicBoard: p.publicBoard,
  username: p.username,
  displayName: p.displayName,
  searchable: p.searchable,
  photoMode: p.photoMode,
  photoData: p.photoData,
  privacy: p.privacy
});

const cleanPhoto = v => {
  try {
    return typeof v === 'string' && new URL(v).protocol === 'https:' ? v : null;
  } catch {
    return null;
  }
};

export function maxMeters(seconds) {
  return Math.floor(distanceAt(seconds) / PX_PER_METER);
}

const EXTRA_FIELDS = ['bonus', 'noJump', 'noSlide', 'droneSlides', 'lanes', 'airCoins', 'shieldSaves'];

export function cleanRun(data) {
  const src = data && typeof data === 'object' ? data : {};
  const read = v => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : null);
  const run = {
    meters: read(src.meters),
    coins: read(src.coins),
    jumps: read(src.jumps),
    doubles: read(src.doubles),
    slides: read(src.slides),
    dodged: read(src.dodged)
  };
  if (Object.values(run).some(v => v === null)) return null;
  for (const key of EXTRA_FIELDS) {
    const value = src[key] === undefined ? 0 : read(src[key]);
    if (value === null) return null;
    run[key] = value;
  }
  const picked = src.picked && typeof src.picked === 'object' ? src.picked : {};
  run.picked = {};
  for (const id of POWERUP_IDS) {
    const value = picked[id] === undefined ? 0 : read(picked[id]);
    if (value === null) return null;
    run.picked[id] = value;
  }
  run.pickups = POWERUP_IDS.reduce((sum, id) => sum + run.picked[id], 0);
  const mult = src.maxMult === undefined ? 1 : read(src.maxMult);
  if (mult === null) return null;
  run.maxMult = Math.max(1, mult);
  run.mode = MODES.includes(src.mode) ? src.mode : 'side';
  return run;
}

export const runScore = run => run.meters + run.coins * 5 + run.bonus;

export function checkRun(run, elapsed, levels = emptyLevels()) {
  if (elapsed < MIN_RUN_SECONDS) return 'too-short';
  if (elapsed > MAX_RUN_SECONDS) return 'too-long';
  const seconds = elapsed + LEAD_SECONDS;
  if (run.meters > Math.floor(maxMeters(seconds) * SPEED_SLACK) + 1) return 'distance';
  const coinCap = (COINS_BASE + run.meters * COINS_PER_METER) * (run.picked.magnet > 0 ? MAGNET_COIN_SLACK : 1);
  if (run.coins > coinCap) return 'coins';
  if (run.dodged > DODGED_BASE + run.meters * DODGED_PER_METER) return 'dodged';
  const actions = ACTIONS_BASE + seconds * ACTIONS_PER_SECOND;
  if (run.jumps > actions || run.slides > actions) return 'actions';
  if (run.doubles > run.jumps) return 'doubles';
  const powerups = checkPowerups(run, seconds, levels);
  if (powerups) return powerups;
  if (run.noJump > run.meters || run.noSlide > run.meters) return 'streaks';
  if (run.droneSlides > run.dodged || run.airCoins > run.coins) return 'counts';
  if (run.lanes > actions || (run.mode !== 'third' && run.lanes > 0)) return 'lanes';
  return null;
}

function checkPowerups(run, seconds, levels) {
  if (run.pickups > pickupCap(run.meters)) return 'pickups';
  if (run.shieldSaves > run.picked.shield) return 'shield';
  const boosts = run.picked.multiplier;
  if (run.maxMult > 1 && (!boosts || run.maxMult > Math.min(MAX_MULT, 1 + boosts))) return 'multiplier';
  if (run.bonus > 0) {
    if (!boosts) return 'bonus';
    const live = Math.min(1, (boosts * durationOf('multiplier', levels.multiplier)) / seconds);
    const allowed = Math.floor((run.meters + run.coins * 5) * (Math.max(2, run.maxMult) - 1) * live * 1.05) + 1;
    if (run.bonus > allowed) return 'bonus';
  }
  return null;
}

const shortName = full => {
  const parts = typeof full === 'string' ? full.replace(/[\u0000-\u001f\u007f]/g, '').trim().split(/\s+/).filter(Boolean) : [];
  if (!parts.length) return 'Player';
  const first = parts[0].slice(0, 16);
  return parts.length === 1 ? first : `${first} ${[...parts[parts.length - 1]][0].toUpperCase()}.`;
};

export function createApi({ db, verify, secret, now = () => Date.now(), adminEmail = ADMIN_EMAIL, releaseSecret = RELEASE_SECRET }) {
  const profileRef = uid => db.doc(`dashProfiles/${uid}`);
  const allTimeRef = uid => db.doc(`dashBoard/${uid}`);
  const weekRef = (week, uid) => db.doc(`dashWeeks/${week}/entries/${uid}`);
  const allTimeThirdRef = uid => db.doc(`dashBoardThird/${uid}`);
  const weekThirdRef = (week, uid) => db.doc(`dashWeeksThird/${week}/entries/${uid}`);
  const entry = (name, score, photo) => ({ name: shortName(name), score, photo, updatedAt: FieldValue.serverTimestamp() });
  const boardPhoto = (user, profile) => (profile.privacy.photo === 'public' ? pickPhoto({ photoMode: profile.photoMode, photoData: profile.photoData, photo: cleanPhoto(user.photo) }) : null);

  const sign = (uid, started) => createHmac('sha256', secret()).update(`${uid}.${started}`).digest('hex');

  function readToken(uid, token) {
    const parts = typeof token === 'string' ? token.split('.') : [];
    if (parts.length !== 3 || parts[0] !== uid) return null;
    const started = Number(parts[1]);
    if (!Number.isSafeInteger(started) || started > now() + 1000) return null;
    const want = Buffer.from(sign(uid, started));
    const got = Buffer.from(parts[2]);
    if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
    return started;
  }

  async function load(tx, uid) {
    const snap = await tx.get(profileRef(uid));
    if (!snap.exists) throw new Fail(409, 'no-profile');
    return sanitize(snap.data());
  }

  async function publish(user, profile) {
    if (user.anon || !profile.publicBoard) return true;
    const week = rollQuests(profile.quests);
    const photo = boardPhoto(user, profile);
    const writes = [];
    if (profile.vBest > 0) writes.push(allTimeRef(user.uid).set(entry(profile.username || user.name, profile.vBest, photo)));
    const weekScore = weekBoardScore(week, profile.vBest);
    if (weekScore > 0) writes.push(weekRef(week.week, user.uid).set(entry(profile.username || user.name, weekScore, photo)));
    const name = profile.username || user.name;
    if (profile.bestThird > 0) writes.push(allTimeThirdRef(user.uid).set(entry(name, profile.bestThird, photo)));
    const thirdWeek = profile.weekThird.week === week.week ? profile.weekThird.score : 0;
    if (thirdWeek > 0) writes.push(weekThirdRef(week.week, user.uid).set(entry(name, thirdWeek, photo)));
    const results = await Promise.allSettled(writes);
    results.forEach(result => result.status === 'rejected' && console.error('board write failed', result.reason));
    return results.every(result => result.status === 'fulfilled');
  }

  function award(profile) {
    const fresh = newlyUnlocked(profile.life, profile.achievements);
    if (!fresh.length) return { profile, unlocked: [] };
    const coins = fresh.reduce((sum, a) => sum + a.reward, 0);
    return {
      profile: { ...profile, coins: profile.coins + coins, achievements: [...profile.achievements, ...fresh.map(a => a.id)] },
      unlocked: fresh.map(a => a.id)
    };
  }

  const social = createSocial({ db, profileRef, load, sanitize, view, Fail, publish, now });

  const republish = run => async (user, body) => {
    const out = await run(user, body);
    const profile = await db.runTransaction(tx => load(tx, user.uid));
    await publish(user, profile);
    return out;
  };

  const polls = createPolls({ db, load, Fail, now });
  const { publishRelease, removeReleases, ...announcements } = createAnnouncements({ db, Fail, now });

  const actions = {
    ...social,
    ...polls,
    ...announcements,
    setPhoto: republish(social.setPhoto),
    setPrivacy: republish(social.setPrivacy),

    async syncProfile(user) {
      const profile = await db.runTransaction(async tx => {
        const ref = profileRef(user.uid);
        const snap = await tx.get(ref);
        const raw = snap.exists ? snap.data() : null;
        const current = sanitize(raw);
        const photo = cleanPhoto(user.photo);
        const fix = profileFixups(raw, photo);
        if (raw && raw.imported === true) {
          if (raw.legacyTrusted === true) {
            if (Object.keys(fix).length) tx.update(ref, fix);
            return current;
          }
          const vBest = Math.max(current.vBest, current.best);
          tx.update(ref, { vBest, legacyTrusted: true, ...fix, updatedAt: FieldValue.serverTimestamp() });
          return { ...current, vBest };
        }
        const next = { ...current, vBest: raw ? Math.max(current.vBest, current.best) : current.vBest };
        const data = { ...next, imported: true, legacyTrusted: true, name: shortName(user.name), photo, ...fix, updatedAt: FieldValue.serverTimestamp() };
        if (snap.exists) tx.update(ref, data);
        else tx.set(ref, data);
        return next;
      });
      await publish(user, profile);
      return { profile: view(profile) };
    },

    async startRun(user) {
      const started = now();
      return { runId: `${user.uid}.${started}.${sign(user.uid, started)}` };
    },

    async submitRun(user, body) {
      const run = cleanRun(body);
      const started = readToken(user.uid, body.runId);
      if (!run || !started) throw new Fail(400, 'run');
      let unlocked = [];
      const out = await db.runTransaction(async tx => {
        unlocked = [];
        const profile = await load(tx, user.uid);
        if (started <= profile.lastRun) {
          console.warn('run rejected replay', user.uid);
          return { profile, rejected: 'replay', again: started === profile.lastRun };
        }
        const problem = checkRun(run, (now() - started) / 1000, profile.powerups);
        const base = { lastRun: started, lastCoins: 0, updatedAt: FieldValue.serverTimestamp() };
        if (problem) {
          console.warn('run rejected', problem, JSON.stringify({ ...run, seconds: (now() - started) / 1000 }));
          tx.update(profileRef(user.uid), base);
          return { profile, rejected: problem };
        }
        const score = runScore(run);
        const third = run.mode === 'third';
        const quests = applyRun(profile.quests, { ...run, score: third ? 0 : score });
        const weekNow = quests.week;
        const earned = award({ ...profile, life: applyLife(profile.life, run, run.mode) });
        const next = {
          ...earned.profile,
          coins: earned.profile.coins + run.coins,
          runs: profile.runs + 1,
          best: third ? profile.best : Math.max(profile.best, score),
          vBest: third ? profile.vBest : Math.max(profile.vBest, score),
          bestThird: third ? Math.max(profile.bestThird, score) : profile.bestThird,
          weekThird: third
            ? { week: weekNow, score: Math.max(profile.weekThird.week === weekNow ? profile.weekThird.score : 0, score) }
            : profile.weekThird,
          quests
        };
        unlocked = earned.unlocked;
        tx.update(profileRef(user.uid), {
          coins: next.coins,
          life: next.life,
          achievements: next.achievements,
          runs: next.runs,
          best: next.best,
          vBest: next.vBest,
          bestThird: next.bestThird,
          weekThird: next.weekThird,
          quests,
          ...base,
          lastCoins: run.coins
        });
        return { profile: next, rejected: null };
      });
      if ((!out.rejected || out.again) && !(await publish(user, out.profile))) throw new Fail(503, 'board');
      return { rejected: out.rejected, unlocked, profile: view(out.profile) };
    },

    async doubleCoins(user, body) {
      const started = readToken(user.uid, body.runId);
      if (!started) throw new Fail(400, 'run');
      return db.runTransaction(async tx => {
        const profile = await load(tx, user.uid);
        if (profile.lastRun !== started || profile.bonusRun === started || profile.lastCoins < 1) throw new Fail(409, 'bonus');
        const next = { ...profile, coins: profile.coins + profile.lastCoins, bonusRun: started };
        tx.update(profileRef(user.uid), { coins: next.coins, bonusRun: started, updatedAt: FieldValue.serverTimestamp() });
        return { coins: profile.lastCoins, profile: view(next) };
      });
    },

    async claimQuest(user, body) {
      if (typeof body.id !== 'string') throw new Fail(400, 'id');
      return db.runTransaction(async tx => {
        const profile = await load(tx, user.uid);
        const quest = allQuests(profile.quests).find(item => item.id === body.id);
        if (!quest) throw new Fail(404, 'unknown');
        if (isClaimed(profile.quests, quest)) return { reward: 0, profile: view(profile) };
        if (progressOf(profile.quests, quest) < quest.target) throw new Fail(409, 'progress');
        const next = { ...profile, coins: profile.coins + quest.reward, quests: markClaimed(profile.quests, quest) };
        tx.update(profileRef(user.uid), { coins: next.coins, quests: next.quests, updatedAt: FieldValue.serverTimestamp() });
        return { reward: quest.reward, profile: view(next) };
      });
    },

    async buyItem(user, body) {
      const item = typeof body.id === 'string' ? findItem(body.id) : null;
      if (!item) throw new Fail(404, 'unknown');
      return db.runTransaction(async tx => {
        const profile = await load(tx, user.uid);
        if (profile.owned.includes(item.id)) return { profile: view(profile) };
        if (profile.coins < item.price) throw new Fail(409, 'coins');
        const next = { ...profile, coins: profile.coins - item.price, owned: [...profile.owned, item.id] };
        tx.update(profileRef(user.uid), { coins: next.coins, owned: next.owned, updatedAt: FieldValue.serverTimestamp() });
        return { profile: view(next) };
      });
    },

    async upgradePowerup(user, body) {
      const id = typeof body.id === 'string' ? body.id : '';
      if (!POWERUP_IDS.includes(id)) throw new Fail(404, 'unknown');
      return db.runTransaction(async tx => {
        const profile = await load(tx, user.uid);
        const level = profile.powerups[id];
        const cost = upgradeCost(level);
        if (cost === null) throw new Fail(409, 'max');
        if (Number.isInteger(body.to) && body.to !== level + 1) return { profile: view(profile) };
        if (profile.coins < cost) throw new Fail(409, 'coins');
        const next = { ...profile, coins: profile.coins - cost, powerups: { ...profile.powerups, [id]: level + 1 } };
        tx.update(profileRef(user.uid), { coins: next.coins, powerups: next.powerups, updatedAt: FieldValue.serverTimestamp() });
        return { cost, profile: view(next) };
      });
    },

    async claimLogin(user) {
      return db.runTransaction(async tx => {
        const profile = await load(tx, user.uid);
        const result = claimStreak(profile.streak, new Date(now()));
        if (!result.claimed) return { reward: 0, unlocked: [], profile: view(profile) };
        const life = { ...profile.life, bestStreak: Math.max(profile.life.bestStreak, result.streak.best) };
        const earned = award({ ...profile, life, streak: result.streak });
        const next = { ...earned.profile, coins: earned.profile.coins + result.reward };
        tx.update(profileRef(user.uid), {
          coins: next.coins,
          streak: next.streak,
          life: next.life,
          achievements: next.achievements,
          updatedAt: FieldValue.serverTimestamp()
        });
        return { reward: result.reward, day: next.streak.count, unlocked: earned.unlocked, profile: view(next) };
      });
    },

    async setPublicBoard(user, body) {
      const on = !!body.on;
      const profile = await db.runTransaction(async tx => {
        const current = await load(tx, user.uid);
        tx.update(profileRef(user.uid), { publicBoard: on, updatedAt: FieldValue.serverTimestamp() });
        return { ...current, publicBoard: on };
      });
      if (on) await publish(user, profile);
      else {
        const week = rollQuests(profile.quests).week;
        await Promise.allSettled([allTimeRef(user.uid).delete(), weekRef(week, user.uid).delete(), allTimeThirdRef(user.uid).delete(), weekThirdRef(week, user.uid).delete()]);
      }
      return { profile: view(profile) };
    }
  };

  const digest = value => createHash('sha256').update(String(value)).digest();
  const releaseAllowed = token => !!releaseSecret && !!token && timingSafeEqual(digest(token), digest(releaseSecret));

  return async function handle(token, body) {
    if (body && (body.action === 'publishRelease' || body.action === 'removeReleases')) {
      if (!releaseAllowed(token)) throw new Fail(403, 'secret');
      return body.action === 'publishRelease' ? publishRelease(body) : removeReleases(body);
    }
    const user = await verify(token);
    if (!user) throw new Fail(401, 'auth');
    const run = body && typeof body.action === 'string' ? actions[body.action] : null;
    if (!run) throw new Fail(400, 'action');
    if (user.anon && !ANON_ACTIONS.has(body.action)) throw new Fail(403, 'signin');
    return run({ ...user, admin: isAdmin(user, adminEmail) }, body);
  };
}

let handle = null;
let account = null;

function setup() {
  if (handle) return handle;
  account = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
  if (!getApps().length) initializeApp({ credential: cert(account) });
  handle = createApi({
    db: getFirestore(),
    secret: () => account.private_key,
    verify: async token => {
      try {
        const decoded = await getAuth().verifyIdToken(token);
        const provider = decoded.firebase ? decoded.firebase.sign_in_provider : null;
        return { uid: decoded.uid, name: decoded.name || null, photo: decoded.picture || null, anon: provider === 'anonymous', email: decoded.email || null, verified: decoded.email_verified === true, provider };
      } catch {
        return null;
      }
    }
  });
  return handle;
}

function cors(req, res) {
  const origin = req.headers.origin;
  if (origin && (ORIGINS.includes(origin) || LOCAL.test(origin))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Access-Control-Max-Age', '86400');
}

export default async function handler(req, res) {
  cors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  try {
    const out = await setup()(token, req.body && typeof req.body === 'object' ? req.body : {});
    return res.status(200).json(out);
  } catch (e) {
    if (e instanceof Fail) return res.status(e.status).json({ error: e.code });
    console.error(e);
    return res.status(500).json({ error: 'server' });
  }
}