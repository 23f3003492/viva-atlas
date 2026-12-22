/* "Study plan": divides the questions over the days until the viva, the most important ones first.
   Today's list is saved, so it stays the same while you work through it. The days after are divided again from what is left. */
window.studyPlan = options => {
  'use strict';
  const { meta, questions, isDone, card, esc, changed } = options;
  const KEY = `viva-atlas-${meta.subject}-plan`, HOURS = [1, 2, 3, 4], byId = new Map(questions.map(q => [q.id, q]));
  const place = new Map(questions.map((q, i) => [q.id, i])), opened = new Set();
  let editing = false;

  /* ---------- days, counted in local time ---------- */
  const stamp = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => stamp(new Date());
  const later = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
  const daysTo = day => Math.round((Date.parse(day) - Date.parse(today())) / 864e5);
  const dayName = d => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

  /* ---------- what matters, and how long it takes ---------- */
  // Reading, thinking and saying it once: about 90 words a minute, code a little slower.
  const minutes = new Map(questions.map(q => {
    let lines = 0;
    const prose = q.body.replace(/```(.*)\n([\s\S]*?)```/g, (_, lang, code) => { if (lang !== 'drawing') lines += code.split('\n').length - 1; return ''; });
    return [q.id, 1.5 + `${q.say} ${prose}`.split(/\s+/).length / 90 + lines * .1];
  }));
  const time = list => list.reduce((n, q) => n + minutes.get(q.id), 0);
  const spell = min => min < 55 ? `about ${Math.max(5, Math.round(min / 5) * 5)} min` : `about ${Math.round(min / 30) / 2} h`;
  // First the important questions by rank, then the start of every chapter, then its later questions.
  const share = new Map();
  meta.sections.forEach(s => { const rest = questions.filter(q => q.cat === s.key && !q.rank); rest.forEach((q, i) => share.set(q.id, i / rest.length)); });
  const order = [...questions].sort((a, b) => (a.rank || 1e4) - (b.rank || 1e4) || (share.get(a.id) ?? 0) - (share.get(b.id) ?? 0));

  let plan = null;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (/^\d{4}-\d\d-\d\d$/.test(raw?.viva) && HOURS.includes(raw.hours)) plan = raw;
  } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(plan)); } catch {} };
  const active = () => plan && daysTo(plan.viva) >= 0;

  function divide(list, days) {
    // With much time, the days get shorter instead of the plan ending early, but never shorter than 20 minutes.
    const size = Math.max(20, Math.min(plan.hours * 60, time(list) / days)), fits = time(list) <= plan.hours * 60 * days, out = [];
    let at = 0;
    for (let d = 0; d < days && at < list.length; d++) {
      const day = [];
      // If everything fits, the last day takes what rounding left over.
      for (let used = 0; at < list.length && (!day.length || (fits && d === days - 1) || used + minutes.get(list[at].id) / 2 <= size); at++) { day.push(list[at]); used += minutes.get(list[at].id); }
      out.push(day);
    }
    return { days: out, left: list.slice(at) };
  }
  const learningOrder = list => [...list].sort((a, b) => place.get(a.id) - place.get(b.id));
  function current() {
    const left = Math.max(1, daysTo(plan.viva)), day = today();
    if (plan.today?.day !== day || !Array.isArray(plan.today.ids)) {
      plan.today = { day, ids: (divide(order.filter(q => !isDone(q.id)), left).days[0] || []).map(q => q.id) };
      save();
    }
    const ids = new Set(plan.today.ids), rest = order.filter(q => !isDone(q.id) && !ids.has(q.id));
    const next = left > 1 ? divide(rest, left - 1) : { days: [], left: rest };
    return { now: learningOrder(plan.today.ids.map(id => byId.get(id)).filter(Boolean)), next: next.days.map(learningOrder), extra: next.left };
  }

  /* ---------- drawing ---------- */
  const plural = n => `${n} question${n === 1 ? '' : 's'}`;
  const countdown = () => { const n = daysTo(plan.viva); return n === 0 ? 'Your viva is today' : n === 1 ? 'Your viva is tomorrow' : `${n} days left`; };
  const doneIn = list => list.filter(q => isDone(q.id)).length;
  const calendar = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 2.8V7M16 2.8V7"/></svg>';

  function form() {
    const day = active() ? plan.viva : '', hours = plan?.hours || 2;
    return `<form class="plan-form"><h3>When is your viva?</h3>
      <div class="plan-row">${[['Tomorrow', 1], ['In 3 days', 3], ['In 1 week', 7], ['In 2 weeks', 14]].map(([name, n]) => `<button type="button" class="pill" data-day="${stamp(later(n))}">${name}</button>`).join('')}<input type="date" name="viva" required min="${today()}" max="${stamp(later(365))}" value="${day}" aria-label="Date of your viva"></div>
      <h3>How long can you learn each day?</h3>
      <div class="plan-row">${HOURS.map(h => `<label class="plan-hours"><input type="radio" name="hours" value="${h}" ${h === hours ? 'checked' : ''}><span class="pill">${h} hour${h > 1 ? 's' : ''}</span></label>`).join('')}</div>
      <div class="plan-row"><button class="btn-primary">${active() ? 'Change my plan' : 'Make my plan'}</button>${active() ? '<button type="button" class="ready-clear" data-plan="cancel">Cancel</button>' : ''}</div></form>`;
  }
  // Returns today's questions, so that "next" stays within them.
  function render(box) {
    if (!active() || editing) { box.innerHTML = `<div class="plan">${form()}</div>`; bind(box); return []; }
    const { now, next, extra } = current(), done = doneIn(now), finished = done === now.length;
    const chapter = q => meta.sections.find(s => s.key === q.cat);
    const ready = '<button type="button" class="btn-outline" data-view="checklist">Before the viva</button>';
    const status = !now.length || (finished && !next.length && !extra.length) ? 'You have mastered everything' : finished ? 'Done for today' : `Today: ${done} of ${now.length} mastered`;
    box.innerHTML = `<div class="plan">
      <div class="plan-top"><div><strong>${countdown()}</strong><button type="button" class="ready-clear" data-plan="edit">Change</button></div><p role="status">${status}${finished ? '' : `<span>${spell(time(now.filter(q => !isDone(q.id))))} left</span>`}</p><span class="ready-bar"><i style="width:${now.length ? done / now.length * 100 : 100}%"></i></span>${finished ? '' : `<button type="button" class="btn-primary plan-start" data-id="${now.find(q => !isDone(q.id)).id}">${done ? 'Continue' : 'Start'}</button>`}</div>
      ${finished && (next.length || extra.length) ? `<div class="plan-row"><button type="button" class="btn-primary" data-plan="more">Learn more today</button>${daysTo(plan.viva) < 2 ? ready : ''}</div>` : daysTo(plan.viva) < 2 || !next.length && finished ? `<div class="plan-row">${ready}</div>` : ''}
      <div class="question-list">${now.map((q, i) => `${!i || now[i - 1].cat !== q.cat ? `<div class="topic-divider"><span>${esc(`${chapter(q).id}. ${chapter(q).name}`)}</span></div>` : ''}${card(q, i)}`).join('')}</div>
      ${next.length ? `<section class="plan-next"><h3>Next days</h3>${next.map((list, i) => { const day = later(i + 1), key = stamp(day); return `<details data-next="${key}" ${opened.has(key) ? 'open' : ''}><summary><strong>${i ? dayName(day) : 'Tomorrow'}</strong><span>${plural(list.length)}, ${spell(time(list))}</span></summary><ul>${list.map(q => `<li><button type="button" class="plan-item" data-id="${q.id}">${esc(q.title)}</button></li>`).join('')}</ul></details>`; }).join('')}</section>` : ''}
      ${extra.length ? `<p class="plan-extra">${plural(extra.length)} ${extra.length === 1 ? "doesn't" : "don't"} fit into your time. The plan leaves out what matters least.</p>` : ''}</div>`;
    bind(box);
    return now;
  }
  function bind(box) {
    const fields = box.querySelector('.plan-form');
    if (fields) {
      const mark = () => fields.querySelectorAll('[data-day]').forEach(b => { b.classList.toggle('active', b.dataset.day === fields.viva.value); b.setAttribute('aria-pressed', b.dataset.day === fields.viva.value); });
      fields.querySelectorAll('[data-day]').forEach(b => { b.onclick = () => { fields.viva.value = b.dataset.day; mark(); }; });
      fields.viva.oninput = mark;
      fields.onsubmit = e => { e.preventDefault(); plan = { viva: fields.viva.value, hours: +fields.hours.value }; editing = false; opened.clear(); save(); changed(true); };
      mark();
    }
    box.querySelectorAll('[data-plan]').forEach(b => {
      b.onclick = () => {
        if (b.dataset.plan === 'more') {
          const { next, extra } = current(), more = next[0] || divide(extra, 1).days[0] || [];
          plan.today.ids.push(...more.map(q => q.id));
          save();
        } else editing = b.dataset.plan === 'edit';
        changed(b.dataset.plan !== 'more');
      };
    });
    box.querySelectorAll('[data-next]').forEach(d => { d.ontoggle = () => { if (d.open) opened.add(d.dataset.next); else opened.delete(d.dataset.next); }; });
  }
  // The line above the chapters on the start page of a project.
  function strip() {
    let title = 'When is your viva?', text = 'Get a plan for every day until then';
    if (active()) { const { now } = current(), done = doneIn(now); title = countdown(); text = done === now.length ? 'Done for today' : `Today: ${done} of ${now.length} mastered`; }
    return `<button type="button" class="plan-strip" data-view="plan">${calendar}<span><strong>${title}</strong><small>${text}</small></span><span aria-hidden="true">→</span></button>`;
  }
  const dayOf = id => { if (!active()) return []; const { now, next } = current(); return [now, ...next].find(list => list.some(q => q.id === id)) || []; };
  // Leaving the page closes the form. A tab that stays open overnight gets the new day.
  let drawn = today();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && drawn !== today()) { drawn = today(); changed(false); } });
  return { render, strip, dayOf, leave: () => { editing = false; } };
};
