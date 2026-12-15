export const SUM_STATS = ['coins', 'runs', 'dodged', 'jumps', 'doubles', 'slides', 'distance', 'droneSlides', 'thirdCoins', 'lanes', 'pickups', 'airCoins', 'shieldSaves'];
export const MAX_STATS = ['meters', 'score', 'runCoins', 'noJump', 'noSlide'];
export const CAP = 10000000;

export const DAILY_COUNT = 4;
export const WEEKLY_COUNT = 3;
export const DAILY_REWARDS = [25, 45, 75, 110];

export const DAILY_POOL = [
  { key: 'coins', stat: 'coins', text: n => `Collect ${n} coins`, tiers: [25, 50, 90, 140] },
  { key: 'meters', stat: 'meters', text: n => `Run ${n} m in one run`, tiers: [250, 500, 900, 1300] },
  { key: 'score', stat: 'score', text: n => `Score ${n} in one run`, tiers: [150, 300, 600, 1000] },
  { key: 'runs', stat: 'runs', text: n => `Play ${n} runs`, tiers: [3, 5, 8, 12] },
  { key: 'dodged', stat: 'dodged', text: n => `Dodge ${n} obstacles`, tiers: [25, 50, 90, 140] },
  { key: 'jumps', stat: 'jumps', text: n => `Jump ${n} times`, tiers: [40, 80, 140, 210] },
  { key: 'doubles', stat: 'doubles', text: n => `Double jump ${n} times`, tiers: [10, 20, 35, 55] },
  { key: 'slides', stat: 'slides', text: n => `Slide ${n} times`, tiers: [10, 20, 35, 55] },
  { key: 'runCoins', stat: 'runCoins', text: n => `Collect ${n} coins in one run`, tiers: [8, 15, 25, 35] },
  { key: 'noJump', stat: 'noJump', text: n => `Run ${n} m without jumping`, tiers: [100, 200, 300, 450] },
  { key: 'noSlide', stat: 'noSlide', text: n => `Run ${n} m without sliding`, tiers: [150, 300, 500, 750] },
  { key: 'droneSlides', stat: 'droneSlides', text: n => `Slide under ${n} drones`, tiers: [3, 5, 8, 12] },
  { key: 'thirdCoins', stat: 'thirdCoins', text: n => `Collect ${n} coins in third-person view`, tiers: [10, 20, 35, 50] },
  { key: 'lanes', stat: 'lanes', text: n => `Change lanes ${n} times in third person`, tiers: [15, 30, 50, 80] },
  { key: 'pickups', stat: 'pickups', text: n => `Collect ${n} power-up${n === 1 ? '' : 's'}`, tiers: [1, 2, 4, 6] },
  { key: 'airCoins', stat: 'airCoins', text: n => `Collect ${n} coins in mid-air`, tiers: [5, 10, 18, 28] },
  { key: 'shieldSaves', stat: 'shieldSaves', text: n => `Survive ${n} hit${n === 1 ? '' : 's'} with a Shield`, tiers: [1, 2, 3, 5] }
];

export const WEEKLY_POOL = [
  { key: 'coins', stat: 'coins', text: n => `Collect ${n} coins`, target: 300, reward: 150 },
  { key: 'distance', stat: 'distance', text: n => `Run ${n} m in total`, target: 4000, reward: 175 },
  { key: 'runs', stat: 'runs', text: n => `Play ${n} runs`, target: 25, reward: 125 },
  { key: 'dodged', stat: 'dodged', text: n => `Dodge ${n} obstacles`, target: 400, reward: 175 },
  { key: 'doubles', stat: 'doubles', text: n => `Double jump ${n} times`, target: 120, reward: 150 },
  { key: 'score', stat: 'score', text: n => `Score ${n} in one run`, target: 1000, reward: 250 },
  { key: 'droneSlides', stat: 'droneSlides', text: n => `Slide under ${n} drones`, target: 40, reward: 175 },
  { key: 'pickups', stat: 'pickups', text: n => `Collect ${n} power-ups`, target: 25, reward: 150 },
  { key: 'thirdCoins', stat: 'thirdCoins', text: n => `Collect ${n} coins in third-person view`, target: 150, reward: 175 },
  { key: 'noJump', stat: 'noJump', text: n => `Run ${n} m in one run without jumping`, target: 600, reward: 225 }
];

export const runStats = run => ({
  sum: {
    coins: run.coins,
    runs: 1,
    dodged: run.dodged,
    jumps: run.jumps,
    doubles: run.doubles,
    slides: run.slides,
    distance: run.meters,
    droneSlides: run.droneSlides,
    thirdCoins: run.mode === 'third' ? run.coins : 0,
    lanes: run.mode === 'third' ? run.lanes : 0,
    pickups: run.pickups,
    airCoins: run.airCoins,
    shieldSaves: run.shieldSaves
  },
  max: { meters: run.meters, score: run.score, runCoins: run.coins, noJump: run.noJump, noSlide: run.noSlide }
});

export const FIRST_WEEK = '2026-W42';

export function weekBoardScore(quests, best) {
  const own = quests.w.score;
  const b = Number.isFinite(best) && best > 0 ? Math.min(CAP, Math.floor(best)) : 0;
  return quests.week === FIRST_WEEK ? Math.max(own, b) : own;
}