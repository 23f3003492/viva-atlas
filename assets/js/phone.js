/* Only for phones: a bar at the bottom to move around, and swiping between questions. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const bar = document.createElement('nav');
  bar.className = 'tabbar';
  bar.setAttribute('aria-label', 'Main pages');
  bar.innerHTML = [
    ['all', 'Questions', '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>'],
    ['priority', 'Important', '<path d="M5 20v-6M12 20V4M19 20v-9"/>'],
    ['bookmarks', 'Bookmarks', '<path d="M18 20l-6-4.5L6 20V5.5A1.5 1.5 0 0 1 7.5 4h9A1.5 1.5 0 0 1 18 5.5z"/>'],
    ['checklist', 'Checklist', '<path d="M4 6.5 5.5 8 8.5 5M4 13l1.5 1.5 3-3M4 19.5 5.5 21l3-3M12 6.5h8M12 13h8M12 19.5h8"/>'],
    ['', 'Menu', '<path d="M4 7h16M4 12h16M4 17h16"/>'],
  ].map(([view, name, d]) => `<button type="button" ${view ? `data-view="${view}"` : 'id="tabMenu"'}>${icon(d)}<span>${name}</span></button>`).join('');
  document.body.append(bar);
  $('tabMenu').onclick = () => $('openSidebar').click();

  if (matchMedia('(max-width: 650px)').matches) {
    $('closeDetail').setAttribute('aria-label', 'Back to questions');
    $('closeDetail').textContent = '\u2190 Back';
  }

  // Swipe left for the next question and right for the previous one, but not over code and tables, which scroll sideways.
  let from = null;
  $('detailContent').addEventListener('touchstart', e => {
    const t = e.touches[0];
    from = e.touches.length === 1 && t.clientX > 28 && t.clientX < innerWidth - 28 && !e.target.closest('pre,table,input,textarea') ? [t.clientX, t.clientY] : null;
  }, { passive: true });
  $('detailContent').addEventListener('touchend', e => {
    if (!from || String(getSelection())) return;
    const t = e.changedTouches[0], x = t.clientX - from[0], y = t.clientY - from[1];
    from = null;
    if (Math.abs(x) < 80 || Math.abs(y) > 50) return;
    const button = $(x < 0 ? 'nextBtn' : 'prevBtn');
    if (!button.hidden && !button.disabled) button.click();
  }, { passive: true });
})();
