// Fills in the developer credit in the footer from config.js.
import { DEVELOPER as D } from './config.js';

document.querySelectorAll('[data-dev]').forEach((el) => (el.textContent = D[el.dataset.dev] || ''));
document.querySelectorAll('[data-dev-link]').forEach((a) => { if (D[a.dataset.devLink]) a.href = D[a.dataset.devLink]; });
