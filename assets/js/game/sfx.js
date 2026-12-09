export const MIN_GAP = { coin: 0.04, jump: 0.05, double: 0.05, expire: 0.2 };

export function createEffects({ blip, swoosh, run, bus, now }) {
  return {
    jump: () => blip(bus(), { from: 280, to: 640, dur: 0.14, vol: 0.2 }),
    double: () => {
      blip(bus(), { from: 420, to: 900, dur: 0.12, vol: 0.18 });
      blip(bus(), { from: 640, to: 1300, dur: 0.14, vol: 0.14, t: now() + 0.07 });
    },
    slide: () => swoosh(bus(), { from: 2400, to: 500, dur: 0.22, vol: 0.28 }),
    lane: () => swoosh(bus(), { from: 1500, to: 800, dur: 0.1, vol: 0.14 }),
    coin: () => {
      blip(bus(), { from: 988, dur: 0.07, vol: 0.14 });
      blip(bus(), { from: 1319, dur: 0.18, vol: 0.14, t: now() + 0.06 });
    },
    power: () => run(['G5', 'C6', 'E6', 'G6'], { type: 'triangle', gap: 0.05, dur: 0.14, vol: 0.14 }),
    shield: () => {
      swoosh(bus(), { from: 900, to: 2400, dur: 0.16, vol: 0.3 });
      blip(bus(), { type: 'triangle', from: 1568, to: 784, dur: 0.3, vol: 0.2, t: now() + 0.05 });
    },
    expire: () => blip(bus(), { type: 'triangle', from: 880, to: 520, dur: 0.18, vol: 0.12 })
  };
}