/* Turns the filter <select>s into styled menus. The select stays as the source of truth. */
(() => {
'use strict';
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const menus = [];
let opened = null;
let count = 0;
function styleMenu(select) {
  if (select.closest('.menu')) return;
  const n = count++;
  const box = document.createElement('div'), button = document.createElement('button');
  const name = select.getAttribute('aria-label');
  box.className = 'menu';
  button.type = 'button';
  button.className = 'menu-button';
  button.setAttribute('aria-haspopup', 'listbox');
  select.replaceWith(box);
  box.append(select, button);
  const first = select.value;
  let panel, list, find, shown = [], at = 0;

  function sync() {
    const text = select.selectedOptions[0]?.textContent || '';
    button.innerHTML = `<span></span>${svg('m6 9 6 6 6-6')}`;
    button.firstChild.textContent = text;
    button.setAttribute('aria-label', `${name}: ${text}`);
    button.setAttribute('aria-expanded', !!panel);
    box.classList.toggle('changed', select.value !== first);
  }
  function draw() {
    const words = (find?.value || '').trim().toLowerCase();
    shown = [...select.options].filter(o => o.textContent.toLowerCase().includes(words));
    at = Math.max(0, shown.findIndex(o => o.selected));
    list.replaceChildren(...shown.map((o, i) => {
      const row = document.createElement('div');
      row.className = 'menu-option';
      row.id = `menu-${n}-${i}`;
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', o.selected);
      row.textContent = o.textContent;
      if (o.selected) row.insertAdjacentHTML('beforeend', svg('m4 12 5 5L20 6'));
      row.onmousemove = () => move(i, false);
      row.onclick = () => choose(i);
      return row;
    }));
    if (!shown.length) list.innerHTML = '<div class="menu-empty">No match</div>';
    move(at);
  }
  function move(i, scroll = true) {
    if (!shown.length) return;
    list.children[at]?.classList.remove('current');
    at = Math.min(shown.length - 1, Math.max(0, i));
    list.children[at].classList.add('current');
    (find || list).setAttribute('aria-activedescendant', list.children[at].id);
    if (scroll) list.children[at].scrollIntoView({ block: 'nearest' });
  }
  function choose(i) {
    const option = shown[i];
    if (!option) return;
    close();
    button.focus();
    if (select.value !== option.value) { select.value = option.value; select.dispatchEvent(new Event('change', { bubbles: true })); }
    sync();
  }
  function open() {
    opened?.();
    panel = document.createElement('div');
    panel.className = 'menu-panel';
    if (select.options.length > 10) {
      find = document.createElement('input');
      find.className = 'menu-find';
      find.placeholder = `Find a ${name.toLowerCase()}`;
      find.setAttribute('aria-label', find.placeholder);
      find.oninput = draw;
      panel.append(find);
    }
    list = document.createElement('div');
    list.className = 'menu-list';
    list.tabIndex = -1;
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', name);
    panel.append(list);
    box.append(panel);
    box.classList.add('open');
    opened = close;
    draw();
    if (panel.getBoundingClientRect().left < 8) Object.assign(panel.style, { left: 0, right: 'auto' });
    (find || list).focus({ preventScroll: true });
    sync();
  }
  function close() {
    panel?.remove();
    panel = find = null;
    opened = null;
    box.classList.remove('open');
    sync();
  }
  button.onclick = () => panel ? close() : open();
  box.onkeydown = e => {
    if (!panel) { if (e.key === 'ArrowDown') { e.preventDefault(); open(); } return; }
    e.stopPropagation();
    const go = { ArrowDown: at + 1, ArrowUp: at - 1, PageDown: at + 7, PageUp: at - 7 }[e.key];
    if (go !== undefined) { e.preventDefault(); move(go); }
    else if (e.key === 'Enter' || (e.key === ' ' && !find)) { e.preventDefault(); choose(at); }
    else if (e.key === 'Escape') { close(); button.focus(); }
    else if (e.key === 'Tab') close();
  };
  if (select.closest('.filter-right')) menus.push(sync);
  sync();
}
window.styleMenu = styleMenu;
document.querySelectorAll('.filter-right select,.viva-topic select').forEach(styleMenu);
document.addEventListener('pointerdown', e => { if (opened && !e.target.closest('.menu.open')) opened(); });
// On a phone, the three menus are behind one button, so that the questions start higher up.
const bar = document.querySelector('.filterbar'), toggle = document.createElement('button');
toggle.type = 'button';
toggle.className = 'filter-toggle';
bar.insertBefore(toggle, bar.querySelector('.filter-right'));
function syncToggle() {
  const used = [...bar.querySelectorAll('.menu.changed select')].filter(s => s.id !== 'sortSelect').length, shown = bar.classList.contains('show-filters');
  toggle.innerHTML = svg('M4 6h16M7 12h10M10 18h4') + `<span>Filter${used ? ` (${used})` : ''}</span>`;
  toggle.classList.toggle('changed', used > 0);
  toggle.setAttribute('aria-expanded', shown);
}
toggle.onclick = () => { bar.classList.toggle('show-filters'); syncToggle(); };
window.syncMenus = () => { menus.forEach(sync => sync()); syncToggle(); };
document.querySelectorAll('.filter-right select').forEach(select => select.addEventListener('change', () => setTimeout(syncToggle)));
syncToggle();
if (matchMedia('(max-width: 650px)').matches) document.getElementById('searchInput').placeholder = 'Search questions';
})();
