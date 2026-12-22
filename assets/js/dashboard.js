/* Draws the start page of every project: its chapters, with counts and progress. */
window.dashboard = (sections, doneIn) => {
  'use strict';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const plural = n => `${n} question${n === 1 ? '' : 's'}`;
  const tile = s => {
    const done = doneIn(s.key);
    return `<button type="button" class="dash-tile ${done >= s.count ? 'complete' : ''}" data-view="${s.key}"><span class="dash-number">${s.id}</span><strong>${esc(s.name)}</strong><span class="dash-count">${plural(s.count)}${done ? `<b>${done} mastered</b>` : ''}</span><span class="dash-bar"><i style="width:${done / s.count * 100}%"></i></span></button>`;
  };
  const grid = list => `<div class="dash-grid">${list.map(tile).join('')}</div>`;
  const phases = [...new Set(sections.map(s => s.phase).filter(Boolean))];
  if (!phases.length) return `<div class="dash">${grid(sections)}</div>`;
  return `<div class="dash">${phases.map(phase => {
    const list = sections.filter(s => s.phase === phase);
    return `<section class="dash-phase"><div><h3>${esc(phase)}</h3><span>${plural(list.reduce((n, s) => n + s.count, 0))}</span></div>${grid(list)}</section>`;
  }).join('')}</div>`;
};
