// ---------- Roll display ----------
const rollNameEl = document.getElementById('roll-name');
const rollResultEl = document.getElementById('roll-result');

function showRoll(name, main, detail = '') {
  rollNameEl.textContent = name;
  rollResultEl.textContent = main;            // clears old content and sets the main value

  if (detail) {
    const detailEl = document.createElement('span');
    detailEl.className = 'roll-detail';
    detailEl.textContent = ' ' + detail;
    rollResultEl.appendChild(detailEl);
  }
}

// ---------- HP & Temporary HP ----------
const HP_MAX = 39;
let hp = HP_MAX;
let tempHp = 0;

const hpEl = document.getElementById('hp-value');
const tempHpEl = document.getElementById('thp-value');

function renderHp() {
  hpEl.textContent = hp;
  tempHpEl.textContent = tempHp === 0 ? '-' : tempHp;   // show "-" instead of 0
}

function changeHp(amount) {
  hp = Math.min(HP_MAX, Math.max(0, hp + amount));      // clamp between 0 and 39
  renderHp();
}

function changeTempHp(amount) {
  tempHp = Math.max(0, tempHp + amount);                // can't go below 0
  renderHp();
}

document.getElementById('hp-minus').addEventListener('click', () => changeHp(-1));
document.getElementById('hp-plus').addEventListener('click', () => changeHp(1));
document.getElementById('thp-minus').addEventListener('click', () => changeTempHp(-1));
document.getElementById('thp-plus').addEventListener('click', () => changeTempHp(1));

renderHp();

// ---------- AC ----------
const AC_BASE = 16;
const AC_BONUS = 5;
let acBonusOn = false;

const acEl = document.getElementById('ac-value');
const acToggleEl = document.getElementById('ac-toggle');

function renderAc() {
  acEl.textContent = AC_BASE + (acBonusOn ? AC_BONUS : 0);
  acToggleEl.classList.toggle('active', acBonusOn);
}

acToggleEl.addEventListener('click', () => {
  acBonusOn = !acBonusOn;
  renderAc();
});

renderAc();

// ---------- Saving throws & skill rolls ----------
// Each group has default position/size (in % of the sheet). Every entry gets
// placed automatically one below the other, starting at (left, top) and moving
// down by "step". To place a single button manually, add left/top/width/height
// to that entry, e.g. { name: 'Stealth', bonus: 7, left: 30, top: 55 }
const ROLL_GROUPS = [
  {
    label: 'Save',
    left: 5, top: 20, width: 17, height: 3, step: 2.5,
    entries: [
      { name: 'Strength',     bonus: 3, left: 4.1, top: 10.5 },
      { name: 'Dexterity',    bonus: 7, left: 25.6, top: 10.5 },
      { name: 'Constitution', bonus: 1, left: 46.1, top: 10.5 },
      { name: 'Intelligence', bonus: 3, left: 4.1, top: 14.5 },
      { name: 'Wisdom',       bonus: 2, left: 25.6, top: 14.5 },
      { name: 'Charisma',     bonus: 1, left: 46.1, top: 14.5 },
    ]
  },
  {
    label: '',   // skills show just their name
    left: 5, top: 40, width: 20, height: 1.6, step: 2.5,
    entries: [
      { name: 'Acrobatics',      bonus: 4, left: 4.3, top: 19.91, width: 27 },
      { name: 'Animal Handling', bonus: 2, left: 33.3, top: 19.91, width: 38 },
      { name: 'Athletics',       bonus: 0, left: 73.3, top: 19.91, width: 22 },
      { name: 'Deception',       bonus: 1, left: 4.3, top: 21.91, width: 23.8 },
      { name: 'Investigation',   bonus: 6, left: 30.3, top: 21.91, width: 32.3 },
      { name: 'Intimidation',    bonus: 1, left: 64.3, top: 21.91, width: 31 },
      { name: 'Insight',         bonus: 5, left: 4.3, top: 23.91, width: 20.6 },
      { name: 'Lore',            bonus: 3, left: 26.3, top: 23.91, width: 14 },
      { name: 'Medicine',        bonus: 2, left: 42.3, top: 23.91, width: 23 },
      { name: 'Perception',      bonus: 5, left: 67.3, top: 23.91, width: 28 },
      { name: 'Performance',     bonus: 1, left: 4.3, top: 25.81, width: 35.3 },
      { name: 'Persuasion',      bonus: 4, left: 42.3, top: 25.81, width: 29 },
      { name: 'Piloting',        bonus: 6, left: 72.8, top: 25.81, width: 22.8 },
      { name: 'Sleight of Hand', bonus: 4, left: 4.3, top: 27.61, width: 37.9 },
      { name: 'Stealth',         bonus: 7, left: 43.3, top: 27.61, width: 20.7 },
      { name: 'Technology',      bonus: 3, left: 65.3, top: 27.61, width: 29.7 },
    ]
  }
];

function rollD20() {
  return Math.floor(Math.random() * 20) + 1;
}

function formatBonus(n) {
  return n >= 0 ? `+${n}` : `${n}`;      // +0, +3, -1
}

function rollCheck(title, bonus) {
  const die = rollD20();
  const total = die + bonus;
  let detail = `(${die} ${formatBonus(bonus)})`;
  if (die === 20) detail += '  NAT 20!';
  if (die === 1)  detail += '  NAT 1';
  showRoll(title, total, detail);
}

const overlayEl = document.getElementById('overlay');

ROLL_GROUPS.forEach(group => {
  group.entries.forEach((entry, i) => {
    const btn = document.createElement('button');
    btn.className = 'hotspot invisible';
    btn.textContent = entry.name;

    const left   = entry.left   ?? group.left;
    const top    = entry.top    ?? (group.top + i * group.step);
    const width  = entry.width  ?? group.width;
    const height = entry.height ?? group.height;
    btn.style.left   = left + '%';
    btn.style.top    = top + '%';
    btn.style.width  = width + '%';
    btn.style.height = height + '%';

    const title = group.label ? `${entry.name} ${group.label}` : entry.name;
    btn.addEventListener('click', () => rollCheck(title, entry.bonus));

    overlayEl.appendChild(btn);
  });
});

// ---------- Weapons & attack/damage toggles ----------

const TOGGLES = {
  firstAttack: { label: '1st attack per turn',        on: false, left: 5,  top: 30.9, width: 21, height: 2.3 },
  rangersMark: { label: "Ranger's mark",              on: false, left: 28, top: 30.9, width: 14, height: 2.3 },
  belowMaxHp:  { label: 'Below max HP',               on: false, left: 43, top: 30.9, width: 16.2, height: 2.3 },
  zeroIn:      { label: 'Zero in',                    on: false, left: 61, top: 30.9, width: 13.2, height: 2.3 },
  dmgAdvantage:{ label: '1/turn damage advantage',    on: false, left: 76, top: 30.9, width: 20, height: 2.3 },
};

const WEAPONS = [
  { name: 'Marksman Rifle', atk: 7, sides: 10, dmgBonus: 4,
    atkPos: { left: 59.9, top: 35.4, width: 12, height: 1.9 },
    dmgPos: { left: 73, top: 35.4, width: 13, height: 2 } },
  { name: 'Blaster Pistol', atk: 7, sides: 6,  dmgBonus: 4,
    atkPos: { left: 52, top: 39.8, width: 11, height: 2 },
    dmgPos: { left: 65, top: 39.8, width: 12.5, height: 2 } },
  { name: 'Vibroknife',     atk: 7, sides: 4,  dmgBonus: 4,
    atkPos: { left: 44, top: 42.8, width: 11, height: 2 },
    dmgPos: { left: 57, top: 42.8, width: 12.5, height: 2 } },
];

const ADVANTAGE_ON_ALL_DICE = true;

function placeButton(btn, pos) {
  btn.style.left   = pos.left + '%';
  btn.style.top    = pos.top + '%';
  btn.style.width  = pos.width + '%';
  btn.style.height = pos.height + '%';
}

Object.values(TOGGLES).forEach(t => {
  const btn = document.createElement('button');
  btn.className = 'hotspot invisible toggle';
  btn.textContent = t.label;
  placeButton(btn, t);
  btn.addEventListener('click', () => {
    t.on = !t.on;
    btn.classList.toggle('active', t.on);
  });
  overlayEl.appendChild(btn);
});

function rollDie(sides) {
  return Math.floor(Math.random() * sides) + 1;
}

function rollDamageDie(label, sides, advantage) {
  if (advantage) {
    const a = rollDie(sides);
    const b = rollDie(sides);
    return { value: Math.max(a, b), text: `${label}: ${Math.max(a, b)} [${a},${b}]` };
  }
  const v = rollDie(sides);
  return { value: v, text: `${label}: ${v}` };
}

const critPending = {};

function weaponAttack(weapon) {
  const die = rollD20();
  let total = die + weapon.atk;
  let detail = `(${die} ${formatBonus(weapon.atk)}`;

  if (TOGGLES.firstAttack.on) { total += 3; detail += ' +3'; }
  if (TOGGLES.zeroIn.on)      { total -= 5; detail += ' -5'; }
  detail += ')';

  if (die === 20) detail += '  NAT 20!';
  if (die === 1)  detail += '  NAT 1';
  if (die >= 19)  detail += '  CRIT';

  critPending[weapon.name] = die >= 19;

  showRoll(`${weapon.name} Attack`, total, detail);
}

function weaponDamage(weapon) {
  const adv = TOGGLES.dmgAdvantage.on;
  let total = 0;
  const parts = [];

  const base = rollDamageDie(`1d${weapon.sides}`, weapon.sides, adv);
  total += base.value;
  parts.push(base.text);

  const extraAdv = adv && ADVANTAGE_ON_ALL_DICE;
  if (TOGGLES.rangersMark.on) {
    const r = rollDamageDie('1d6', 6, extraAdv);
    total += r.value;
    parts.push(r.text);
  }
  if (TOGGLES.belowMaxHp.on) {
    const r = rollDamageDie('1d8', 8, extraAdv);
    total += r.value;
    parts.push(r.text);
  }

  total += weapon.dmgBonus;
  parts.push(`${weapon.dmgBonus}`);
  if (TOGGLES.zeroIn.on) {
    total += 10;
    parts.push('10');
  }

  if (critPending[weapon.name]) {
    total += weapon.sides;
    parts.push(`${weapon.sides} crit`);
    critPending[weapon.name] = false;
  }

  showRoll(`${weapon.name} Damage`, total, `(${parts.join(' + ')})`);
}

// Create the weapon buttons
WEAPONS.forEach(weapon => {
  const atkBtn = document.createElement('button');
  atkBtn.className = 'hotspot invisible';
  atkBtn.textContent = `${weapon.name} attack`;
  placeButton(atkBtn, weapon.atkPos);
  atkBtn.addEventListener('click', () => weaponAttack(weapon));
  overlayEl.appendChild(atkBtn);

  const dmgBtn = document.createElement('button');
  dmgBtn.className = 'hotspot invisible';
  dmgBtn.textContent = `${weapon.name} damage`;
  placeButton(dmgBtn, weapon.dmgPos);
  dmgBtn.addEventListener('click', () => weaponDamage(weapon));
  overlayEl.appendChild(dmgBtn);
});

// ---------- Ammo boxes (cosmetic toggles) ----------
// Boxes are placed in a row starting at (left, top), each one moved over by
// stepX and down by stepY (all in % of the sheet). Use stepY for vertical stacks.
const AMMO_GROUPS = [
  { type: 'large', count: 8, left: 23, top: 37.65, width: 6.9, height: 1.1, stepX: 7.8, stepY: 0 },
  { type: 'small', count: 6, left: 88.3, top: 35.6, width: 6.4, height: 0.4, stepX: 0, stepY: 0.55 },
];

AMMO_GROUPS.forEach(group => {
  for (let i = 0; i < group.count; i++) {
    const box = document.createElement('button');
    box.className = `ammo ${group.type}`;
    box.setAttribute('aria-label', `${group.type} ammo ${i + 1}`);

    placeButton(box, {
      left:   group.left + i * group.stepX,
      top:    group.top  + i * group.stepY,
      width:  group.width,
      height: group.height,
    });

    box.addEventListener('click', () => box.classList.toggle('spent'));
    overlayEl.appendChild(box);
  }
});

// ---------- Block zoom ----------
// iOS Safari ignores user-scalable=no, so block pinch gestures manually
['gesturestart', 'gesturechange', 'gestureend'].forEach(evt => {
  document.addEventListener(evt, e => e.preventDefault());
});

// Block Ctrl + mouse wheel zoom on desktop
document.addEventListener('wheel', e => {
  if (e.ctrlKey) e.preventDefault();
}, { passive: false });

// Block Ctrl +/- /0 keyboard zoom
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0'].includes(e.key)) {
    e.preventDefault();
  }
});

// Block image dragging everywhere
document.addEventListener('dragstart', e => e.preventDefault());

