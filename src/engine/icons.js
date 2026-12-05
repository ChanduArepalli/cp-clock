// Small inline SVG icons for the speech bubble (replaces emojis, which
// clashed with the bubble background and look different on every OS).
const s = (body, vb = '0 0 24 24') =>
  `<svg viewBox="${vb}" width="18" height="18" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const ICONS = {
  think: s(`
    <path d="M7 15.5a4.5 4.5 0 0 1-.6-8.96A5.5 5.5 0 0 1 17 6.5a4.5 4.5 0 0 1 .5 8.97Z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="1.4"/>
    <circle cx="8.5" cy="11" r="1.1" fill="#0ea5e9"/><circle cx="12" cy="11" r="1.1" fill="#0ea5e9"/><circle cx="15.5" cy="11" r="1.1" fill="#0ea5e9"/>
    <circle cx="6" cy="19" r="1.5" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="1"/><circle cx="3.5" cy="22" r="0.9" fill="#e0f2fe"/>`),
  heart: s(`
    <path d="M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.9c0 5.4-7.5 10-7.5 10Z" fill="#fb7185" stroke="#f43f5e" stroke-width="1.2"/>
    <path d="M6.5 12h3l1.3-2.4 2 4.6 1.4-2.2h3.3" stroke="#fff" stroke-width="1.4"/>`),
  sparkle: s(`
    <path d="M10 2.5l1.9 5.6 5.6 1.9-5.6 1.9L10 17.5l-1.9-5.6L2.5 10l5.6-1.9Z" fill="#fde68a" stroke="#f59e0b" stroke-width="1.1"/>
    <path d="M18.5 14l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9Z" fill="#fef3c7" stroke="#f59e0b" stroke-width="0.9"/>`),
  wave: s(`
    <path d="M18 11V6.5a1.8 1.8 0 0 0-3.6 0V10M14.4 10V4.3a1.8 1.8 0 0 0-3.6 0V10m0-.5V5.6a1.8 1.8 0 0 0-3.6 0v8.2M18 8.6a1.8 1.8 0 0 1 3.6 0V14a8 8 0 0 1-8 8h-1.7c-2.6 0-4.3-.8-5.7-2.2l-3.4-3.5a1.8 1.8 0 0 1 2.6-2.5L7.2 15.6" fill="#fde7c7" stroke="#f59e0b" stroke-width="1.4"/>
    <path d="M2.5 6.5c.6-1.5 1.6-2.6 3-3.3M20.5 2.8c.9.6 1.6 1.5 2 2.5" stroke="#38bdf8" stroke-width="1.4"/>`),
  party: s(`
    <path d="M3 21l4.6-12.6 8 8Z" fill="#a78bfa" stroke="#7c3aed" stroke-width="1.2"/>
    <path d="M5.2 15l3.8 3.8M6.6 11.2l6.2 6.2" stroke="#fde68a" stroke-width="1.3"/>
    <path d="M14 4.5c.4 1.6-.4 2.8-1.6 3.4M19.5 9.6c-1.6-.5-2.8.2-3.5 1.4" stroke="#38bdf8" stroke-width="1.5"/>
    <circle cx="18.5" cy="4.5" r="1.3" fill="#fb7185"/><circle cx="20.5" cy="14" r="1.1" fill="#34d399"/><circle cx="10.5" cy="3" r="1" fill="#fbbf24"/>`),
  tooth: s(`
    <path d="M7.6 3C5 3 3 5 3 7.7c0 2.6 1.2 4 1.9 6.3.7 2.3.9 7 3 7 1.8 0 1.5-4.5 3.1-4.5s1.3 4.5 3.1 4.5c2.1 0 2.3-4.7 3-7 .7-2.3 1.9-3.7 1.9-6.3C19 5 17 3 14.4 3c-1.6 0-2.3.9-3.4.9S9.2 3 7.6 3Z" transform="translate(1 0)" fill="#ffffff" stroke="#38bdf8" stroke-width="1.4"/>
    <path d="M16.8 5.2l1 -1M18.6 7l1.2-.4" stroke="#fde68a" stroke-width="1.4"/>`),
  mirror: s(`
    <circle cx="9" cy="9" r="5.5" fill="#e0f2fe" stroke="#94a3b8" stroke-width="1.6"/>
    <path d="M6.5 7.2a3 3 0 0 1 2.2-1.6" stroke="#fff" stroke-width="1.4"/>
    <path d="M13 13l7.5 7.5" stroke="#cbd5e1" stroke-width="2.4"/>`),
  drill: s(`
    <path d="M3 16.5l10-10 2.6 2.6-10 10H3Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.3"/>
    <path d="M13 6.5l2-2 2.6 2.6-2 2" fill="#38bdf8" stroke="#0284c7" stroke-width="1.2"/>
    <path d="M17.5 4.5l2-2" stroke="#64748b" stroke-width="1.4"/>
    <path d="M15 14.5c1.2.3 1.8 1 2 2.2M17.8 12.6c1.8.4 2.8 1.5 3.1 3.3" stroke="#fbbf24" stroke-width="1.4"/>`),
  extract: s(`
    <path d="M8.2 9C6.4 9 5 10.4 5 12.2c0 1.8.8 2.8 1.3 4.4.5 1.6.6 4.4 2 4.4 1.3 0 1-3 2.2-3s.9 3 2.2 3c1.4 0 1.6-2.8 2.1-4.4.5-1.6 1.3-2.6 1.3-4.4C16.1 10.4 14.7 9 12.9 9c-1.1 0-1.6.6-2.4.6S9.3 9 8.2 9Z" fill="#fff" stroke="#38bdf8" stroke-width="1.3"/>
    <path d="M19 9V2.5M16.5 5l2.5-2.5L21.5 5" stroke="#34d399" stroke-width="1.6"/>`),
  ouch: s(`
    <path d="M13.5 2L5 13.5h6L9.5 22 19 10h-6.2Z" fill="#fde047" stroke="#f97316" stroke-width="1.3"/>
    <path d="M20 4.5l1.8-1M21 8h2" stroke="#fb7185" stroke-width="1.5"/>`),
  leaf: s(`
    <path d="M5 19c-1-6 2.5-12.5 15-14-1 9.5-6.5 15.5-15 14Z" fill="#86efac" stroke="#16a34a" stroke-width="1.4"/>
    <path d="M5 19c3.5-4 7-7 11-10" stroke="#16a34a" stroke-width="1.3"/>`),
  flower: s(`
    <path d="M12 13v8.5M12 18c-1.8-1.8-3.8-2-5-1.5 1 1.8 3 2.5 5 1.5Z" stroke="#16a34a" stroke-width="1.4" fill="#86efac"/>
    <circle cx="12" cy="4.6" r="2.6" fill="#f9a8d4"/><circle cx="16.4" cy="7.8" r="2.6" fill="#f9a8d4"/><circle cx="14.7" cy="12.8" r="2.6" fill="#f9a8d4"/>
    <circle cx="9.3" cy="12.8" r="2.6" fill="#f9a8d4"/><circle cx="7.6" cy="7.8" r="2.6" fill="#f9a8d4"/>
    <circle cx="12" cy="9" r="2.4" fill="#fbbf24" stroke="#f59e0b" stroke-width="0.8"/>`),
  blueprint: s(`
    <rect x="2.5" y="4.5" width="19" height="15" rx="1.5" fill="#1d4ed8" stroke="#93c5fd" stroke-width="1.2"/>
    <path d="M5 8h14M5 12h14M5 16h14M8 5v14M12 5v14M16 5v14" stroke="#3b82f6" stroke-width="0.6"/>
    <path d="M5.5 16.5v-7h6v7M11.5 12.5h5" stroke="#e0f2fe" stroke-width="1.4"/>`),
  ruler: s(`
    <path d="M2.5 15.5l13-13 6 6-13 13Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.2"/>
    <path d="M6.5 11.5l2 2M9 9l1.4 1.4M11.5 6.5l2 2M14 4l1.4 1.4" stroke="#713f12" stroke-width="1.3"/>`),
  survey: s(`
    <path d="M12 12l-6 10M12 12l6 10M12 12v10" stroke="#f59e0b" stroke-width="1.6"/>
    <rect x="7" y="4" width="10" height="7" rx="1.5" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.2"/>
    <circle cx="12" cy="7.5" r="2" fill="#0f172a"/>
    <path d="M17 7.5h4" stroke="#38bdf8" stroke-width="1.4" stroke-dasharray="1.5 1.2"/>`),
  code: s(`
    <rect x="2.5" y="4" width="19" height="16" rx="2.5" fill="#0f172a" stroke="#6366f1" stroke-width="1.3"/>
    <path d="M9 9l-3 3 3 3M15 9l3 3-3 3" stroke="#a5b4fc" stroke-width="1.8"/>
    <path d="M13 8l-2 8" stroke="#86efac" stroke-width="1.6"/>`),
  bug: s(`
    <ellipse cx="12" cy="13.5" rx="5" ry="6.5" fill="#ef4444" stroke="#991b1b" stroke-width="1.2"/>
    <circle cx="12" cy="6.5" r="2.6" fill="#1f2937"/>
    <path d="M12 7v13M7 11.5H3.5M7 15.5H3.5M17 11.5h3.5M17 15.5h3.5M10 4.5L8.5 2.5M14 4.5l1.5-2" stroke="#1f2937" stroke-width="1.4"/>`),
  coffee: s(`
    <path d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.3"/>
    <path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16" stroke="#94a3b8" stroke-width="1.4"/>
    <path d="M5.5 10.5h9" stroke="#7c4a1c" stroke-width="2"/>
    <path d="M8 6.5c0-1 1-1.4 1-2.5M11.5 6.5c0-1 1-1.4 1-2.5" stroke="#cbd5e1" stroke-width="1.3"/>`),
  duck: s(`
    <path d="M5 13c0 4 3 7 8 7s7-3 7-6c0-2-1-3-3-3.5 1-1 1.5-2 1.5-3.2a4 4 0 0 0-8 0c0 1.2.4 2 1 2.8C9 10.3 5 9.5 5 13Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.2"/>
    <path d="M18 6.8l3 .9-3 1" fill="#f97316" stroke="#ea580c" stroke-width="1"/>
    <circle cx="15.3" cy="6.6" r="1" fill="#111827"/>`),
  rocket: s(`
    <path d="M12 2.5c3.5 2.5 5 6.5 4 11.5H8c-1-5 .5-9 4-11.5Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.2"/>
    <circle cx="12" cy="9" r="2" fill="#38bdf8"/>
    <path d="M8 11l-3 4 3.2-.5M16 11l3 4-3.2-.5" fill="#ef4444" stroke="#b91c1c" stroke-width="1"/>
    <path d="M10 14.5l2 6 2-6" fill="#f59e0b" stroke="#ea580c" stroke-width="1"/>`),
  wrench: s(`
    <path d="M14.5 3.5a5 5 0 0 0-4.6 6.9L3.5 16.8a1.9 1.9 0 0 0 2.7 2.7l6.4-6.4a5 5 0 0 0 6.9-4.6l-3 3-2.6-.4-.4-2.6 3-3a5 5 0 0 0-2-.5Z" fill="#d1d5db" stroke="#6b7280" stroke-width="1.2"/>`),
  gear: s(`
    <path d="M10.3 2.5h3.4l.5 2.5 1.8.8 2.1-1.4 2.4 2.4-1.4 2.1.8 1.8 2.5.5v3.4l-2.5.5-.8 1.8 1.4 2.1-2.4 2.4-2.1-1.4-1.8.8-.5 2.5h-3.4l-.5-2.5-1.8-.8-2.1 1.4-2.4-2.4 1.4-2.1-.8-1.8-2.5-.5v-3.4l2.5-.5.8-1.8-1.4-2.1 2.4-2.4 2.1 1.4 1.8-.8Z" fill="#fbbf24" stroke="#b45309" stroke-width="1.1"/>
    <circle cx="12" cy="12" r="3.2" fill="#1f2937"/>`),
  scan: s(`
    <path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3" stroke="#67e8f9" stroke-width="1.8"/>
    <path d="M4 12h16" stroke="#22d3ee" stroke-width="2"/>
    <circle cx="12" cy="12" r="3.2" fill="#0e7490" stroke="#67e8f9" stroke-width="1.2"/>`),
  check: s(`
    <circle cx="12" cy="12" r="9.5" fill="#34d399" stroke="#059669" stroke-width="1.2"/>
    <path d="M7.5 12.3l3 3 6-6.3" stroke="#fff" stroke-width="2"/>`),
};
