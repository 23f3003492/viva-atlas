/* Study engine in the MLP interface. Expects window.VIVA_DATA from a subject's build.py
   and a page generated from mlp/index.html. */
(() => {
'use strict';
const { meta, questions } = window.VIVA_DATA;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = new Map(questions.map(q => [q.id, q]));
const section = key => meta.sections.find(s => s.key === key);
const TYPES = { theory: 'Theory', demo: 'Show and explain', code: 'Live coding', change: 'Live change' };
const icon = d => `<svg class="icon" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  bookmark: icon('<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>'),
  arrow: icon('<path d="M5 12h14m-6-6 6 6-6 6"/>'),
  check: icon('<path d="m4 12 5 5L20 6"/>'),
  copy: icon('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  down: icon('<path d="m6 9 6 6 6-6"/>'),
  book: icon('<path d="M12 6v14M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2z"/>'),
};
// Search ignores British or American spelling (optimiser, optimizer), hyphens, a plural s and small words such as "what is".
const fold = s => s.toLowerCase().replace(/z/g, 's').replace(/our/g, 'or').replace(/[-\u2013\u2019'?!,"()]/g, '');
const SMALL = new Set('what is are the a an of in to do does did you your how why explain define tell me about and'.split(' '));
const SHORT = { hpt: 'hyperparameter', ohe: 'onehot', lgbm: 'lightgbm', cv: 'crossvalidation', rbac: 'rolebased', spa: 'singlepage' };
const searchWords = text => { const all = fold(text).split(/\s+/).filter(Boolean), main = all.filter(w => !SMALL.has(w)); return main.length ? main : all; };
const joined = s => s.replace(/\s/g, ''), single = w => (w.length > 4 ? w.replace(/s$/, '') : w);
// The words as whole words, with or without a space between them and a plural s.
const whole = words => new RegExp(`\\b${words.map(w => single(w).replace(/[^\w\s]/g, '\\$&')).join('\\s?')}s?(?!\\w)`);
const has = (text, w) => text.includes(w) || (w.length > 5 && joined(text).includes(w)) || (w.length > 4 && w.endsWith('s') && whole([w]).test(text)) || (SHORT[w] ? text.includes(SHORT[w]) : false);
questions.forEach(q => { q.names = fold(q.title); q.search = `${q.names} ${fold([q.say, q.body, q.subtopic].join(' '))}`; });

/* ---------- saved progress ---------- */
const KEY = `viva-atlas-${meta.subject}-v1`, RECALL = 'viva-atlas-recall';
const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, value); return true; } catch { return false; } };
const isMap = v => v && typeof v === 'object' && !Array.isArray(v);
// Merged questions keep their progress under the card they were merged into.
function normalise(raw) {
  const out = { done: {}, bookmarks: {}, notes: {} };
  if (!isMap(raw)) return out;
  if (isMap(raw.notes)) out.notes = raw.notes; // no longer shown, kept so nothing written is lost
  // The old revise list is now part of bookmarks.
  for (const [field, into] of [['done', 'done'], ['bookmarks', 'bookmarks'], ['revise', 'bookmarks']]) {
    if (!isMap(raw[field])) continue;
    for (const [oldId, value] of Object.entries(raw[field])) {
      const id = meta.legacyIds[oldId] ?? oldId;
      if (!byId.has(+id) || !value) continue;
      out[into][id] = true;
    }
  }
  return out;
}
let saved;
try { saved = normalise(JSON.parse(read(KEY) || read(KEY.toLowerCase()) || read(KEY.replace(meta.subject, meta.subject.toUpperCase())) || '{}')); } catch { saved = normalise({}); }
const persist = () => write(KEY, JSON.stringify(saved));
const doneIn = list => list.filter(q => saved.done[q.id]).length;

const state = { view: 'all', level: 'all', type: 'all', sort: 'path', search: '', phase: null, random: false, limit: 35, visible: [], nav: [], open: null, revealed: false };
let recall = read(RECALL) === '1';

/* ---------- small Markdown and code renderer ---------- */
const RULES = {
  python: /(#[^\n]*)|("""[\s\S]*?"""|[rf]?"(?:\\.|[^"\\\n])*"|[rf]?'(?:\\.|[^'\\\n])*')|\b(from|import|as|def|return|if|elif|else|for|in|while|try|except|with|class|pass|lambda|not|and|or|is|None|True|False|raise|continue|break)\b|\b(\d+(?:\.\d+)?)\b|(@?\b[A-Za-z_]\w*(?=\())/g,
  sql: /(--[^\n]*)|('[^'\n]*')|\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|ALTER|ADD|COLUMN|JOIN|LEFT|ON|GROUP|BY|HAVING|ORDER|DESC|AND|OR|LIKE|AS|NOT|NULL|UNIQUE|CHECK|PRIMARY|KEY|INTEGER|TEXT|VARCHAR)\b|\b(\d+)\b|(\bCOUNT(?=\())/g,
  html: /(<!--[\s\S]*?-->|\{#[\s\S]*?#\})|("[^"\n]*")|(\{%[\s\S]*?%\}|\{\{[\s\S]*?\}\})|(?!)()|(<\/?[a-zA-Z!][\w-]*|\/?>)/g,
  css: /(\/\*[\s\S]*?\*\/)|("[^"\n]*")|(@media|!important)|\b(\d+(?:px|%|em)?)|([.#]?[\w-]+(?=\s*\{))/g,
};
RULES.javascript = /(\/\/[^\n]*)|("[^"\n]*"|'[^'\n]*'|`[^`]*`)|\b(const|let|var|function|return|if|else|for|of|in|while|await|async|new|try|catch|finally|throw|typeof|import|export|default|from|this|true|false|null|undefined)\b|\b(\d+)\b|(\b[A-Za-z_]\w*(?=\())/g;
RULES.bash = RULES.powershell = /(#[^\n]*)|("[^"\n]*")|(?!)()|(?!)()|(?!)()/g;
const CLASSES = ['comment', 'string', 'keyword', 'number', 'function'];
function highlight(code, lang) {
  // A .vue file is HTML around one block of JavaScript and one of CSS.
  if (lang === 'vue') return code.split(/(<script[^>]*>[\s\S]*?<\/script>|<style[^>]*>[\s\S]*?<\/style>)/).map(part => {
    const m = part.match(/^(<(script|style)[^>]*>)([\s\S]*)(<\/\2>)$/);
    return m ? highlight(m[1], 'html') + highlight(m[3], m[2] === 'script' ? 'javascript' : 'css') + highlight(m[4], 'html') : highlight(part, 'html');
  }).join('');
  const rule = RULES[lang];
  if (!rule) return esc(code);
  let out = '', at = 0;
  for (const m of code.matchAll(rule)) {
    const cls = CLASSES[m.slice(1).findIndex(g => g !== undefined && g !== '')];
    out += esc(code.slice(at, m.index)) + (cls ? `<span class="tok-${cls}">${esc(m[0])}</span>` : esc(m[0]));
    at = m.index + m[0].length;
  }
  return out + esc(code.slice(at));
}
function inline(text) {
  return text.split(/(`[^`]+`)/).map(part => part.length > 2 && part[0] === '`' ? `<code class="inline-code">${esc(part.slice(1, -1))}</code>`
    : esc(part).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>')).join('');
}
// Bold may wrap inline code, so bold is resolved before code is split out.
function rich(text) {
  return text.split(/(\*\*(?:[^*]|\*(?!\*))+\*\*)/).map(p => /^\*\*.+\*\*$/.test(p) ? `<strong>${inline(p.slice(2, -2))}</strong>` : inline(p)).join('');
}
const FILES = { python: 'example.py', html: 'template.html', vue: 'Component.vue', css: 'style.css', sql: 'query.sql', javascript: 'script.js', json: 'data.json', powershell: 'terminal', bash: 'terminal' };
function codeCell(code, lang) {
  // A token such as a multi-line string can cross lines, so close and reopen its colour at each break.
  const html = highlight(code, lang).replace(/<span class="(tok-\w+)">([^<]*)<\/span>/g, (_, cls, text) => text.split('\n').map(t => `<span class="${cls}">${t}</span>`).join('\n'));
  const file = FILES[lang];
  const lines = html.split('\n').map((line, i) => `<span class="code-line">${file ? `<span class="line-number">${i + 1}</span>` : ''}<span class="line-text">${line || ' '}</span></span>`).join('');
  return `<div class="editor lesson-editor ${file ? '' : 'plain-code'}">${file ? `<div class="editor-head"><div class="editor-file"><span class="editor-file-name">${file}</span></div><button class="copy-code" type="button">${ICON.copy} Copy code</button></div>` : ''}<pre class="codebox"><code>${lines}</code></pre></div>`;
}
function markdown(source) {
  const lines = source.split('\n'), out = [];
  const cells = row => row.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'));
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim().split(' ')[0], code = [];
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) code.push(lines[i]);
      i++;
      out.push(lang === 'drawing' ? `<figure class="drawing">${VIVA_DATA.drawings[code[0]]}</figure>` : codeCell(code.join('\n'), lang));
    } else if (line.startsWith('### ')) { out.push(`<h3>${rich(line.slice(4))}</h3>`); i++;
    } else if (line.startsWith('|')) {
      const rows = [];
      for (; i < lines.length && lines[i].startsWith('|'); i++) rows.push(cells(lines[i]));
      const [head, , ...body] = rows;
      out.push(`<div class="compare-scroll"><table class="compare-table"><thead><tr>${head.map(c => `<th scope="col">${rich(c)}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${r.map(c => `<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d/.test(line), items = [];
      for (; i < lines.length && (ordered ? /^\d+\. / : /^- /).test(lines[i]); i++) items.push(lines[i].replace(/^(- |\d+\. )/, ''));
      out.push(`<${ordered ? 'ol' : 'ul'}>${items.map(t => `<li>${rich(t)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`);
    } else if (/^[TW]: /.test(line)) {
      out.push(line[0] === 'T' ? `<div class="answer-important"><strong>For example</strong><p>${rich(line.slice(3))}</p></div>` : `<div class="answer-important warn"><strong>Watch out</strong><p>${rich(line.slice(3))}</p></div>`);
      i++;
    } else if (!line.trim()) { i++;
    } else {
      const para = [];
      for (; i < lines.length && lines[i].trim() && !/^(```|### |\||- |\d+\. |[TW]: )/.test(lines[i]); i++) para.push(lines[i]);
      out.push(`<p>${rich(para.join(' '))}</p>`);
    }
  }
  return `<div class="md">${out.join('')}</div>`;
}

/* ---------- library ---------- */
const VIEWS = {
  all: { title: `${meta.subject} viva questions` },
  plan: { title: 'Study plan', page: true },
  ...(window.VIVA_PRACTICE ? { viva: { title: 'Practise viva', page: true } } : {}),
  priority: { title: 'Most important', keep: q => q.rank },
  bookmarks: { title: 'Bookmarks', keep: q => saved.bookmarks[q.id] },
  checklist: { title: 'Before the viva', page: true },
  seniors: { title: 'Seniors\u2019 advice', page: true },
};
const cardsOf = key => questions.filter(q => q.cat === key);
const isLesson = id => typeof id === 'string';
const plainChapter = () => section(state.view) && state.sort === 'path' && !state.search && state.level === 'all' && state.type === 'all';
const isHome = () => state.view === 'all' && state.sort === 'path' && !state.search && state.level === 'all' && state.type === 'all';
const tags = q => `${q.levels.map(l => `<span class="tag level${l}">Level ${l}</span>`).join('')}${q.type === 'theory' ? '' : `<span class="tag kind">${TYPES[q.type]}</span>`}`;

// A follow-up question hides its answer, so that the reader can think first. Without an answer, it is only a question.
const selfCheck = text => {
  const [, question, answer] = text.match(/^(.+?)\s*\((.+)\)$/) || [];
  return answer ? `<details><summary>${rich(question)}</summary><p>${rich(answer)}</p></details>` : `<p>${rich(text)}</p>`;
};
function cardHtml(q, i) {
  return `<article class="question-card" data-id="${q.id}" tabindex="0" role="button" aria-label="Open: ${esc(q.title)}"><div class="card-number">${String(i + 1).padStart(2, '0')}</div><div class="card-main"><div class="card-title">${esc(q.title)}</div><div class="card-meta">${tags(q)}${saved.done[q.id] ? '<span class="tag done">Mastered</span>' : ''}</div></div><div class="card-end"><button class="bookmark-small ${saved.bookmarks[q.id] ? 'bookmarked' : ''}" data-bookmark="${q.id}" aria-label="Bookmark" aria-pressed="${!!saved.bookmarks[q.id]}">${ICON.bookmark}</button><span class="card-chevron">${ICON.arrow}</span></div></article>`;
}
function lessonCard(s) {
  return `<article class="question-card lesson-card" data-lesson="${s.key}" tabindex="0" role="button" aria-label="Open the lesson: ${esc(s.name)}"><div class="card-number">${ICON.book}</div><div class="card-main"><div class="card-title">Start with the lesson</div></div><div class="card-end"><span class="card-chevron">${ICON.arrow}</span></div></article>`;
}
// The plan draws itself again after a change. An open question stays open.
const plan = studyPlan({ meta, questions, esc, isDone: id => !!saved.done[id], toggle: id => toggle('done', id), changed: top => { if (state.open != null || !(state.view === 'plan' || isHome())) return; render(); if (top) window.scrollTo(0, 0); } });
// The card that explains a topic best. Its words must be in the title. Then the words of the question decide: rare ones count more, and in the title more than in the answer.
function findQuestion(topic, asked = '') {
  const all = searchWords(topic), main = all.filter(w => !/^(function|score|method|value|step|choice|model|problem)s?$/.test(w)), words = main.length ? main : all, share = w => questions.filter(q => has(q.search, w)).length / questions.length;
  const more = [...new Set(searchWords(asked))].filter(w => w.length > 2 && !words.includes(w)).map(w => [w, -Math.log(share(w) || 1)]);
  const fit = q => more.reduce((n, [w, weight]) => n + (has(q.names, w) ? 2 : has(q.search, w) ? 1 : 0) * weight, 0);
  const list = words.length ? questions.filter(q => q.type === 'theory' && words.every(w => has(q.names, w))) : [];
  return list.map(q => [fit(q), q]).sort((a, b) => b[0] - a[0] || a[1].title.length - b[1].title.length)[0]?.[1];
}
const practice = window.VIVA_PRACTICE && practiseViva({ meta, esc, find: findQuestion, toast: text => toast(text), copy: (text, done) => copyText(text, done) });
function getResults() {
  if (VIEWS[state.view]?.page) return [];
  const s = section(state.view), keep = s ? q => q.cat === s.key : VIEWS[state.view].keep || (() => true), words = searchWords(state.search);
  const list = questions.filter(q => keep(q) && (state.level === 'all' || q.levels.includes(state.level)) && (state.type === 'all' || q.type === state.type)
    && words.every(w => has(q.search, w)));
  // While searching, questions that name the words come before answers that only mention them.
  const pattern = whole(words), phrase = words.map(single).join(''), defines = q => joined(fold(q.title)).replace(/^what(is|are)(an|a|the)?/, '#').startsWith('#' + phrase);
  const named = q => { const exact = pattern.test(q.names); return !exact && !words.every(w => has(q.names, w)) ? 0 : defines(q) ? 3 : exact ? 2 : 1; };
  if (state.search) { list.forEach(q => { q.named = named(q); }); if (state.sort === 'path') list.sort((a, b) => b.named - a.named); }
  if (state.sort === 'important') list.sort((a, b) => (a.rank || 1e4) - (b.rank || 1e4));
  if (state.sort === 'alpha') list.sort((a, b) => a.title.localeCompare(b.title));
  return list;
}
function updateStats() {
  // Only one phase is open at a time, so the whole path fits on screen.
  const phases = [...new Set(meta.sections.map(s => s.phase))];
  $('chapters').innerHTML = phases.map(phase => {
    const list = meta.sections.filter(s => s.phase === phase), open = phase === state.phase;
    return `<button class="phase-btn" data-phase="${esc(phase)}" aria-expanded="${open}"><span>${esc(phase)}</span><span class="chapter-count">${list.reduce((n, s) => n + s.count, 0)}</span>${ICON.down}</button>${open ? `<div class="phase-list">${list.map(s => {
      const done = doneIn(cardsOf(s.key));
      return `<button class="chapter-btn ${done === s.count ? 'complete' : ''}" data-view="${s.key}"><span class="chapter-number">${s.id}</span><span class="chapter-name">${esc(s.name)}</span><span class="chapter-count" title="${done} of ${s.count} mastered">${done ? `${done}/` : ''}${s.count}</span></button>`;
    }).join('')}</div>` : ''}`;
  }).join('');
  const total = doneIn(questions);
  $('navAll').textContent = questions.length;
  $('navBookmarks').textContent = Object.keys(saved.bookmarks).length || '';
  $('progressSide').textContent = `${total} of ${questions.length} mastered`;
  $('sideFill').style.width = `${total / questions.length * 100}%`;
  document.querySelectorAll('.sidebar [data-view],.tabbar [data-view]').forEach(b => { const on = b.dataset.view === state.view; b.classList.toggle('active', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
}
function render() {
  updateStats();
  const s = section(state.view), v = VIEWS[state.view], library = !v?.page;
  $('pageTitle').textContent = s ? s.name : v.title;
  const bare = state.view === 'bookmarks' && !Object.keys(saved.bookmarks).length;
  $('libraryTools').hidden = $('randomBtn').hidden = !library || bare;
  $('pageBody').hidden = library;
  const planned = state.view === 'plan' ? plan.render($('pageBody')) : [];
  if (state.view === 'viva') practice.render($('pageBody'));
  if (!library && !['plan', 'viva'].includes(state.view)) renderAdvice($('pageBody'), meta.subject, state.view);
  const next = meta.sections.find(x => doneIn(cardsOf(x.key)) < x.count);
  $('continueBtn').hidden = state.view !== 'all' || !next;
  if (next) { $('continueBtn').textContent = `${doneIn(questions) ? 'Continue' : 'Start with'} chapter ${+next.id}`; $('continueBtn').title = next.name; $('continueBtn').dataset.view = next.key; }
  document.querySelectorAll('[data-level]').forEach(b => { b.classList.toggle('active', b.dataset.level === state.level); b.setAttribute('aria-pressed', b.dataset.level === state.level); });
  $('typeSelect').value = state.type; $('sortSelect').value = state.sort;
  window.syncMenus?.();
  $('clearSearch').hidden = !state.search;
  const list = state.visible = library ? getResults() : planned, shown = library ? list.slice(0, state.limit) : [], grouped = state.sort === 'path';
  const group = q => state.search ? (q.named ? 'In the question' : 'Mentioned in the answer') : s ? q.subtopic : `${section(q.cat).id}. ${section(q.cat).name}`;
  $('resultCount').textContent = `${list.length.toLocaleString()} question${list.length === 1 ? '' : 's'}`;
  document.querySelector('.results-head').hidden = isHome();
  if (isHome()) { $('questionList').innerHTML = plan.strip() + dashboard(meta.sections, key => doneIn(cardsOf(key))); $('loadMoreWrap').hidden = true; return; }
  if (bare) { $('questionList').innerHTML = `<div class="empty"><h3>No bookmarks yet</h3></div>`; $('loadMoreWrap').hidden = true; return; }
  $('questionList').innerHTML = (plainChapter() ? lessonCard(s) : '') + shown.map((q, i) => `${grouped && (!i || group(shown[i - 1]) !== group(q)) ? `<div class="topic-divider"><span>${esc(group(q))}</span></div>` : ''}${cardHtml(q, i)}`).join('')
    || (library ? '<div class="empty"><h3>No matching cards</h3><p>Try fewer words, or set the filters back to all.</p></div>' : '');
  const after = s && meta.sections[meta.sections.indexOf(s) + 1], more = list.length > state.limit;
  $('loadMoreWrap').hidden = !more && !after;
  $('loadMore').innerHTML = more ? 'Load more questions <span aria-hidden="true">↓</span>' : after ? `Next chapter: ${esc(after.name)} <span aria-hidden="true">→</span>` : '';
  $('loadMore').dataset.next = more ? '' : after?.key || '';
}
function go(view) {
  plan.leave();
  practice?.leave();
  if (view !== 'all') window.countView?.(section(view)?.name ?? VIEWS[view].title);
  state.phase = view === 'all' ? null : section(view)?.phase ?? state.phase;
  Object.assign(state, { view, level: 'all', type: 'all', search: '', limit: 35, sort: view === 'priority' ? 'important' : 'path' });
  $('searchInput').value = '';
  render();
  closeSidebar();
  window.scrollTo(0, 0);
  document.querySelector('.sidebar .active')?.scrollIntoView({ block: 'nearest' });
  setPlace(view === 'all' ? '' : view);
}
// The address stays the same while you move around. The place is only remembered in this tab, so that a refresh returns to it.
const PLACE = `viva-atlas-place-${meta.subject}`;
function setPlace(place) { try { sessionStorage.setItem(PLACE, place); } catch {} }

/* ---------- answer panel ---------- */
let returnTo = null;
// The Back button of a phone closes an open question or the menu, and only then leaves the page. The address stays the same.
const pushLayer = () => { try { if (!history.state?.layer) history.pushState({ layer: true }, ''); } catch {} };
const popLayer = () => { if (history.state?.layer) history.back(); };
window.addEventListener('popstate', () => { closeDetail(); closeSidebar(); });
const placeOf = id => (isLesson(id) ? `lesson-${id}` : `q-${id}`);
function openDetail(id, hide = false) {
  if (isLesson(id) ? !section(id) : !byId.has(id)) return;
  if (state.open == null) { returnTo = id; pushLayer(); }
  // Freeze the order now, so marking a card mastered cannot change what "next" means.
  if (!state.nav.includes(id)) state.nav = [...(plainChapter() ? [state.view] : []), ...(state.view === 'plan' ? plan.dayOf(id) : state.visible).map(q => q.id)];
  if (!state.nav.includes(id)) state.nav = isLesson(id) ? [id, ...cardsOf(id).map(q => q.id)] : cardsOf(byId.get(id).cat).map(q => q.id);
  state.open = id;
  state.random = hide;
  state.revealed = !(recall || hide || revising());
  $('detailPanel').hidden = false;
  $('overlay').classList.add('visible');
  renderDetail();
  $('detailContent').scrollTop = 0;
  // The answer gets the focus, so that no button lights up and the arrow keys scroll it. A pressed button keeps it.
  if (!$('detailPanel').contains(document.activeElement)) $('detailContent').focus({ preventScroll: true });
  setPlace(placeOf(id));
}
function closeDetail() {
  if (state.open == null) return;
  state.open = null;
  popLayer();
  state.nav = [];
  state.random = false;
  $('detailPanel').hidden = true;
  $('overlay').classList.remove('visible');
  setPlace(state.view === 'all' ? '' : state.view);
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
  document.querySelector(isLesson(returnTo) ? '.lesson-card' : `[data-id="${returnTo}"]:is(.question-card,.plan-item)`)?.focus({ preventScroll: true });
}
const block = (title, html) => `<section class="direct-section"><h3>${title}</h3>${html}</section>`;
function renderDetail() {
  const id = state.open, at = state.nav.indexOf(id), lesson = isLesson(id);
  $('detailPosition').textContent = lesson ? 'Lesson' : `${state.nav.filter(x => !isLesson(x)).indexOf(id) + 1} of ${state.nav.filter(x => !isLesson(x)).length}`;
  $('bookmarkDetailBtn').hidden = lesson;
  $('nextRandomBtn').hidden = !state.random;
  $('prevBtn').hidden = $('nextBtn').hidden = state.random;
  $('markDoneBtn').parentElement.classList.toggle('random', state.random);
  $('prevBtn').disabled = at <= 0;
  const following = at >= state.nav.length - 1 ? nextChapter() : null;
  $('nextBtn').disabled = at >= state.nav.length - 1 && !following;
  $('nextBtn').title = following ? `Next chapter: ${following.name}` : 'Next question';
  if (lesson) {
    const s = section(id);
    $('detailContent').innerHTML = `<header class="lesson-title"><h2>${esc(s.name)}</h2></header>${markdown(s.lesson).replace('class="md"', 'class="md direct-section"')}`;
    $('markDoneBtn').classList.remove('completed');
    $('markDoneBtn').innerHTML = `${ICON.arrow} Start the questions`;
    return;
  }
  const q = byId.get(id);
  const answer = state.revealed ? `<section class="answer-direct"><div class="direct-answer">${rich(q.say)}</div></section>${q.body.trim() ? `<section class="direct-section">${markdown(q.body)}</section>` : ''}${q.follow.length ? block('Check yourself', `<div class="self-check">${q.follow.map(selfCheck).join('')}</div>`) : ''}`
    : '<div class="reveal"><button class="btn-primary" id="revealBtn">Show the answer</button></div>';
  $('detailContent').innerHTML = `<header class="lesson-title"><h2>${esc(q.title)}</h2><div class="detail-badges">${tags(q)}</div></header>${answer}`;
  $('bookmarkDetailBtn').classList.toggle('bookmarked', !!saved.bookmarks[id]);
  $('bookmarkDetailBtn').setAttribute('aria-pressed', !!saved.bookmarks[id]);
  const marked = revising() ? plan.isRevised(id) : !!saved.done[id], name = revising() ? 'revised' : 'mastered';
  $('markDoneBtn').classList.toggle('completed', marked);
  $('markDoneBtn').innerHTML = `${ICON.check} ${marked ? name[0].toUpperCase() + name.slice(1) : `Mark as ${name}`}`;
}
function nextChapter() {
  const last = state.nav[state.nav.length - 1];
  return section(state.view) && plainChapter() && last != null ? meta.sections[meta.sections.indexOf(section(state.view)) + 1] : null;
}
function startRandom() {
  // A shuffled deck: nothing repeats until every question has come up.
  const pool = (state.visible.length ? state.visible : questions).map(q => q.id);
  state.nav = pool.map(id => [Math.random(), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  openDetail(state.nav[0], true);
}
function step(by) {
  if (state.random) { const at = state.nav.indexOf(state.open) + by; if (at >= 0) openDetail(state.nav[at % state.nav.length], true); return; }
  const at = state.nav.indexOf(state.open) + by;
  if (at < 0) return;
  if (at < state.nav.length) return openDetail(state.nav[at]);
  const s = nextChapter();
  if (s) { state.nav = []; go(s.key); openDetail(s.key); returnTo = s.key; }
}
// In the revision of the study plan, a question gets a tick of its own and stays mastered.
const revising = () => state.view === 'plan' && plan.revising();
const mark = () => { if (!revising()) return toggle('done'); plan.revise(state.open); refresh(); };
function toggle(field, id = state.open) {
  const on = !saved[field][id];
  if (on) saved[field][id] = true; else delete saved[field][id];
  if (!persist()) toast('Progress could not be saved in this browser');
  refresh();
}
function refresh() {
  // The page behind an open question changes at once, too.
  const y = window.scrollY;
  render();
  window.scrollTo({ top: y, behavior: 'instant' });
  if (state.open == null) return;
  const top = $('detailContent').scrollTop;
  renderDetail();
  $('detailContent').scrollTop = top;
}

/* ---------- controls ---------- */
function toast(message) { const el = $('toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2400); }
function closeSidebar() { if ($('sidebar').classList.contains('show')) popLayer(); $('sidebar').classList.remove('show'); if (state.open == null) $('overlay').classList.remove('visible'); }
function updateTheme(flip) {
  const root = document.documentElement;
  if (flip) { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; write('viva-atlas-theme', root.dataset.theme); }
  const dark = root.dataset.theme === 'dark';
  $('themeIcon').textContent = dark ? '☼' : '☾';
  $('themeToggle').setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  $('themeToggle').setAttribute('aria-pressed', dark);
  document.querySelector('meta[name=theme-color]').content = dark ? '#0b1220' : '#f6f8fc';
}
const copyText = (text, done) => { if (navigator.clipboard) navigator.clipboard.writeText(text).then(done).catch(() => toast('Copying is blocked. Select the text instead.')); else toast('Copying is blocked. Select the text instead.'); };
const options = (map, all) => `<option value="all">${all}</option>${Object.entries(map).map(([k, v]) => `<option value="${esc(k)}">${esc(v)}</option>`).join('')}`;
const filter = change => { Object.assign(state, change, { limit: 35 }); render(); };

$('typeSelect').innerHTML = options(TYPES, 'All types');
$('sortSelect').innerHTML = '<option value="path">Learning order</option><option value="important">Most important</option><option value="alpha">A to Z</option>';
$('typeSelect').onchange = e => filter({ type: e.target.value });
$('sortSelect').onchange = e => filter({ sort: e.target.value });
$('searchInput').oninput = e => { const text = e.target.value; if ($('libraryTools').hidden) { go('all'); e.target.value = text; } filter({ search: text.trim().toLowerCase() }); };
$('clearSearch').onclick = () => { $('searchInput').value = ''; filter({ search: '' }); $('searchInput').focus(); };
$('recallToggle').checked = recall;
$('recallToggle').onchange = e => { recall = e.target.checked; write(RECALL, recall ? '1' : '0'); };
$('randomBtn').onclick = startRandom;
$('nextRandomBtn').onclick = () => step(1);
$('loadMore').onclick = e => { const next = e.currentTarget.dataset.next; if (next) go(next); else { state.limit += 35; render(); } };

document.addEventListener('click', e => {
  const hit = selector => e.target.closest(selector);
  const copy = hit('.copy-code'), phase = hit('[data-phase]'), saves = hit('[data-bookmark]'), level = hit('[data-level]'), view = hit('[data-view]'), card = hit('.question-card,.plan-item,.plan-start');
  if (copy) copyText([...copy.closest('.editor').querySelectorAll('.line-text')].map(l => l.textContent.replace(/^ $/, '')).join('\n'), () => { copy.innerHTML = `${ICON.check} Copied`; setTimeout(() => { copy.innerHTML = `${ICON.copy} Copy code`; }, 1500); });
  else if (phase) { state.phase = state.phase === phase.dataset.phase ? '' : phase.dataset.phase; updateStats(); document.querySelector(`[data-phase="${phase.dataset.phase}"]`).focus({ preventScroll: true }); }
  else if (saves) toggle('bookmarks', +saves.dataset.bookmark);
  else if (level) filter({ level: level.dataset.level });
  else if (view) go(view.dataset.view);
  else if (card) openDetail(card.dataset.lesson || +card.dataset.id);
  else if (hit('#revealBtn')) { state.revealed = true; renderDetail(); }
});
document.addEventListener('keydown', e => {
  if ($('shortcutsDialog').open) return;
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
  if (e.key === 'Escape') { closeDetail(); closeSidebar(); }
  if (e.key === 'Enter' && e.target.classList?.contains('question-card')) openDetail(e.target.dataset.lesson || +e.target.dataset.id);
  if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === '/' && state.open == null) { e.preventDefault(); $('searchInput').focus(); }
  if (state.open == null) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { $('detailContent').focus({ preventScroll: true }); step(e.key === 'ArrowRight' ? 1 : -1); }
  if (e.key.toLowerCase() === 'm' && !isLesson(state.open)) mark();
});
$('detailContent').tabIndex = -1;
$('closeDetail').onclick = closeDetail;
$('markDoneBtn').onclick = () => isLesson(state.open) ? step(1) : mark();
$('bookmarkDetailBtn').onclick = () => toggle('bookmarks');
$('copyLinkBtn').onclick = () => copyText(`${location.href.split('#')[0]}#${placeOf(state.open)}`, () => toast('Question link copied'));
$('prevBtn').onclick = () => step(-1);
$('nextBtn').onclick = () => step(1);
$('openSidebar').onclick = () => { pushLayer(); $('sidebar').classList.add('show'); $('overlay').classList.add('visible'); };
$('closeSidebar').onclick = closeSidebar;
$('overlay').onclick = () => { closeDetail(); closeSidebar(); };
$('themeToggle').onclick = () => updateTheme(true);
$('shortcutsBtn').onclick = () => $('shortcutsDialog').showModal();
$('closeShortcuts').onclick = () => $('shortcutsDialog').close();
$('resetProgress').onclick = () => { if (confirm('Delete all mastered marks and bookmarks for this project?')) { saved = normalise({}); persist(); render(); $('shortcutsDialog').close(); toast('Progress reset'); } };
function openPlace(hash) {
  const match = hash.match(/^(?:q-(\d+)|lesson-(\w+))$/);
  const target = match && (match[2] || +(meta.legacyIds[match[1]] ?? match[1]));
  if (state.open != null && state.open === target) return;
  if (state.open != null) { state.open = null; state.nav = []; $('detailPanel').hidden = true; $('overlay').classList.remove('visible'); }
  if (target && (section(target) || byId.has(target))) { go(isLesson(target) ? target : byId.get(target).cat); openDetail(target); return; }
  go(section(hash) || Object.hasOwn(VIEWS, hash) ? hash : 'all');
}
// A copied question link still opens its question. The address is shortened first, so that Back returns to the short one.
function fromHash() {
  const hash = location.hash.slice(1);
  if (!hash) return false;
  try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
  openPlace(hash);
  return true;
}
function lastPlace() {
  try { return performance.getEntriesByType('navigation')[0]?.type === 'reload' ? sessionStorage.getItem(PLACE) || '' : ''; } catch { return ''; }
}
window.addEventListener('hashchange', fromHash);
persist();
updateTheme(false);
if (!fromHash()) openPlace(lastPlace());
})();
