export function skinColors(p, look, time) {
  const skin = look.skin || {};
  const hue = (time * 90) % 360;
  return {
    body: skin.rainbow ? `hsl(${hue} 85% 58%)` : skin.runner || p.runner,
    dark: skin.rainbow ? `hsl(${hue} 75% 38%)` : skin.runnerDark || p.runnerDark,
    visor: skin.visor || p.visor,
    scarf: skin.rainbow ? `hsl(${(hue + 140) % 360} 90% 70%)` : skin.scarf || p.scarf
  };
}