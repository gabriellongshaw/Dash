const CAP = 1000000000;
const whole = v => (Number.isFinite(v) && v > 0 ? Math.min(CAP, Math.floor(v)) : 0);

export const SUM_LIFE = ['distance', 'coins', 'runs', 'dodged', 'pickups', 'droneSlides', 'shieldSaves', 'thirdRuns'];
export const MAX_LIFE = ['bestMeters', 'maxMult', 'bestStreak'];
export const LIFE_KEYS = [...SUM_LIFE, ...MAX_LIFE];

export const emptyLife = () => Object.fromEntries(LIFE_KEYS.map(k => [k, 0]));

export function cleanLife(raw) {
  const out = emptyLife();
  if (raw && typeof raw === 'object') for (const k of LIFE_KEYS) out[k] = whole(raw[k]);
  return out;
}

export function applyLife(life, run, mode) {
  const next = { ...life };
  next.distance = whole(life.distance + run.meters);
  next.coins = whole(life.coins + run.coins);
  next.runs = whole(life.runs + 1);
  next.dodged = whole(life.dodged + run.dodged);
  next.pickups = whole(life.pickups + run.pickups);
  next.droneSlides = whole(life.droneSlides + run.droneSlides);
  next.shieldSaves = whole(life.shieldSaves + run.shieldSaves);
  next.thirdRuns = whole(life.thirdRuns + (mode === 'third' ? 1 : 0));
  next.bestMeters = Math.max(life.bestMeters, whole(run.meters));
  next.maxMult = Math.max(life.maxMult, whole(run.maxMult));
  return next;
}

const LADDERS = [
  { stat: 'distance', name: 'Marathon', text: n => `Run ${n.toLocaleString('en-GB')} m in total`, tiers: [[1000, 50], [10000, 150], [50000, 400]] },
  { stat: 'coins', name: 'Coin collector', text: n => `Collect ${n.toLocaleString('en-GB')} coins in total`, tiers: [[500, 50], [5000, 150], [25000, 400]] },
  { stat: 'runs', name: 'Regular', text: n => `Play ${n.toLocaleString('en-GB')} runs`, tiers: [[10, 40], [100, 150], [500, 400]] },
  { stat: 'bestMeters', name: 'Long haul', text: n => `Run ${n.toLocaleString('en-GB')} m in a single run`, tiers: [[500, 60], [1500, 180], [3000, 450]] },
  { stat: 'maxMult', name: 'Multiplied', text: n => `Reach a x${n} score multiplier`, tiers: [[2, 40], [3, 120], [5, 350]] },
  { stat: 'pickups', name: 'Power user', text: n => `Collect ${n.toLocaleString('en-GB')} power-ups`, tiers: [[10, 50], [50, 150], [200, 400]] },
  { stat: 'shieldSaves', name: 'Close call', text: n => `Survive ${n} hits with a Shield`, tiers: [[5, 60], [25, 200]] },
  { stat: 'droneSlides', name: 'Low flyer', text: n => `Slide under ${n} drones`, tiers: [[25, 60], [150, 250]] },
  { stat: 'dodged', name: 'Nimble', text: n => `Dodge ${n.toLocaleString('en-GB')} obstacles`, tiers: [[500, 60], [5000, 250]] },
  { stat: 'thirdRuns', name: 'Third wheel', text: n => `Finish ${n} runs in third person`, tiers: [[10, 50], [50, 200]] },
  { stat: 'bestStreak', name: 'Dedicated', text: n => `Reach a ${n} day login streak`, tiers: [[3, 40], [7, 120], [30, 500]] }
];

export const ACHIEVEMENTS = LADDERS.flatMap(ladder =>
  ladder.tiers.map(([target, reward], i) => ({
    id: `a:${ladder.stat}:${i + 1}`,
    stat: ladder.stat,
    tier: i + 1,
    tiers: ladder.tiers.length,
    name: ladder.tiers.length > 1 ? `${ladder.name} ${['I', 'II', 'III'][i]}` : ladder.name,
    text: ladder.text(target),
    target,
    reward
  }))
);

export const findAchievement = id => ACHIEVEMENTS.find(a => a.id === id) || null;

export const cleanUnlocked = raw => (Array.isArray(raw) ? [...new Set(raw.filter(id => typeof id === 'string' && findAchievement(id)))] : []);

export const progressFor = (life, achievement) => life[achievement.stat] || 0;

export function newlyUnlocked(life, unlocked) {
  const have = new Set(unlocked);
  return ACHIEVEMENTS.filter(a => !have.has(a.id) && progressFor(life, a) >= a.target);
}