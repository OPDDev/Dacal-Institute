// Line icons (24x24) themed after each course. Keys match the course ids.
const ICONS = {
  "guitar": '<path d="M14 10l7-7M18.5 2.5l3 3"/><path d="M5 14l3-3 5 5-3 3a3 3 0 0 1-4.2 0L5 18.2A3 3 0 0 1 5 14z"/><path d="M9 14l2 2"/>',
  "bass": '<path d="M12 12L21 3M19 1.5l3.5 3.5"/><path d="M4.5 16l3.5-3.5 3.5 3.5-3.5 3.5a2.5 2.5 0 0 1-3.5 0 2.5 2.5 0 0 1 0-3.5z"/><path d="M8 15.5l1 1"/>',
  "acoustic-guitar": '<circle cx="8.5" cy="15.5" r="3.5"/><circle cx="11.5" cy="12.5" r="2.5"/><path d="M13.5 10.5L20 4M18 2.5l3.5 3.5"/><circle cx="9.5" cy="14.5" r=".8"/>',
  "music-theory": '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  "computing": '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  "pc-repair": '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  "robotics": '<rect x="5" y="7" width="14" height="13" rx="2"/><path d="M12 3v4M9 12h.01M15 12h.01M9 16h6M3 11v4M21 11v4"/>',
  "gamedev": '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="16" cy="11.5" r=".9"/><circle cx="18.5" cy="14" r=".9"/>',
  "sketchup": '<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 12l9-5M12 12L3 7M12 12v10"/>',
  "blender": '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="9" ry="3.5"/><path d="M12 3c-3 3-3 15 0 18M12 3c3 3 3 15 0 18"/>',
};

export const icon = (id) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[id] || ""}</svg>`;
