// Gallery page: every character with its picture, filterable by group.
import { CHARACTERS, IMG, GROUPS } from './characters-data.js';
import './developer.js';
import { REPO } from './config.js';

document.querySelectorAll('[data-repo-link]').forEach((a) => (a.href = `https://github.com/${REPO}`));

const gallery = document.getElementById('gallery');
const filters = document.getElementById('filters');
CHARACTERS.forEach(([id, name, text, group]) => {
  const card = document.createElement('article');
  card.className = 'glass card gcard';
  card.dataset.group = group;
  card.innerHTML = `
    ${IMG[id] ? `<img src="${IMG[id]}" alt="${name}" loading="lazy" />` : ''}
    <span class="tag">${group}</span>
    <h3>${name}</h3>
    <p>${text}</p>
    <a class="btn primary" href="./?c=${id}">Preview live</a>`;
  gallery.appendChild(card);
});
GROUPS.forEach((g, i) => {
  const b = document.createElement('button');
  b.textContent = g;
  b.className = i ? '' : 'on';
  b.onclick = () => {
    filters.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    gallery.querySelectorAll('.gcard').forEach((c) => (c.hidden = g !== 'All' && c.dataset.group !== g));
  };
  filters.appendChild(b);
});
