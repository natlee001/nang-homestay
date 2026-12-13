const paths = {
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4M16.5 3v4M3 10h18"/>',
  people: '<circle cx="9" cy="7.5" r="3.6"/><path d="M2 20v-1.3c0-3.3 2.6-5 7-5s7 1.7 7 5V20M15.5 4a3.6 3.6 0 0 1 0 7M18 14c2.6.8 4 2.1 4 5v1"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M2.5 12h19"/>',
  pin: '<path d="M19.5 10.1c0 5-7.5 11.4-7.5 11.4s-7.5-6.4-7.5-11.4a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  upRight: '<path d="M5 19 19 5M5 5h14v14"/>',
  arrow: '<path d="M2 12h19M13.5 4.5 21 12l-7.5 7.5"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  menu: '<path d="M2 8h20M2 16h20"/>',
  search: '<circle cx="10.7" cy="10.7" r="7.6"/><path d="m16.4 16.4 5 5"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  bed: '<path d="M2 19V8m20 11v-5a2 2 0 0 0-2-2H2m0 5h20M5 12V9a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v3m3 0V8a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v6"/>',
  area: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 13v4h4m2-10h4v4M7 17 17 7"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  wifi: '<path d="M2 8a16 16 0 0 1 20 0M5.5 12a10.6 10.6 0 0 1 13 0m-9.4 4a5 5 0 0 1 5.8 0M12 19h.01"/>',
  bath: '<path d="M2 12h20m-19 0v2a5 5 0 0 0 5 5h8a5 5 0 0 0 5-5v-2M5 12V5a2.5 2.5 0 0 1 5 0v1m-2 0h4M6 21l1-2m11 2-1-2"/>',
  cup: '<path d="M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6V9m14 1h2a3 3 0 0 1 0 6h-2M7 3v2m4-2v2m4-2v2"/>'
}

export const icon = (name, cls = '') => `<svg class="icon ${cls}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`

