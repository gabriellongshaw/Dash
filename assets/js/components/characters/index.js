import { drawBot } from './rigs/bot.js';
import { drawSlime } from './rigs/slime.js';
import { drawNinja } from './rigs/ninja.js';
import { drawFox } from './rigs/fox.js';
import { drawGhost } from './rigs/ghost.js';
import { drawAstronaut } from './rigs/astronaut.js';
import { drawFrog } from './rigs/frog.js';
import { drawCat } from './rigs/cat.js';
import { drawDino } from './rigs/dino.js';
import { drawAlien } from './rigs/alien.js';
import { drawPenguin } from './rigs/penguin.js';
import { drawDuck } from './rigs/duck.js';
import { drawPig } from './rigs/pig.js';
import { drawBear } from './rigs/bear.js';
import { drawBunny } from './rigs/bunny.js';
import { drawPanda } from './rigs/panda.js';
import { drawOwl } from './rigs/owl.js';
import { drawCyclops } from './rigs/cyclops.js';
import { drawSnowman } from './rigs/snowman.js';
import { drawMouse } from './rigs/mouse.js';
import { drawTiger } from './rigs/tiger.js';
import { drawCow } from './rigs/cow.js';
import { drawChick } from './rigs/chick.js';
import { drawKoala } from './rigs/koala.js';
import { drawRaccoon } from './rigs/raccoon.js';
import { drawTurtle } from './rigs/turtle.js';
import { drawPumpkin } from './rigs/pumpkin.js';

export { TRAITS, traitsOf } from './traits.js';
export { hatFit } from './fit.js';

const drawers = {
  'char:bot': drawBot,
  'char:slime': drawSlime,
  'char:ninja': drawNinja,
  'char:fox': drawFox,
  'char:ghost': drawGhost,
  'char:astronaut': drawAstronaut,
  'char:frog': drawFrog,
  'char:cat': drawCat,
  'char:dino': drawDino,
  'char:alien': drawAlien,
  'char:penguin': drawPenguin,
  'char:duck': drawDuck,
  'char:pig': drawPig,
  'char:bear': drawBear,
  'char:bunny': drawBunny,
  'char:panda': drawPanda,
  'char:owl': drawOwl,
  'char:cyclops': drawCyclops,
  'char:snowman': drawSnowman,
  'char:mouse': drawMouse,
  'char:tiger': drawTiger,
  'char:cow': drawCow,
  'char:chick': drawChick,
  'char:koala': drawKoala,
  'char:raccoon': drawRaccoon,
  'char:turtle': drawTurtle,
  'char:pumpkin': drawPumpkin
};

export function drawCharacter(ctx, id, g) {
  (drawers[id] || drawers['char:bot'])(ctx, g);
}