/* "Study plan": divides the questions over the days until the viva, the most important ones first.
   Today's list is saved, so it stays the same while you work through it. The days after are divided again from what is left. */
window.studyPlan = options => {
  'use strict';
  const { meta, questions, isDone, toggle, esc, changed } = options;
  const KEY = `viva-atlas-${meta.subject}-plan`, HOURS = [1, 2, 3, 4], byId = new Map(questions.map(q => [q.id, q]));
  const place = new Map(questions.map((q, i) => [q.id, i]));
  let editing = false, draft = null, shown = null, everything = false;

  /* ---------- days, counted in local time ---------- */
  const stamp = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => stamp(new Date());
  const later = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
  const dateOf = day => new Date(`${day}T12:00`);
  const daysTo = day => Math.round((Date.parse(day) - Date.parse(today())) / 864e5);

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

  function divide(list, days, hours = plan.hours) {
    // With much time, the days get shorter instead of the plan ending early, but never shorter than 20 minutes.
    const size = Math.max(20, Math.min(hours * 60, time(list) / days)), fits = time(list) <= hours * 60 * days, out = [];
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

  /* ---------- revision, on the viva day or before it ---------- */
  // All questions that are mastered or planned, or only the important ones of them. They have ticks of their own.
  const isRevised = id => !!plan?.revised?.includes(id);
  function pool() {
    const { now, next } = current(), planned = new Set([now, ...next].flat().map(q => q.id));
    const all = questions.filter(q => planned.has(q.id) || isDone(q.id)), top = all.filter(q => q.rank);
    return { all, top, list: everything || !top.length ? all : top };
  }
  // On the viva day itself, the revision comes first.
  const revising = () => !!active() && !editing && (shown === 'viva' || (!shown && daysTo(plan.viva) === 0 && questions.some(q => isDone(q.id))));
  function revise(id) {
    plan.revised = isRevised(id) ? plan.revised.filter(x => x !== id) : [...plan.revised || [], id];
    save();
    changed(false);
  }

  /* ---------- drawing ---------- */
  const plural = n => `${n} question${n === 1 ? '' : 's'}`;
  const countdown = () => { const n = daysTo(plan.viva); return n === 0 ? 'Your viva is today' : n === 1 ? 'Your viva is tomorrow' : `${n} days left`; };
  const doneIn = list => list.filter(q => isDone(q.id)).length;
  const calendar = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 2.8V7M16 2.8V7"/></svg>';

  /* ---------- choosing the day and the time ---------- */
  const LAST = 365, arrow = d => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  function form() {
    if (draft && draft.viva < today()) draft = null;
    draft ||= { viva: active() ? plan.viva : stamp(later(7)), hours: plan?.hours || 2 };
    draft.month ||= draft.viva.slice(0, 7);
    return `<form class="plan-form"><section><h3>When is your viva?</h3><div class="plan-calendar"></div></section>
      <section><h3>How long can you learn each day?</h3>
      <div class="plan-hours">${HOURS.map(h => `<label><input type="radio" name="hours" value="${h}" ${h === draft.hours ? 'checked' : ''}><span>${h} hour${h > 1 ? 's' : ''}</span></label>`).join('')}</div>
      <div class="plan-result" role="status"></div>
      <div class="plan-row"><button class="btn-primary">${active() ? 'Update my plan' : 'Make my plan'}</button>${active() ? '<button type="button" class="ready-clear" data-plan="cancel">Cancel</button>' : ''}</div></section></form>`;
  }
  function calendarHtml() {
    const [year, month] = draft.month.split('-').map(Number), first = new Date(year, month - 1, 1, 12), blanks = (first.getDay() + 6) % 7;
    const now = today(), last = stamp(later(LAST)), length = new Date(year, month, 0).getDate();
    const cells = Array.from({ length }, (_, i) => {
      const day = `${draft.month}-${String(i + 1).padStart(2, '0')}`, on = day === draft.viva;
      return `<button type="button" data-day="${day}" class="${on ? 'on' : day >= now && day < draft.viva ? 'way' : ''}${day === now ? ' now' : ''}" ${i ? '' : `style="grid-column:${blanks + 1}"`} ${day < now || day > last ? 'disabled' : ''} tabindex="${on ? 0 : -1}" aria-pressed="${on}" aria-label="${dateOf(day).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}${day === now ? ', today' : ''}">${i + 1}</button>`;
    });
    // Without a chosen day in this month, the first free one can be reached with the Tab key.
    if (draft.month !== draft.viva.slice(0, 7)) { const at = cells.findIndex(c => !c.includes(' disabled ')); if (at >= 0) cells[at] = cells[at].replace('tabindex="-1"', 'tabindex="0"'); }
    return `<header><strong aria-live="polite">${first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</strong><button type="button" data-month="-1" aria-label="Previous month" ${draft.month <= now.slice(0, 7) ? 'disabled' : ''}>${arrow('m15 5-7 7 7 7')}</button><button type="button" data-month="1" aria-label="Next month" ${draft.month >= last.slice(0, 7) ? 'disabled' : ''}>${arrow('m9 5 7 7-7 7')}</button></header>
      <div class="plan-week" aria-hidden="true">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => `<span>${d}</span>`).join('')}</div><div class="plan-days">${cells.join('')}</div>`;
  }
  function resultHtml() {
    const open = order.filter(q => !isDone(q.id)), days = Math.max(1, daysTo(draft.viva)), split = divide(open, days, draft.hours);
    const count = open.length - split.left.length, left = new Set(split.left.map(q => q.id)), top = open.filter(q => q.rank), topIn = top.filter(q => !left.has(q.id)).length;
    const n = daysTo(draft.viva), when = n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`;
    if (!open.length) return '<strong>You have mastered everything</strong>';
    return `<p>Your viva is <b>${when}</b>, on ${dateOf(draft.viva).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}.</p>
      <strong><b>${count}</b> ${count === open.length && count > 1 ? `questions: all of them` : `of ${plural(open.length)}`}</strong>
      <span class="ready-bar"><i style="width:${count / open.length * 100}%"></i></span>
      <ul><li>${split.days.length > 1 ? `${plural(Math.max(1, Math.round(count / split.days.length)))} a day, ${spell(time(split.days[0]))}` : `${plural(count)} today, ${spell(time(split.days[0]))}`}</li>${top.length ? `<li>${topIn === top.length ? `All ${top.length} most important ones` : `${topIn} of the ${top.length} most important ones`}</li>` : ''}</ul>`;
  }
  // One card for each chapter. The questions of later days can be opened, but not ticked.
  function chapters(list, ahead, again) {
    const ticked = again ? isRevised : isDone;
    return meta.sections.map(s => {
      const own = list.filter(q => q.cat === s.key), done = own.filter(q => ticked(q.id)).length;
      if (!own.length) return '';
      return `<section class="plan-chapter ${done === own.length ? 'complete' : ''}"><header><h3>${esc(s.name)}</h3><span>${ahead ? own.length : `${done} of ${own.length}`}</span></header><ul>${own.map(q => {
        const on = ticked(q.id);
        return `<li class="${on ? 'done' : ''}">${ahead ? '' : `<button type="button" class="plan-tick" data-tick="${q.id}" aria-pressed="${on}" aria-label="${again ? 'Revised' : 'Mastered'}: ${esc(q.title)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></button>`}<button type="button" class="plan-item" data-id="${q.id}"><span>${esc(q.title)}</span>${again ? '' : `<small>${Math.round(minutes.get(q.id))} min</small>`}</button></li>`;
      }).join('')}</ul></section>`;
    }).join('');
  }
  // Returns today's questions, so that "next" stays within them.
  function render(box) {
    if (!active() || editing) { box.innerHTML = `<div class="plan">${form()}</div>`; bind(box); return []; }
    const { now, next, extra } = current(), done = doneIn(now), finished = done === now.length, left = daysTo(plan.viva), from = box.querySelector('.plan-daybar')?.scrollLeft || 0;
    const days = [now, ...next].map((list, i) => ({ list, day: later(i), key: stamp(later(i)) }));
    const again = revising(), at = again ? -1 : Math.max(0, days.findIndex(d => d.key === shown)), upcoming = now.find(q => !isDone(q.id));
    const all = finished && !next.length && !extra.length, more = finished && !all;
    const button = upcoming ? `<button type="button" class="btn-primary plan-start" data-id="${upcoming.id}">${done ? 'Continue' : 'Start'}</button>` : more ? '<button type="button" class="btn-primary" data-plan="more">Learn more today</button>' : '';
    const ready = left < 2 || all ? '<button type="button" class="btn-outline" data-view="checklist">Before the viva</button>' : '';
    const share = now.length ? done / now.length : 1;
    const status = all ? 'You have mastered everything' : finished ? 'Done for today' : `${spell(time(now.filter(q => !isDone(q.id)))).replace('a', 'A')} left today`;
    let card = { done, of: now.length, share, status, upcoming, buttons: button + ready }, body = '';
    if (again) {
      const { all: every, top, list } = pool(), known = list.filter(q => isRevised(q.id)).length, first = list.find(q => !isRevised(q.id));
      // Repeating takes about a third of the time of learning.
      card = { done: known, of: list.length, share: known / list.length, upcoming: first, status: first ? `${spell(time(list.filter(q => !isRevised(q.id))) / 3).replace('a', 'A')} to revise` : 'All revised',
        buttons: `${first ? `<button type="button" class="btn-primary plan-start" data-id="${first.id}">${known ? 'Continue' : 'Start revising'}</button>` : '<button type="button" class="btn-primary" data-plan="again">Revise again</button>'}<button type="button" class="btn-outline" data-view="checklist">Before the viva</button>` };
      body = `<div class="plan-revise"><div><h3>Revision</h3><p>Say each answer aloud, then check it.</p></div>${top.length && top.length < every.length ? `<div class="plan-hours">${[[false, 'Most important', top], [true, 'All', every]].map(([on, name, l]) => `<button type="button" data-all="${on}" aria-pressed="${on === everything}">${name} (${l.length})</button>`).join('')}</div>` : ''}</div>${chapters(list, false, true)}`;
    } else body = chapters(days[at].list, at > 0);
    box.innerHTML = `<div class="plan plan-page">
      <aside class="plan-side"><header><strong>${countdown()}</strong><button type="button" class="ready-clear" data-plan="edit">Change</button></header>
        <div class="plan-ring ${card.share === 1 ? 'full' : ''}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="${card.share * 100} 100" ${card.share ? '' : 'hidden'}/></svg><p><b>${card.done}</b> of ${card.of}</p></div>
        <div class="plan-now"><p role="status">${card.status}</p>${card.upcoming ? `<small>Next: ${esc(card.upcoming.title)}</small>` : ''}</div>
        ${card.buttons ? `<div class="plan-go">${card.buttons}</div>` : ''}</aside>
      <section class="plan-main"><div class="plan-daybar" role="group" aria-label="Days">${days.map((d, i) => `<button type="button" data-show="${d.key}" aria-pressed="${i === at}"><span>${i ? d.day.toLocaleDateString('en-GB', { weekday: 'short' }) : 'Today'}</span><b>${d.day.getDate()}</b><small>${!i && finished ? 'Done' : `${i ? d.list.length : now.length - done} to do`}</small></button>`).join('')}<button type="button" class="plan-viva" data-show="viva" aria-pressed="${again}"><span>${dateOf(plan.viva).toLocaleDateString('en-GB', { weekday: 'short' })}</span><b>${dateOf(plan.viva).getDate()}</b><small>Viva</small></button></div>
      ${body}
      ${extra.length && !again ? `<p class="plan-extra">${plural(extra.length)} ${extra.length === 1 ? "doesn't" : "don't"} fit into your time. The plan leaves out what matters least.</p>` : ''}</section></div>`;
    box.querySelector('.plan-daybar').scrollLeft = from;
    bind(box);
    return now;
  }
  function bind(box) {
    const fields = box.querySelector('.plan-form');
    if (fields) {
      const month = fields.querySelector('.plan-calendar'), result = fields.querySelector('.plan-result');
      const draw = focus => { month.innerHTML = calendarHtml(); result.innerHTML = resultHtml(); if (focus) month.querySelector(focus)?.focus({ preventScroll: true }); };
      const choose = day => { if (day < today() || day > stamp(later(LAST))) return; draft.viva = day; draft.month = day.slice(0, 7); draw(`[data-day="${day}"]`); };
      month.onclick = e => {
        const day = e.target.closest('[data-day]'), turn = e.target.closest('[data-month]');
        if (day) choose(day.dataset.day);
        else if (turn) { const [y, m] = draft.month.split('-').map(Number); draft.month = stamp(new Date(y, m - 1 + +turn.dataset.month, 1, 12)).slice(0, 7); draw(`[data-month="${turn.dataset.month}"]`); }
      };
      month.onkeydown = e => {
        const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], from = e.target.dataset?.day;
        if (!by || !from) return;
        e.preventDefault();
        const d = dateOf(from); d.setDate(d.getDate() + by);
        choose(stamp(d));
      };
      fields.onchange = () => { draft.hours = +fields.hours.value; draw(); };
      fields.onsubmit = e => { e.preventDefault(); plan = { viva: draft.viva, hours: draft.hours, revised: active() ? plan.revised : [] }; editing = false; draft = null; shown = null; save(); changed(true); };
      draw();
    }
    box.querySelectorAll('[data-plan]').forEach(b => {
      b.onclick = () => {
        if (b.dataset.plan === 'more') {
          const { next, extra } = current(), more = next[0] || divide(extra, 1).days[0] || [];
          plan.today.ids.push(...more.map(q => q.id));
          shown = null;
          save();
        } else if (b.dataset.plan === 'again') { plan.revised = []; save(); }
        else { editing = b.dataset.plan === 'edit'; draft = null; }
        changed(!['more', 'again'].includes(b.dataset.plan));
      };
    });
    const again = focus => { changed(false); box.querySelector(focus)?.focus({ preventScroll: true }); };
    box.querySelectorAll('[data-show]').forEach(b => { b.onclick = () => { shown = b.dataset.show; again(`[data-show="${shown}"]`); }; });
    box.querySelectorAll('[data-all]').forEach(b => { b.onclick = () => { everything = b.dataset.all === 'true'; again(`[data-all="${everything}"]`); }; });
    box.querySelectorAll('[data-tick]').forEach(b => { b.onclick = () => { (revising() ? revise : toggle)(+b.dataset.tick); box.querySelector(`[data-tick="${b.dataset.tick}"]`)?.focus({ preventScroll: true }); }; });
  }
  // The line above the chapters on the start page of a project.
  function strip() {
    let title = 'When is your viva?', text = 'Get a plan for every day until then';
    if (active()) { const { now } = current(), done = doneIn(now); title = countdown(); text = done === now.length ? 'Done for today' : `Today: ${done} of ${now.length} mastered`; }
    return `<button type="button" class="plan-strip" data-view="plan">${calendar}<span><strong>${title}</strong><small>${text}</small></span><span aria-hidden="true">→</span></button>`;
  }
  const dayOf = id => { if (!active()) return []; if (revising()) return pool().list; const { now, next } = current(); return [now, ...next].find(list => list.some(q => q.id === id)) || []; };
  // Leaving the page closes the form. A tab that stays open overnight gets the new day.
  let drawn = today();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && drawn !== today()) { drawn = today(); changed(false); } });
  return { render, strip, dayOf, revising, revise, isRevised, leave: () => { editing = false; draft = shown = null; } };
};
