// Browser UI for the three practice games. Each game element on a page
// carries its JSON config in data-config; mountGame() wires it up.
import * as slide from './slide-logic.ts';
import * as block from './block-logic.ts';
import * as word from './word-logic.ts';
import { sceneDataUrl } from './art.ts';
import { formatTime, getBest, saveIfBest } from './storage.ts';

export interface GameConfig {
  id: string;
  game: 'slide' | 'block' | 'word';
  title: string;
  parSeconds: number;
  size?: number;
  art?: string;
  answer?: string;
  cols?: number;
  rows?: number;
  target?: string;
  exit?: { x: number; y: number };
  blocks?: block.Block[];
}

interface Options {
  /** Seed for the scramble. Defaults to a fresh random seed each play. */
  seed?: string;
  /** Storage id for best times. Defaults to the config id. */
  storageId?: string;
  /** Text prefix for the share result, e.g. "SurvivorCentral daily 2026-12-13". */
  shareLabel?: string;
}

const h = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, string> = {}, text?: string) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) el.setAttribute(k, v);
  if (text !== undefined) el.textContent = text;
  return el;
};

/** Shared chrome: timer, move counter, best time, buttons, win message. */
function frame(root: HTMLElement, cfg: GameConfig, opts: Options) {
  const storageId = opts.storageId ?? cfg.id;
  root.classList.add('game');
  root.innerHTML = '';
  const bar = h('div', { class: 'game-bar' });
  const time = h('div', { class: 'stat' });
  const moves = h('div', { class: 'stat' });
  const best = h('div', { class: 'stat' });
  const actions = h('div', { class: 'game-actions' });
  bar.append(time, moves, best, actions);
  const board = h('div');
  const status = h('div', { class: 'game-status', role: 'status', 'aria-live': 'polite' });
  root.append(bar, board, status);

  let started = 0;
  let elapsed = 0;
  let timer: number | undefined;
  let count = 0;
  let done = false;

  const renderStats = () => {
    time.innerHTML = `<span>Time</span>${formatTime(elapsed)}`;
    moves.innerHTML = `<span>Moves</span>${count}`;
    const b = getBest(storageId);
    best.innerHTML = `<span>Best</span>${b ? formatTime(b.seconds) : '–'} <span>· Par ${formatTime(cfg.parSeconds)}</span>`;
  };
  const tick = () => {
    elapsed = (Date.now() - started) / 1000;
    renderStats();
  };
  const api = {
    board,
    actions,
    status,
    get done() { return done; },
    reset() {
      clearInterval(timer);
      timer = undefined;
      started = 0;
      elapsed = 0;
      count = 0;
      done = false;
      status.textContent = '';
      status.classList.remove('win');
      renderStats();
    },
    move(n = 1) {
      if (done) return;
      if (!timer) {
        started = Date.now();
        timer = window.setInterval(tick, 250);
      }
      count += n;
      renderStats();
    },
    win(extra = '') {
      if (done) return;
      done = true;
      clearInterval(timer);
      timer = undefined;
      if (!started) started = Date.now();
      elapsed = (Date.now() - started) / 1000;
      const isBest = saveIfBest(storageId, Math.round(elapsed), count);
      renderStats();
      const result = `Solved in ${formatTime(elapsed)} with ${count} moves${extra}`;
      status.classList.add('win');
      status.textContent = `🎉 ${result}${isBest ? ' · New personal best!' : ''}`;
      const share = h('button', { class: 'btn secondary', type: 'button', style: 'margin-left:.8rem' }, 'Copy result');
      share.addEventListener('click', async () => {
        const text = `${opts.shareLabel ?? `SurvivorCentral.net · ${cfg.title}`}: ${result}`;
        try { await navigator.clipboard.writeText(text); share.textContent = 'Copied!'; } catch { share.textContent = text; }
      });
      status.append(share);
    },
    button(label: string, onClick: () => void, cls = 'btn ghost') {
      const b = h('button', { class: cls, type: 'button' }, label);
      b.addEventListener('click', onClick);
      actions.append(b);
      return b;
    },
  };
  renderStats();
  return api;
}

function newSeed() {
  return Math.random().toString(36).slice(2);
}

/* ---------------- Sliding tiles ---------------- */
function mountSlide(root: HTMLElement, cfg: GameConfig, opts: Options) {
  const size = cfg.size ?? 4;
  const ui = frame(root, cfg, opts);
  let seed = opts.seed ?? newSeed();
  let state = slide.scramble(size, seed);
  const art = sceneDataUrl(cfg.art ?? 'sunset');
  const grid = h('div', { class: 'slide-board', role: 'grid', 'aria-label': `${size} by ${size} sliding tile puzzle. Use arrow keys or click a tile next to the gap.`, tabindex: '0' });
  grid.style.setProperty('--n', String(size));
  ui.board.append(grid);

  const draw = () => {
    grid.innerHTML = '';
    state.forEach((v, i) => {
      const tile = h('button', { class: 'slide-tile', type: 'button', 'data-i': String(i) });
      if (v === 0) {
        tile.classList.add('empty');
        tile.setAttribute('aria-label', 'Empty space');
        tile.tabIndex = -1;
      } else {
        const r = Math.floor((v - 1) / size), c = (v - 1) % size;
        tile.style.backgroundImage = art;
        tile.style.backgroundSize = `${size * 100}% ${size * 100}%`;
        tile.style.backgroundPosition = `${(c / (size - 1)) * 100}% ${(r / (size - 1)) * 100}%`;
        tile.setAttribute('aria-label', `Tile ${v}`);
        tile.append(h('span', { class: 'num' }, String(v)));
      }
      grid.append(tile);
    });
  };
  const apply = (next: slide.SlideBoard | null) => {
    if (!next || ui.done) return;
    state = next;
    ui.move();
    draw();
    if (slide.isSolved(state)) ui.win();
  };
  grid.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('.slide-tile');
    if (t) apply(slide.moveTile(state, Number(t.dataset.i), size));
  });
  grid.addEventListener('keydown', (e) => {
    const dir = ({ ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' } as const)[e.key as 'ArrowUp'];
    if (!dir) return;
    e.preventDefault();
    apply(slide.moveByDirection(state, size, dir));
  });
  ui.button('Numbers on/off', () => grid.classList.toggle('no-numbers'));
  ui.button('Peek at picture', () => {
    const prev = state;
    state = slide.solvedBoard(size);
    draw();
    setTimeout(() => { state = prev; draw(); }, 1200);
  });
  if (!opts.seed) ui.button('New scramble', () => { seed = newSeed(); state = slide.scramble(size, seed); ui.reset(); draw(); }, 'btn');
  else ui.button('Restart', () => { state = slide.scramble(size, seed); ui.reset(); draw(); }, 'btn');
  draw();
}

/* ---------------- Sliding blocks ---------------- */
function mountBlock(root: HTMLElement, cfg: GameConfig, opts: Options) {
  const p: block.BlockPuzzle = { cols: cfg.cols!, rows: cfg.rows!, target: cfg.target!, exit: cfg.exit!, blocks: cfg.blocks! };
  const ui = frame(root, cfg, opts);
  let blocks = p.blocks.map((b) => ({ ...b }));
  const history: block.Block[][] = [];
  let selected: string | null = null;
  const cell = () => Math.min(96, Math.floor((Math.min(ui.board.clientWidth || 400, 480) - 12) / p.cols));
  const board = h('div', { class: 'block-board', 'aria-label': 'Sliding block puzzle. Select a block, then use the arrow keys, or drag it.' });
  ui.board.append(board);
  const target = p.blocks.find((b) => b.id === p.target)!;

  const draw = () => {
    const s = cell();
    const pad = 6;
    board.style.width = `${p.cols * s + pad * 2}px`;
    board.style.height = `${p.rows * s + pad * 2}px`;
    board.innerHTML = '';
    const exit = h('div', { class: 'exit', title: 'Exit' });
    Object.assign(exit.style, { left: `${pad + p.exit.x * s}px`, top: `${pad + p.exit.y * s}px`, width: `${target.w * s}px`, height: `${target.h * s}px` });
    board.append(exit);
    for (const b of blocks) {
      const el = h('button', { class: `block${b.id === p.target ? ' target' : ''}`, type: 'button', 'data-id': b.id, 'aria-pressed': String(selected === b.id), 'aria-label': `${b.id === p.target ? 'Target crate' : 'Block'} ${b.id}, ${b.w} by ${b.h}, at column ${b.x + 1}, row ${b.y + 1}` }, b.id === p.target ? '★' : '');
      Object.assign(el.style, { left: `${pad + b.x * s + 3}px`, top: `${pad + b.y * s + 3}px`, width: `${b.w * s - 6}px`, height: `${b.h * s - 6}px` });
      board.append(el);
    }
  };
  const tryMove = (id: string, dir: block.Direction) => {
    if (ui.done) return false;
    const next = block.moveBlock(p, blocks, id, dir);
    if (!next) return false;
    history.push(blocks);
    blocks = next;
    ui.move();
    draw();
    if (block.isSolved(p, blocks)) ui.win();
    return true;
  };

  let drag: { id: string; x: number; y: number } | null = null;
  board.addEventListener('pointerdown', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('.block');
    if (!el) return;
    selected = el.dataset.id!;
    drag = { id: selected, x: e.clientX, y: e.clientY };
    board.setPointerCapture(e.pointerId);
    draw();
    (board.querySelector(`[data-id="${selected}"]`) as HTMLElement)?.focus();
  });
  board.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const s = cell() * 0.6;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    let dir: block.Direction | null = null;
    if (Math.abs(dx) >= s && Math.abs(dx) > Math.abs(dy)) dir = dx > 0 ? 'right' : 'left';
    else if (Math.abs(dy) >= s) dir = dy > 0 ? 'down' : 'up';
    if (dir && tryMove(drag.id, dir)) {
      const c = cell();
      if (dir === 'left' || dir === 'right') drag.x += dir === 'right' ? c : -c;
      else drag.y += dir === 'down' ? c : -c;
    }
  });
  const endDrag = () => { drag = null; };
  board.addEventListener('pointerup', endDrag);
  board.addEventListener('pointercancel', endDrag);
  board.addEventListener('keydown', (e) => {
    const dir = ({ ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' } as const)[e.key as 'ArrowUp'];
    const id = (document.activeElement as HTMLElement)?.dataset?.id ?? selected;
    if (!dir || !id) return;
    e.preventDefault();
    selected = id;
    tryMove(id, dir);
    (board.querySelector(`[data-id="${id}"]`) as HTMLElement)?.focus();
  });
  ui.button('Undo', () => {
    const prev = history.pop();
    if (prev && !ui.done) { blocks = prev; ui.move(); draw(); }
  });
  ui.button('Restart', () => { blocks = p.blocks.map((b) => ({ ...b })); history.length = 0; selected = null; ui.reset(); draw(); }, 'btn');
  window.addEventListener('resize', draw);
  draw();
}

/* ---------------- Word puzzles ---------------- */
function mountWord(root: HTMLElement, cfg: GameConfig, opts: Options) {
  const answer = word.normalize(cfg.answer!);
  const ui = frame(root, cfg, opts);
  let seed = opts.seed ?? newSeed();
  let tiles: string[] = [];
  let used: boolean[] = [];
  let slots: (number | null)[] = []; // index into tiles
  let hinted: boolean[] = [];
  let hints = 0;
  const target = word.letters(answer);
  const slotsEl = h('div', { class: 'word-slots', 'aria-label': 'Answer slots' });
  const tilesEl = h('div', { class: 'word-tiles', 'aria-label': 'Letter tiles' });
  const help = h('p', { class: 'small muted' }, 'Click a tile (or type a letter) to place it in the next empty slot. Click a filled slot (or press Backspace) to send the letter back.');
  ui.board.append(slotsEl, tilesEl, help);

  const start = () => {
    tiles = word.scrambleLetters(answer, seed);
    used = tiles.map(() => false);
    slots = target.map(() => null);
    hinted = target.map(() => false);
    hints = 0;
    ui.reset();
    draw();
  };
  const guess = () => slots.map((t) => (t === null ? null : tiles[t]));
  const draw = (showWrong = false) => {
    slotsEl.innerHTML = '';
    for (const part of word.layout(answer)) {
      if (part.slot === null) {
        slotsEl.append(part.char === ' ' ? h('span', { class: 'word-gap', 'aria-hidden': 'true' }) : h('span', { class: 'word-fixed' }, part.char));
        continue;
      }
      const i = part.slot;
      const t = slots[i];
      const letter = t === null ? '' : tiles[t];
      const cls = ['word-slot', t !== null ? 'filled' : '', hinted[i] ? 'hinted' : '', showWrong && t !== null && letter !== target[i] ? 'wrong' : ''].join(' ');
      const b = h('button', { class: cls, type: 'button', 'data-slot': String(i), 'aria-label': letter ? `Slot ${i + 1}: ${letter}` : `Slot ${i + 1}: empty` }, letter);
      slotsEl.append(b);
    }
    tilesEl.innerHTML = '';
    tiles.forEach((l, i) => {
      const b = h('button', { class: 'word-tile', type: 'button', 'data-tile': String(i), 'aria-label': `Letter ${l}` }, l);
      b.disabled = used[i];
      tilesEl.append(b);
    });
  };
  const check = () => {
    if (slots.every((s) => s !== null)) {
      if (word.isCorrect(answer, guess())) ui.win(hints ? `, ${hints} hint${hints > 1 ? 's' : ''}` : ', no hints');
      else { ui.status.textContent = 'Not quite. Wrong letters are outlined in red.'; draw(true); }
    }
  };
  const place = (tileIdx: number) => {
    if (ui.done || used[tileIdx]) return;
    const slot = slots.indexOf(null);
    if (slot < 0) return;
    slots[slot] = tileIdx;
    used[tileIdx] = true;
    ui.status.textContent = '';
    ui.move();
    draw();
    check();
  };
  const unplace = (slot: number) => {
    if (ui.done || hinted[slot]) return;
    const t = slots[slot];
    if (t === null) return;
    used[t] = false;
    slots[slot] = null;
    ui.status.textContent = '';
    draw();
  };
  tilesEl.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-tile]');
    if (b) place(Number(b.dataset.tile));
  });
  slotsEl.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-slot]');
    if (b) unplace(Number(b.dataset.slot));
  });
  root.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Backspace') {
      for (let i = slots.length - 1; i >= 0; i--) if (slots[i] !== null && !hinted[i]) { unplace(i); break; }
      e.preventDefault();
      return;
    }
    const k = e.key.toUpperCase();
    if (k.length === 1 && word.isLetter(k)) {
      const idx = tiles.findIndex((l, i) => l === k && !used[i]);
      if (idx >= 0) { place(idx); e.preventDefault(); }
    }
  });
  root.tabIndex = 0;
  ui.button('Hint', () => {
    if (ui.done) return;
    // Lock the first slot that is empty or wrong with its correct letter.
    const i = target.findIndex((l, n) => !hinted[n] && (slots[n] === null || tiles[slots[n]!] !== l));
    if (i < 0) return;
    if (slots[i] !== null) { used[slots[i]!] = false; slots[i] = null; }
    const tileIdx = tiles.findIndex((l, n) => l === target[i] && !used[n]);
    let from = tileIdx;
    if (from < 0) {
      // The letter is sitting in another slot: take it back from there.
      const other = slots.findIndex((t, n) => t !== null && tiles[t] === target[i] && !hinted[n]);
      from = slots[other]!;
      slots[other] = null;
    }
    slots[i] = from;
    used[from] = true;
    hinted[i] = true;
    hints++;
    ui.move();
    draw();
    check();
  });
  ui.button('Clear', () => {
    if (ui.done) return;
    slots.forEach((t, i) => { if (t !== null && !hinted[i]) { used[t] = false; slots[i] = null; } });
    draw();
  });
  ui.button(opts.seed ? 'Restart' : 'Reshuffle', () => { if (!opts.seed) seed = newSeed(); start(); }, 'btn');
  start();
}

export function mountGame(root: HTMLElement, cfg: GameConfig, opts: Options = {}) {
  if (cfg.game === 'slide') mountSlide(root, cfg, opts);
  else if (cfg.game === 'block') mountBlock(root, cfg, opts);
  else mountWord(root, cfg, opts);
}

/** Auto-mount every [data-game-config] element on the page. */
export function mountAll() {
  document.querySelectorAll<HTMLElement>('[data-game-config]').forEach((el) => {
    mountGame(el, JSON.parse(el.dataset.gameConfig!));
  });
}
