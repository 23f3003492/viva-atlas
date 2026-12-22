/* Draws "Before the viva", "Seniors' advice" (advice.js) and "Dates, mails and rules" (info.js) for any project. */
window.renderAdvice = (box, subject, view) => {
  'use strict';
  const data = view === 'info' ? window.VIVA_INFO : window.VIVA_ADVICE;
  const text = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/`([^`]+)`/g, '<code>$1</code>');
  const links = s => s.links ? `<div class="tip-links">${s.links.map(([name, chapter]) => `<button type="button" data-view="${chapter}">${text(name)} →</button>`).join('')}</div>` : '';
  if (view === 'checklist') return checklist();

  const list = items => items.map(([a, b]) => `<li><strong>${text(a)}</strong><span>${text(b)}</span></li>`).join('');
  const draw = {
    list: items => `<ul class="tip-list">${list(items)}</ul>`,
    avoid: items => `<ul class="tip-list tip-avoid">${list(items)}</ul>`,
    chips: items => `<ul class="tip-chips">${items.map(i => `<li>${text(i)}</li>`).join('')}</ul>`,
    table: items => `<dl class="tip-table">${items.map(([a, b]) => `<div><dt>${text(a)}</dt><dd>${text(b)}</dd></div>`).join('')}</dl>`,
    mails: items => `<dl class="tip-table tip-mails">${items.map(([a, b]) => `<div><dt><a href="mailto:${text(a)}">${text(a)}</a></dt><dd>${text(b)}</dd></div>`).join('')}</dl>`,
    docs: items => `<ul class="tip-docs">${items.map(([a, b, url]) => `<li><a href="${text(url)}" target="_blank" rel="noopener noreferrer"><strong>${text(a)}</strong><span>${text(b)}</span></a></li>`).join('')}</ul>`,
    compare: items => items.map(([q, a, b, so]) => `<div class="tip-compare"><h4>${text(q)}</h4><div><p>${text(a)}</p><p>${text(b)}</p></div><strong>${text(so)}</strong></div>`).join(''),
  };
  box.onchange = null;
  box.innerHTML = `<div class="advice"><section class="tip-lead"><h3>${text(data.lead.title)}</h3><p>${text(data.lead.text)}</p>${data.lead.test ? `<p class="tip-test"><b>Test yourself</b>${text(data.lead.test)}</p>` : `<p class="tip-test">${text(data.lead.note)}</p>`}</section>${data.sections.map(s => `<section class="tip-section"><h3>${text(s.title)}</h3><div>${s.note ? `<p class="tip-note">${text(s.note)}</p>` : ''}${draw[s.type](s.items)}${links(s)}</div></section>`).join('')}</div>`;

  // On a phone, the sections fold, so that all titles can be seen at once.
  if (matchMedia('(max-width: 650px)').matches) box.querySelectorAll('.tip-section').forEach((section, n) => {
    const title = section.querySelector('h3'), button = document.createElement('button');
    button.type = 'button';
    button.append(...title.childNodes);
    title.append(button);
    const fold = shut => { section.classList.toggle('folded', shut); button.setAttribute('aria-expanded', !shut); };
    button.onclick = () => fold(!section.classList.contains('folded'));
    fold(n > 0);
  });

  function checklist() {
    const key = `viva-atlas-${subject}-checklist`, names = data.checklist.flatMap(g => g.items.map(i => i[0]));
    let ticks = {};
    try { ticks = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
    const save = () => { try { localStorage.setItem(key, JSON.stringify(ticks)); } catch {} };
    const tick = '<span class="ready-tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>';
    box.innerHTML = `<div class="ready"><div class="ready-top"><strong role="status"></strong><span class="ready-bar"><i></i></span><button type="button" class="ready-clear">Clear all</button></div>${data.checklist.map(g => `<section class="ready-group"><header><h3>${text(g.title)}</h3><span></span></header><ul>${g.items.map(([a, b]) => `<li><label class="ready-item"><input type="checkbox" data-tick="${text(a)}">${tick}<span><strong>${text(a)}</strong><small>${text(b)}</small></span></label></li>`).join('')}</ul>${links(g)}</section>`).join('')}</div>`;
    const count = list => list.filter(n => ticks[n]).length;
    const update = () => {
      const done = count(names);
      box.querySelectorAll('[data-tick]').forEach(i => { i.checked = !!ticks[i.dataset.tick]; });
      box.querySelector('.ready-top strong').textContent = done === names.length ? 'You are ready' : `${done} of ${names.length} ready`;
      box.querySelector('.ready-bar i').style.width = `${done / names.length * 100}%`;
      box.querySelector('.ready-clear').hidden = !done;
      box.querySelectorAll('.ready-group').forEach((el, n) => {
        const items = data.checklist[n].items.map(i => i[0]);
        el.classList.toggle('complete', count(items) === items.length);
        el.querySelector('header span').textContent = `${count(items)} of ${items.length}`;
      });
    };
    box.onchange = e => {
      const name = e.target.dataset.tick;
      if (!name) return;
      if (e.target.checked) ticks[name] = true; else delete ticks[name];
      save();
      update();
    };
    box.querySelector('.ready-clear').onclick = () => { ticks = {}; save(); update(); box.querySelector('[data-tick]').focus({ preventScroll: true }); };
    update();
  }
};
