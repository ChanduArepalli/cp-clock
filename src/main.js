// Clock / Timer / Stopwatch + window sync.
// The shared state lives in the Rust side, so the main window and the
// Teams-style mini window always show the same time, even if one of them
// is hidden or throttled. Each window works the time out from timestamps.
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { createCharacter } from './engine/character.js';

const isTauri = !!window.__TAURI_INTERNALS__;
const isMini = document.body.classList.contains('mini');

const $ = (s) => document.querySelector(s);
const display = $('#display');
const sub = $('#sub');
const bar = $('#progress span');

const doctor = createCharacter($('#scene'), {
  bubbleEl: $('#bubble'),
  compact: isMini,
  model: new URLSearchParams(location.search).get('model') || 'dentist',
});


// ---------------- shared state ----------------
const SETTINGS_KEY = 'cp-clock-settings';
const OLD_SETTINGS_KEY = 'doctor-clock-settings';   // from before the rename
const DEFAULT_SETTINGS = { character: 'dentist', hour: 'auto', seconds: true, date: 'long', tz: 'auto', motion: 'rotate', imageRev: 0, modelRev: 0, popup: true, size: 1 };
const IMAGE_KEY = 'cp-clock-image';
const loadImage = () => { try { return localStorage.getItem(IMAGE_KEY) || localStorage.getItem('doctor-clock-image') || ''; } catch { return ''; } };
// uploaded 3D models can be many MB, so they live in IndexedDB (shared by both windows)
const idb = () => new Promise((res, rej) => {
  const r = indexedDB.open('cp-clock', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('files');
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
async function saveFile(key, data) {
  const db = await idb();
  await new Promise((res, rej) => { const t = db.transaction('files', 'readwrite'); t.objectStore('files').put(data, key); t.oncomplete = res; t.onerror = () => rej(t.error); });
}
async function loadFile(key) {
  try {
    const db = await idb();
    return await new Promise((res) => { const q = db.transaction('files').objectStore('files').get(key); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); });
  } catch { return null; }
}

// rebuild the 3D character only when the choice (or the uploaded picture/model) changes
let modelKey = '';
function syncModel() {
  const st = state.settings;
  const key = st.character === 'image' ? `image:${st.imageRev}` : st.character === 'model3d' ? `model3d:${st.modelRev}` : st.character;
  if (key !== modelKey) {
    modelKey = key;
    if (st.character === 'model3d') {
      loadFile('model').then((data) => { if (modelKey === key) doctor.setModel('model3d', { modelData: data, motion: st.motion }); });
    } else {
      doctor.setModel(st.character, { image: loadImage(), motion: st.motion });
    }
  }
  doctor.setMotion(st.motion);
}
function loadSettings() {
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || localStorage.getItem(OLD_SETTINGS_KEY) || '{}') }; }
  catch { return { ...DEFAULT_SETTINGS }; }
}
const DEFAULT = { mode: 'clock', running: false, startedAt: null, elapsed: 0, duration: 5 * 60000, done: false, rev: 0, settings: loadSettings() };
let state = { ...DEFAULT };
{
  const forced = new URLSearchParams(location.search).get('model');
  if (forced) state.settings = { ...state.settings, character: forced };
  syncModel();
}
let lastVisualDone = false;

const elapsedNow = (s = state) => s.elapsed + (s.running && s.startedAt ? Date.now() - s.startedAt : 0);

function applyState(next, { fromRemote = false } = {}) {
  const prev = state;
  state = { ...next, settings: { ...DEFAULT_SETTINGS, ...(next.settings || prev.settings) } };
  syncModel();
  if (prev.mode !== next.mode && (fromRemote || !isMini)) doctor.react('wave');
  if (!prev.done && next.done) celebrate();
  render(true);
}

function commit(patch) {
  applyState({ ...state, ...patch, rev: Date.now() + Math.random() });
  if (isTauri) invoke('set_state', { value: JSON.stringify(state) }).catch(console.error);
}

if (isTauri) {
  listen('clock-state', ({ payload }) => {
    try {
      const s = JSON.parse(payload);
      if (s.rev !== state.rev) applyState(s, { fromRemote: true });
    } catch {}
  });
  invoke('get_state').then((raw) => {
    if (raw) applyState(JSON.parse(raw), { fromRemote: true });
    else if (!isMini) commit({});
  });
}

// ---------------- actions ----------------
function startPause() {
  if (state.mode === 'clock') return;
  if (state.running) {
    commit({ running: false, elapsed: elapsedNow(), startedAt: null });
  } else {
    const finished = state.mode === 'timer' && (state.done || elapsedNow() >= state.duration);
    commit({ running: true, startedAt: Date.now(), elapsed: finished ? 0 : state.elapsed, done: false });
    if (!isMini) doctor.react('idle');
  }
  unlockAudio();
}

function reset() {
  commit({ running: false, elapsed: 0, startedAt: null, done: false });
}

function setMode(mode) {
  if (mode === state.mode) return;
  commit({ mode, running: false, elapsed: 0, startedAt: null, done: false });
}

// ---------------- sound (generated, no audio file needed) ----------------
let audio;
function unlockAudio() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
  } catch {}
}
function chime() {
  if (!audio) return;
  const notes = [880, 1108.73, 1318.5];
  for (let r = 0; r < 3; r++) {
    notes.forEach((f, i) => {
      const t = audio.currentTime + r * 0.9 + i * 0.16;
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 0.65);
    });
  }
}

function celebrate() {
  if (!['dance', 'floss'].includes(doctor.current)) doctor.react('dance');
  if (!isMini) chime();   // the main window rings once; the mini only dances
}

// ---------------- animated digits ----------------
// segments: [{ text, small }]
let shown = [];
function renderDigits(segments, animate) {
  const chars = [];
  segments.forEach((seg) => [...seg.text].forEach((c) => chars.push({ c, small: !!seg.small })));
  const same = chars.length === shown.length && chars.every((x, i) => x.small === shown[i].small);
  if (!same) {
    display.innerHTML = '';
    chars.forEach(({ c, small }) => {
      const el = document.createElement('span');
      el.className = `ch${c === ':' || c === '.' ? ' sep' : ''}${small ? ' small' : ''}`;
      el.innerHTML = `<span>${c}</span>`;
      display.appendChild(el);
    });
    shown = chars;
    return;
  }
  chars.forEach(({ c, small }, i) => {
    if (shown[i].c === c) return;
    const box = display.children[i];
    if (!animate || small) {
      box.innerHTML = `<span>${c}</span>`;
    } else {
      [...box.children].forEach((old) => {
        if (old.classList.contains('out')) return old.remove();
        old.className = 'out';
        setTimeout(() => old.remove(), 360);
      });
      const n = document.createElement('span');
      n.className = 'in';
      n.textContent = c;
      box.appendChild(n);
    }
  });
  shown = chars;
}

const pad = (n) => String(n).padStart(2, '0');
function hms(ms, { cs = false, ceil = false } = {}) {
  const totalS = ceil ? Math.ceil(ms / 1000) : Math.floor(ms / 1000);
  const h = Math.floor(totalS / 3600);
  const m = Math.floor((totalS % 3600) / 60);
  const s = totalS % 60;
  const segs = [{ text: h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}` }];
  if (cs) segs.push({ text: `.${pad(Math.floor((ms % 1000) / 10))}`, small: true });
  return segs;
}

// ---------------- clock with settings (12/24 h, date format, country) ----------------
const COUNTRIES = [
  ['auto', 'This computer'],
  ['Asia/Kolkata', 'India'],
  ['America/New_York', 'USA · New York'],
  ['America/Chicago', 'USA · Chicago'],
  ['America/Denver', 'USA · Denver'],
  ['America/Los_Angeles', 'USA · Los Angeles'],
  ['America/Toronto', 'Canada · Toronto'],
  ['America/Vancouver', 'Canada · Vancouver'],
  ['America/Mexico_City', 'Mexico'],
  ['America/Sao_Paulo', 'Brazil'],
  ['Europe/London', 'United Kingdom'],
  ['Europe/Dublin', 'Ireland'],
  ['Europe/Paris', 'France'],
  ['Europe/Berlin', 'Germany'],
  ['Europe/Rome', 'Italy'],
  ['Europe/Madrid', 'Spain'],
  ['Europe/Amsterdam', 'Netherlands'],
  ['Europe/Zurich', 'Switzerland'],
  ['Europe/Bucharest', 'Romania'],
  ['Europe/Istanbul', 'Turkey'],
  ['Europe/Moscow', 'Russia · Moscow'],
  ['Africa/Cairo', 'Egypt'],
  ['Africa/Lagos', 'Nigeria'],
  ['Africa/Nairobi', 'Kenya'],
  ['Africa/Johannesburg', 'South Africa'],
  ['Asia/Riyadh', 'Saudi Arabia'],
  ['Asia/Qatar', 'Qatar'],
  ['Asia/Dubai', 'UAE'],
  ['Asia/Karachi', 'Pakistan'],
  ['Asia/Kathmandu', 'Nepal'],
  ['Asia/Colombo', 'Sri Lanka'],
  ['Asia/Dhaka', 'Bangladesh'],
  ['Asia/Bangkok', 'Thailand'],
  ['Asia/Jakarta', 'Indonesia'],
  ['Asia/Kuala_Lumpur', 'Malaysia'],
  ['Asia/Singapore', 'Singapore'],
  ['Asia/Manila', 'Philippines'],
  ['Asia/Hong_Kong', 'Hong Kong'],
  ['Asia/Shanghai', 'China'],
  ['Asia/Tokyo', 'Japan'],
  ['Asia/Seoul', 'South Korea'],
  ['Australia/Perth', 'Australia · Perth'],
  ['Australia/Sydney', 'Australia · Sydney'],
  ['Pacific/Auckland', 'New Zealand'],
];
const fmtCache = new Map();
function partsFormatter(tz) {
  const k = tz || 'local';
  if (!fmtCache.has(k)) {
    fmtCache.set(k, new Intl.DateTimeFormat('en-GB', {
      timeZone: tz, hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit',
      year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'long',
    }));
  }
  return fmtCache.get(k);
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function formatDate(p, style) {
  const d = +p.day, m = +p.month;
  switch (style) {
    case 'medium': return `${p.weekday.slice(0, 3)}, ${d} ${MONTHS[m - 1]} ${p.year}`;
    case 'dmy': return `${p.day}/${p.month}/${p.year}`;
    case 'mdy': return `${p.month}/${p.day}/${p.year}`;
    case 'iso': return `${p.year}-${p.month}-${p.day}`;
    default: return `${p.weekday}, ${d} ${MONTHS[m - 1]}`;
  }
}
function clockNow(set, when = new Date()) {
  const tz = set.tz === 'auto' ? undefined : set.tz;
  const p = Object.fromEntries(partsFormatter(tz).formatToParts(when).map((x) => [x.type, x.value]));
  const h24 = +p.hour % 24;
  const twelve = set.hour === 'auto'
    ? !!new Intl.DateTimeFormat([], { hour: 'numeric' }).resolvedOptions().hour12
    : set.hour === '12';
  const place = tz ? (COUNTRIES.find(([z]) => z === tz)?.[1] || tz) : '';
  return {
    h: twelve ? h24 % 12 || 12 : h24,
    mm: p.minute,
    ss: p.second,
    ampm: twelve ? (h24 < 12 ? 'AM' : 'PM') : '',
    date: formatDate(p, set.date),
    place,
  };
}

// ---------------- render loop ----------------
// change a label only when the text is different: rewriting it 20 times a
// second made macOS drop clicks on the button underneath the pointer
function setLabel(el, text) { if (el && el.textContent !== text) el.textContent = text; }

function render(animate = true) {
  const b = document.body;
  b.classList.toggle('mode-clock', state.mode === 'clock');
  b.classList.toggle('mode-timer', state.mode === 'timer');
  b.classList.toggle('mode-stopwatch', state.mode === 'stopwatch');
  b.classList.toggle('running', state.running);
  document.querySelectorAll('.tabs button').forEach((t) => t.classList.toggle('active', t.dataset.mode === state.mode));
  const startBtn = $('#btn-start .lbl');

  if (state.mode === 'clock') {
    const c = clockNow(state.settings);
    const segs = [{ text: `${pad(c.h)}:${c.mm}` }];
    if (state.settings.seconds) segs.push({ text: `:${c.ss}`, small: true });
    renderDigits(segs, animate);
    setLabel(sub, [c.date, c.ampm, c.place].filter(Boolean).join(' · '));
    b.classList.remove('done', 'idle');
    lastVisualDone = false;
    return;
  }

  const el = elapsedNow();
  if (state.mode === 'stopwatch') {
    renderDigits(hms(el, { cs: true }), animate);
    setLabel(sub, state.running ? 'Stopwatch running' : el ? 'Paused' : 'Stopwatch');
    b.classList.remove('done');
    b.classList.toggle('idle', !state.running && el === 0);
    setLabel(startBtn, state.running ? 'Pause' : el ? 'Resume' : 'Start');
    lastVisualDone = false;
    return;
  }

  // timer
  const remaining = Math.max(0, state.duration - el);
  const visualDone = state.done || (state.running && remaining <= 0);
  if (visualDone && !lastVisualDone && !state.done) {
    // reached zero right now: the main window records it, the mini just celebrates
    if (!isMini || !isTauri) commit({ running: false, elapsed: state.duration, startedAt: null, done: true });
    else celebrate();
  }
  lastVisualDone = visualDone;
  renderDigits(hms(remaining, { ceil: true }), animate);
  bar.style.width = `${Math.min(100, (el / state.duration) * 100)}%`;
  setLabel(sub, visualDone ? "Time's up!" : state.running ? 'Timer running' : el ? 'Paused' : `Timer · ${Math.round(state.duration / 60000)} min`);
  b.classList.toggle('done', visualDone);
  b.classList.toggle('idle', !state.running && el === 0 && !visualDone);
  setLabel(startBtn, state.running ? 'Pause' : visualDone ? 'Restart' : el ? 'Resume' : 'Start');
}

setInterval(() => render(true), 50);
render(false);

// ---------------- window size (Settings → Size) ----------------
// In the app, Rust resizes the window and zooms the page. In a plain browser
// preview, zoom the page so the choice can still be seen.
function applySize(scale) {
  if (isTauri) invoke('set_size', { scale }).catch(console.error);
  else document.documentElement.style.zoom = scale === 1 ? '' : String(scale);
}

// ---------------- controls ----------------
if (!isMini) {
  document.querySelectorAll('.tabs button').forEach((t) => (t.onclick = () => { unlockAudio(); setMode(t.dataset.mode); }));
  $('#btn-start').onclick = startPause;
  $('#btn-reset').onclick = reset;
  document.querySelectorAll('#presets [data-min]').forEach((p) =>
    (p.onclick = () => commit({ duration: p.dataset.min * 60000, elapsed: 0, running: false, done: false })));
  document.querySelectorAll('#presets [data-adjust]').forEach((p) =>
    (p.onclick = () => {
      const d = Math.min(99 * 60000, Math.max(60000, state.duration + p.dataset.adjust * 60000));
      commit({ duration: d, elapsed: 0, running: false, done: false });
    }));
  // settings panel
  const tzSel = $('#set-tz');
  COUNTRIES.forEach(([z, label]) => tzSel.add(new Option(label, z)));
  const dateSel = $('#set-date');
  [...dateSel.options].forEach((o) => (o.text = formatDate(
    Object.fromEntries(partsFormatter().formatToParts(new Date()).map((x) => [x.type, x.value])), o.value)));
  function syncSettingsUI() {
    const st = state.settings;
    document.querySelectorAll('#set-hour button').forEach((b) => b.classList.toggle('on', b.dataset.v === st.hour));
    document.querySelectorAll('#set-seconds button').forEach((b) => b.classList.toggle('on', (b.dataset.v === 'on') === !!st.seconds));
    document.querySelectorAll('#set-popup button').forEach((b) => b.classList.toggle('on', (b.dataset.v === 'on') === (st.popup !== false)));
    document.querySelectorAll('#set-size button').forEach((b) => b.classList.toggle('on', Math.abs(+b.dataset.v - +st.size) < 0.01));
    dateSel.value = st.date;
    $('#set-model').value = st.character;
    document.body.classList.toggle('char-image', st.character === 'image');
    document.body.classList.toggle('char-model', st.character === 'model3d');
    document.querySelectorAll('#set-motion button').forEach((b) => b.classList.toggle('on', b.dataset.v === st.motion));
    tzSel.value = st.tz;
  }
  function saveSetting(patch) {
    const settings = { ...state.settings, ...patch };
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch {}
    commit({ settings });
    syncSettingsUI();
  }
  document.querySelectorAll('#set-hour button').forEach((b) => (b.onclick = () => saveSetting({ hour: b.dataset.v })));
  document.querySelectorAll('#set-seconds button').forEach((b) => (b.onclick = () => saveSetting({ seconds: b.dataset.v === 'on' })));
  document.querySelectorAll('#set-popup button').forEach((b) => (b.onclick = () => {
    const on = b.dataset.v === 'on';
    saveSetting({ popup: on });
    if (isTauri) invoke('set_popup', { on });
  }));
  document.querySelectorAll('#set-size button').forEach((b) => (b.onclick = () => {
    const size = +b.dataset.v;
    saveSetting({ size });
    applySize(size);
  }));
  // any size between 60 % and 160 %: drag the grip, or Ctrl/Cmd + / − / 0
  const clampSize = (v) => Math.round(Math.min(1.6, Math.max(0.6, v)) * 100) / 100;
  let pendingSize = null;
  const setSizeLive = (v) => {
    if (pendingSize === null) requestAnimationFrame(() => { applySize(pendingSize); pendingSize = null; });
    pendingSize = v;
  };
  const grip = $('#resize-grip');
  grip.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    grip.setPointerCapture(e.pointerId);
    document.body.classList.add('resizing');
    const start = +state.settings.size || 1, x0 = e.screenX;
    let now = start;
    const move = (ev) => { now = clampSize(start * (1 + (ev.screenX - x0) / 340)); setSizeLive(now); };
    const up = () => {
      grip.removeEventListener('pointermove', move);
      document.body.classList.remove('resizing');
      saveSetting({ size: now });
    };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', up, { once: true });
  });
  window.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const cur = +state.settings.size || 1;
    let next = null;
    if (e.key === '=' || e.key === '+') next = clampSize(cur + 0.1);
    else if (e.key === '-') next = clampSize(cur - 0.1);
    else if (e.key === '0') next = 1;
    if (next === null) return;
    e.preventDefault();
    saveSetting({ size: next });
    applySize(next);
  });
  // apply the saved pop-up and size choices when the app starts
  if (isTauri) {
    invoke('set_popup', { on: state.settings.popup !== false });
    if (+state.settings.size !== 1) applySize(+state.settings.size);
    // the tray menu can switch the pop-up too
    listen('popup-setting', ({ payload }) => saveSetting({ popup: !!payload }));
  }
  dateSel.onchange = () => saveSetting({ date: dateSel.value });
  $('#set-model').onchange = (e) => saveSetting({ character: e.target.value });
  document.querySelectorAll('#set-motion button').forEach((b) => (b.onclick = () => saveSetting({ motion: b.dataset.v })));
  // upload a picture: shrink it, keep it on this computer, show it as the 3D glass piece
  $('#btn-upload').onclick = () => $('#file-image').click();
  $('#file-image').onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const max = 640;
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      try { localStorage.setItem(IMAGE_KEY, c.toDataURL('image/png')); } catch { alert('That picture is too large. Please try a smaller one.'); return; }
      URL.revokeObjectURL(img.src);
      saveSetting({ character: 'image', imageRev: Date.now() });
    };
    img.src = URL.createObjectURL(file);
    e.target.value = '';
  };
  // upload a 3D model (.glb, or .gltf with everything embedded); kept on this computer
  $('#btn-model').onclick = () => $('#file-model').click();
  $('#file-model').onchange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 80 * 1024 * 1024) { alert('That model is larger than 80 MB. Please try a smaller one.'); return; }
    const data = await file.arrayBuffer();
    const head = new TextDecoder().decode(new Uint8Array(data, 0, Math.min(4, data.byteLength)));
    if (head !== 'glTF') {
      // a .gltf text file: it must carry its buffers and textures inside it
      try {
        const json = JSON.parse(new TextDecoder().decode(data));
        const external = [...(json.buffers || []), ...(json.images || [])].some((b) => b.uri && !b.uri.startsWith('data:'));
        if (external) { alert('This .gltf uses separate files. Please export it as a single .glb file and upload that.'); return; }
      } catch { alert('That file is not a glTF model. Please upload a .glb file.'); return; }
    }
    try { await saveFile('model', data); } catch { alert('Could not save that model. Please try again.'); return; }
    saveSetting({ character: 'model3d', modelRev: Date.now() });
  };
  tzSel.onchange = () => saveSetting({ tz: tzSel.value });
  $('#btn-settings').onclick = () => { syncSettingsUI(); document.body.classList.add('settings-open'); };
  $('#btn-done').onclick = () => document.body.classList.remove('settings-open');

  $('#btn-min').onclick = () => isTauri && invoke('minimize_main');
  $('#btn-close').onclick = () => isTauri && invoke('hide_main');
  // keyboard: space = start/pause, r = reset, 1/2/3 = modes
  window.addEventListener('keydown', (e) => {
    if (e.target.closest('select, input') || document.body.classList.contains('settings-open')) return;
    if (e.code === 'Space') { e.preventDefault(); startPause(); }
    else if (e.key === 'r') reset();
    else if (e.key === '1') setMode('clock');
    else if (e.key === '2') setMode('timer');
    else if (e.key === '3') setMode('stopwatch');
  });
} else {
  // mini: real buttons for play/pause, reset and open (instant, no double-click guessing)
  const stop = (fn) => (e) => { e.stopPropagation(); fn(); };
  $('#mini-play').onclick = stop(() => { unlockAudio(); startPause(); });
  $('#mini-reset').onclick = stop(reset);
  $('#mini-open').onclick = stop(() => isTauri && invoke('show_main'));
  ['#mini-play', '#mini-reset', '#mini-open'].forEach((id) => $(id).addEventListener('dblclick', (e) => e.stopPropagation()));
  // double-click anywhere else still opens the main window
  document.addEventListener('dblclick', () => isTauri && invoke('show_main'));
  window.addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); startPause(); } });
}

// expose for quick testing in the dev tools
window.cpClock = doctor;
window.doctor = doctor;   // older name, kept for existing scripts
window.cpClockApp = { setMode, startPause, reset };   // for testing from the dev tools

// Pause the 3D scene while nobody can see this window: the app tells us when the main
// clock is hidden, minimised or covered, and when the pop-up is shown or hidden.
// The timer keeps exact time either way (it works from timestamps, not from drawing).
if (isTauri) listen('render-visible', ({ payload }) => doctor.setPaused(!payload));
// the mini window starts hidden, so it waits until it is shown
if (isTauri && isMini) doctor.setPaused(true);
// browsers (and the website preview) pause hidden tabs too
document.addEventListener('visibilitychange', () => { if (!isTauri) doctor.setPaused(document.hidden); });
