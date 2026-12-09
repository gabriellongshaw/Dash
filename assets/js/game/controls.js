export const ACTIONS = [
  { id: 'jump', label: 'Jump', hint: 'Jump, and double jump in the air' },
  { id: 'slide', label: 'Slide', hint: 'Hold to slide under things' },
  { id: 'left', label: 'Move left', hint: 'Third person only' },
  { id: 'right', label: 'Move right', hint: 'Third person only' },
  { id: 'pause', label: 'Pause', hint: 'Pause or resume' },
  { id: 'camera', label: 'Switch view', hint: 'Side view or third person, between runs' }
];

export const TOUCH_SCHEMES = {
  classic: [
    { key: 'buttons', label: 'Buttons' },
    { key: 'sides', label: 'Tap sides' }
  ],
  third: [
    { key: 'swipe', label: 'Swipe' },
    { key: 'buttons', label: 'Buttons' }
  ]
};

export const DEFAULT_TOUCH = { classic: 'buttons', third: 'swipe' };

export const DEFAULT_KEYS = {
  jump: ['Space', 'ArrowUp', 'KeyW'],
  slide: ['ArrowDown', 'KeyS', ''],
  left: ['ArrowLeft', 'KeyA', ''],
  right: ['ArrowRight', 'KeyD', ''],
  pause: ['KeyP', 'Escape', ''],
  camera: ['KeyC', '', '']
};

export const DEFAULT_PAD = {
  jump: [0, 12],
  slide: [1, 13],
  left: [14, -1],
  right: [15, -1],
  pause: [9, -1],
  camera: [3, -1]
};

const DEADZONE = 0.55;

export function stickActions(p) {
  const out = [];
  const x = p.axes[0] || 0;
  const y = p.axes[1] || 0;
  if (Math.abs(x) > Math.abs(y)) {
    if (x < -DEADZONE) out.push('left');
    else if (x > DEADZONE) out.push('right');
  } else if (y < -DEADZONE) out.push('jump');
  else if (y > DEADZONE) out.push('slide');
  return out;
}

export const TOUCH_ROWS = [
  { mode: 'classic', label: 'Side view', hint: 'How to jump and slide on a touchscreen' },
  { mode: 'third', label: 'Third person', hint: 'How to move, jump and slide on a touchscreen' }
];

export const TOUCH_NOTE = 'Tap sides: hold the left half to slide and tap the right half to jump. Swipe moves with swipes. Buttons shows on-screen buttons.';

export const PAD_NOTE = 'The left stick and D-pad always steer: left and right change lanes, up jumps, down slides. In menus the D-pad moves, A selects and B goes back.';