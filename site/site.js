// CP Clock website: a live 3D preview using the app's own character engine.
import { createCharacter } from '../src/engine/character.js';
import { REPO, GA_ID } from './config.js';

// Google Analytics (only when an ID is set in config.js)
function track(name, params = {}) { window.gtag?.('event', name, params); }
if (GA_ID) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID);
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(s);
}
// count download clicks (which system) and character previews
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-download]');
  if (a) track('download_click', { platform: a.dataset.download || 'releases', file: a.title || '' });
}, true);

const CHARACTERS = [
  ['dentist', 'Dentist · Green Scrubs', 'Checks your teeth, brushes a giant tooth, does the floss dance.'],
  ['doctor', 'Doctor · White Coat', 'Stethoscope, a wipe of the screen and a happy dance.'],
  ['clinic', 'Dental Clinic + Patient', 'Ouch → open wide → drill → tooth out → all better.'],
  ['deer', 'Baby Deer · Garden', 'A young buck grazing, sniffing flowers and chasing a butterfly.'],
  ['civil', 'Civil Engineer · Site', 'Survey instrument, blueprints and a measuring tape.'],
  ['software', 'Software Engineer · Desk', 'Codes, debugs, sips coffee and deploys when time is up.'],
  ['mechanical', 'Mechanical Engineer · Workshop', 'Turns real gears; the machine runs with steam at the end.'],
  ['ai', 'AI Assistant', 'Thinks with orbiting data, answers on a hologram, scans.'],
  ['christian', 'Christian · Cross & Dove', 'A cross with candles and a white dove of peace circling above.'],
  ['muslim', 'Muslim · Crescent & Mosque', 'A mosque with a golden crescent and star, glowing lanterns and 786.'],
  ['hindu', 'Hindu · Om', 'A golden Om on a lotus with diyas, petals and an aarti.'],
  ['buddhist', 'Buddhist · Dharma Wheel', 'A turning Dharma wheel with incense and falling Bodhi leaves.'],
  ['venkatesha', 'Om Namo Venkatesaya', 'Chakra, Namam and Shankha on a lotus, with an aarti.'],
  ['image', 'My Image (PNG)', 'Your own picture as a 3D piece. Try uploading one.'],
];

// links
const repoUrl = `https://github.com/${REPO}`;
document.querySelectorAll('[data-repo-link]').forEach((a) => (a.href = repoUrl));
document.querySelectorAll('[data-repo-path]').forEach((a) => (a.href = repoUrl + a.dataset.repoPath));
document.querySelectorAll('[data-download]').forEach((a) => (a.href = `${repoUrl}/releases/latest`));

// point the buttons straight at the installer files of the latest release
fetch(`https://api.github.com/repos/${REPO}/releases/latest`)
  .then((r) => (r.ok ? r.json() : null))
  .then((rel) => {
    if (!rel?.assets) return;
    const find = (re) => rel.assets.find((x) => re.test(x.name));
    const files = {
      win: find(/x64-setup\.exe$/i) || find(/x64.*\.msi$/i),
      winArm: find(/arm64-setup\.exe$/i),
      mac: find(/\.dmg$/i),
      linux: find(/(amd64|x86_64)\.AppImage$/i),
      linuxArm: find(/(aarch64|arm64)\.AppImage$/i),
      deb: find(/amd64\.deb$/i),
      rpm: find(/x86_64\.rpm$/i),
    };
    document.querySelectorAll('[data-download]').forEach((a) => {
      const f = files[a.dataset.download];
      if (!f) return;
      a.href = f.browser_download_url;
      a.title = f.name;
    });
    const ua = navigator.userAgent;
    const mine = /Mac/.test(ua) ? files.mac : /Linux/.test(ua) && !/Android/.test(ua) ? files.linux : /Windows/.test(ua) ? files.win : null;
    const hero = document.querySelector('[data-download="auto"]');
    if (hero && mine) hero.href = mine.browser_download_url;
    const v = document.getElementById('version');
    if (v) v.textContent = `Latest version: ${rel.tag_name}`;
  })
  .catch(() => {});

// live preview
const stage = createCharacter(document.getElementById('scene'), {
  bubbleEl: document.getElementById('bubble'),
  model: 'dentist',
});
window.cpClock = stage;

const grid = document.getElementById('chars');
const upload = document.querySelector('.upload');
let picture = '';
const picker = document.getElementById('picker');
let picked = false;
function pick(id, { scroll = false } = {}) {
  if (picked) track('character_preview', { character: id });
  picked = true;
  stage.setModel(id, { image: picture, motion: 'rotate' });
  grid.querySelectorAll('.char').forEach((c) => c.classList.toggle('on', c.dataset.id === id));
  picker.querySelectorAll('button').forEach((c) => {
    const on = c.dataset.id === id;
    c.classList.toggle('on', on);
    c.setAttribute('aria-selected', on);
    // bring the chosen chip into view inside the row only (never scroll the page)
    if (on) picker.scrollTo({ left: c.offsetLeft - picker.offsetLeft - picker.clientWidth / 2 + c.clientWidth / 2, behavior: 'smooth' });
  });
  upload.hidden = id !== 'image';
  if (scroll) document.querySelector('.preview').scrollIntoView({ behavior: 'smooth', block: 'center' });
}
// quick picker right under the preview: switch characters without scrolling the page
CHARACTERS.forEach(([id, name]) => {
  const c = document.createElement('button');
  c.dataset.id = id;
  c.setAttribute('role', 'tab');
  c.textContent = name.split(' · ')[0].replace('Om Namo Venkatesaya', 'Venkatesaya').replace('My Image (PNG)', 'My Image').replace('Dental Clinic + Patient', 'Clinic');
  c.title = name;
  c.onclick = () => pick(id);
  picker.appendChild(c);
});
CHARACTERS.forEach(([id, name, text]) => {
  const b = document.createElement('button');
  b.className = 'glass card char';
  b.dataset.id = id;
  b.innerHTML = `<h3>${name}</h3><p>${text}</p><span class="try">Preview</span>`;
  b.onclick = () => pick(id, { scroll: true });
  grid.appendChild(b);
});
pick('dentist');

document.querySelectorAll('[data-move]').forEach((b) => (b.onclick = () => stage.play(b.dataset.move)));
upload.querySelector('input').onchange = (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => { picture = r.result; pick('image'); };
  r.readAsDataURL(f);
};

// a little live clock under the character
const pad = (n) => String(n).padStart(2, '0');
function tick() {
  const d = new Date();
  document.getElementById('time').textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  document.getElementById('date').textContent = d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'short' });
}
tick();
setInterval(tick, 1000);
