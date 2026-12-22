/* "Practise viva". The student's own AI writes the questions from the notebook, and this page asks them.
   Everything happens in the browser. The viva is only kept in this tab, so that a refresh does not lose it. */
window.practiseViva = options => {
  'use strict';
  const { meta, esc, find, toast, copy } = options, about = window.VIVA_PRACTICE, KEY = `viva-atlas-${meta.subject}-practice`;
  let setup = { level: '1', count: 12, text: '' }, viva = null, box = null, error = '', aloud = false;
  try { ({ setup = setup, viva = null, aloud = false } = JSON.parse(sessionStorage.getItem(KEY)) || {}); } catch {}
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ setup, viva, aloud })); } catch {} };

  /* ---------- the prompt ---------- */
  const FORMAT = `{
  "questions": [
    {
      "question": "one question, as an examiner would say it",
      "topic": "one or two words, for example: overfitting",
      "difficulty": 1,
      "points": [
        {
          "idea": "one thing that a good answer must contain, in one short sentence",
          "words": ["memory", "vram", "out of memory"],
          "if_missing": "a follow-up question that leads to this idea without giving it away"
        }
      ],
      "harder": "a deeper follow-up question for a student who said everything",
      "harder_answer": "its answer in one to three sentences",
      "answer": "a complete, simple answer in two to four sentences"
    }
  ]
}`;
  const prompt = () => `You prepare me for the oral exam (viva) of my ${meta.subject} project. My ${about.work} is attached. If you can't see it, tell me and stop. Don't invent anything.

Read all of it first. Then write ${setup.count} questions that an examiner would ask about MY work.

${setup.level === 'both' ? `${about.levels[1]}\n${about.levels[2]}\nMix both levels.` : about.levels[setup.level]}

Rules for the questions:
- Ask about what is really there. Name my own columns, models, numbers and settings, for example "You set max_depth to 6. Why?"
- Cover different parts: ${about.areas}. Leave out what I didn't do.
- Start with one easy question about the whole project. Include at least two about something weak or missing in my work, and one "what would happen if you changed ...".
- "difficulty" is 1 (easy), 2 (medium) or 3 (hard). Use all three.
- Each question has 2 to 4 "points".
- "words" has 5 to 10 words or short phrases, in lower case. My answer counts for this idea if it contains ONE of them. So write what a student would really say: simple words, technical words and short forms. Leave out words that are already in the question, and words that also fit a wrong answer.
- Everything is in simple English, and correct. If my work contains a mistake, the answer says what would be right.
- Leave out names, roll numbers and other personal data.

Answer with ONE JSON code block in exactly this format, and nothing else:

${FORMAT}`;

  /* ---------- reading the answer of the AI ---------- */
  // Makes strict JSON of what AIs like to write: line breaks inside of texts, and commas before a closing bracket.
  function tidy(source) {
    let out = '', inside = false;
    for (let i = 0; i < source.length; i++) {
      const c = source[i];
      if (inside) {
        if (c === '\\') { out += c + (source[++i] ?? ''); continue; }
        if (c === '"') inside = false;
        out += c === '\n' ? '\\n' : c === '\t' ? '\\t' : c === '\r' ? '' : c;
      } else if (c === '"') { inside = true; out += c;
      } else if (c === ',' && /^\s*[}\]]/.test(source.slice(i + 1, i + 200))) { continue;
      } else out += c;
    }
    return out;
  }
  // Every complete { ... } that has a question. So extra text and a reply that was cut off do no harm.
  function pieces(source) {
    const found = [], starts = [];
    let inside = false, broken = 0;
    for (let i = 0; i < source.length; i++) {
      const c = source[i];
      if (inside) { if (c === '\\') i++; else if (c === '"') inside = false; continue; }
      if (c === '"' && starts.length) inside = true;
      else if (c === '{') starts.push(i);
      else if (c === '}' && starts.length) {
        const part = source.slice(starts.pop(), i + 1);
        if (!/^\{\s*"question"\s*:/.test(part) && !/"question"\s*:/.test(part.replace(/"questions"\s*:[\s\S]*/, ''))) continue;
        try { found.push(JSON.parse(part)); } catch { broken++; }
      }
    }
    return { found, broken: broken + starts.filter(at => /^\{\s*"question"\s*:/.test(source.slice(at, at + 40))).length };
  }
  const line = (value, max = 900) => typeof value === 'string' || typeof value === 'number' ? String(value).trim().slice(0, max) : '';
  function clean(raw) {
    const question = line(raw?.question, 500);
    const points = (Array.isArray(raw?.points) ? raw.points : []).map(p => {
      const words = (Array.isArray(p?.words) ? p.words : String(p?.words ?? '').split(',')).map(w => line(w, 60)).filter(w => stems(w).length);
      return { idea: line(p?.idea, 300), words: words.slice(0, 20), ask: line(p?.if_missing, 400) };
    }).filter(p => p.idea && p.words.length).slice(0, 5);
    if (!question || !points.length) return null;
    return { question, topic: line(raw.topic, 60), difficulty: Math.min(3, Math.max(1, Math.round(+raw.difficulty) || 2)), points, harder: line(raw.harder, 500), harderAnswer: line(raw.harder_answer), answer: line(raw.answer, 1500), log: [], hit: [], asked: [], step: 'new' };
  }
  function read(text) {
    let source = String(text).replace(/^\uFEFF/, '');
    if (!source.trim()) throw Error('Paste the answer of your AI first.');
    if (/"cells"\s*:/.test(source) && /"nbformat"/.test(source)) throw Error('This is your notebook. Give it to your AI together with the prompt, and paste what the AI answers.');
    if (source.includes('You prepare me for the oral exam')) throw Error('This is the prompt. Give it to your AI, and paste what the AI answers.');
    if (!/"questions?"\s*:/.test(source)) source = source.replace(/[\u201C\u201D\u201E]/g, '"');
    if (!/"question"\s*:/.test(source)) throw Error('There are no questions in this text. Copy the whole code block from your AI.');
    const { found, broken } = pieces(tidy(source.slice(Math.max(0, source.search(/[{\[]/)))));
    const list = found.map(clean).filter(Boolean).filter((q, i, all) => all.findIndex(x => x.question === q.question) === i).slice(0, 40);
    if (!list.length) throw Error('The questions are not in the right format. Ask your AI: "Answer again with only the JSON in the format from my prompt."');
    return { list, left: broken + found.length - list.length };
  }

  /* ---------- listening to an answer ---------- */
  // Compares word stems, so that "memorised", "memorising" and a small typing mistake count, too.
  const SPELL = [[/isation/g, 'ization'], [/ise(d|s|r)?\b/g, 'ize$1'], [/ising\b/g, 'izing'], [/our\b/g, 'or']];
  const stem = w => { const s = w.length < 5 ? w.replace(/(?<=\w{3})s$/, '') : w.replace(/ies$/, 'y').replace(/(ing|ed|es|s|ly)$/, m => w.length - m.length >= 3 ? '' : m); return s.length < 4 ? s : s.replace(/([b-df-hj-np-tv-z])\1$/, '$1').replace(/e$/, ''); };
  function stems(text) { return words(text).map(stem); }
  function words(text) {
    let t = String(text).toLowerCase().replace(/[\u2019']/g, '').replace(/[-_/]/g, ' ');
    for (const [from, to] of SPELL) t = t.replace(from, to);
    return (t.match(/\d+(?:\.\d+)?%?|[\p{L}\p{N}]+/gu) || []);
  }
  function near(a, b) {
    if (a === b) return true;
    if (Math.min(a.length, b.length) < 6 || Math.abs(a.length - b.length) > 1 || /\d/.test(a + b)) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    let j = 0;
    while (j < Math.min(a.length, b.length) - i && a.at(-1 - j) === b.at(-1 - j)) j++;
    // One letter wrong, missing or too many, or two neighbours swapped.
    return Math.max(a.length, b.length) - i - j <= 1 || (a.length === b.length && a.length - i - j === 2 && a[i] === b[i + 1] && a[i + 1] === b[i]);
  }
  // The words of a phrase must stand in this order, with at most two others between them.
  function hears(answer, phrase) {
    const said = stems(answer), want = stems(phrase), raw = words(answer), whole = stem(words(phrase).join(''));
    // "over-fitting" and "overfitting", "cross validation" and "crossvalidation" are the same.
    if (whole.length > 5 && (said.some(w => near(w, whole)) || raw.some((w, i) => i && near(stem(raw[i - 1] + w), whole)))) return true;
    return said.some((w, from) => {
      if (!near(w, want[0])) return false;
      let at = from;
      return want.slice(1).every(x => { const next = said.slice(at + 1, at + 4).findIndex(y => near(y, x)); at += next + 1; return next >= 0; });
    });
  }
  const LOST = /^\W*(i\s+)?(really\s+)?(do\s*n[o'\u2019]?t|dont|do not|can\s*n?[o'\u2019]?t|have)\s+(know|remember|say|no idea)\b|^\W*(no idea|idk|not sure|pass|skip)\W*$/i;

  /* ---------- the examiner ---------- */
  const now = () => viva.list[viva.at], missing = q => q.points.map((_, i) => i).filter(i => !q.hit.includes(i));
  const result = q => !missing(q).length && !q.asked.length ? 'strong' : q.hit.length * 2 >= q.points.length ? 'partly' : 'weak';
  const NAMES = { strong: 'Strong', partly: 'Partly', weak: 'Needs work' };
  const say = (who, text) => { now().log.push([who, text]); if (who === 'examiner') speak(text); };
  function start(list) {
    viva = { list, at: 0, order: [], over: false };
    const first = list.findIndex(q => q.difficulty === Math.min(...list.map(x => x.difficulty)));
    ask(first);
  }
  function ask(at) { viva.at = at; viva.order.push(at); viva.draft = ''; now().step = 'main'; say('examiner', now().question); }
  // A strong answer brings a harder question, a weak one an easier one.
  function next() {
    const last = now(), aim = last.difficulty + { strong: 1, partly: 0, weak: -1 }[result(last)];
    const open = viva.list.map((q, i) => i).filter(i => !viva.order.includes(i));
    if (!open.length) { finish(); return; }
    ask(open.reduce((best, i) => Math.abs(viva.list[i].difficulty - aim) < Math.abs(viva.list[best].difficulty - aim) ? i : best));
  }
  function finish() { viva.order = viva.order.filter(i => viva.list[i].step === 'done'); viva.over = true; hush(); }
  function reply(text) {
    const q = now(), lost = !text || LOST.test(text) && text.split(/\s+/).length < 8, before = q.hit.length;
    say('you', text || 'I don\u2019t know.');
    if (q.step === 'harder') { q.step = 'done'; return; }
    if (!lost) q.points.forEach((p, i) => { if (!q.hit.includes(i) && p.words.some(w => hears(text, w))) q.hit.push(i); });
    const open = missing(q).filter(i => !q.asked.includes(i) && q.points[i].ask), heard = q.hit.length > before;
    if (q.step === 'main' && !lost && !heard && !q.pressed && text.split(/\s+/).length < 5) { q.pressed = true; say('examiner', 'That is very short. Can you explain it?'); return; }
    if (open.length && q.asked.length < 2) {
      q.asked.push(open[0]);
      q.step = 'missing';
      say('examiner', `${lost ? 'Let\u2019s go step by step. ' : heard ? 'Good. ' : ''}${q.points[open[0]].ask}`);
    } else if (!missing(q).length && !q.asked.length && q.harder) { q.step = 'harder'; say('examiner', `Right. ${q.harder}`);
    } else q.step = 'done';
  }

  /* ---------- reading aloud, only with voices that are on this device ---------- */
  const voices = () => (window.speechSynthesis?.getVoices() || []).filter(v => v.localService && /^en/i.test(v.lang));
  const hush = () => window.speechSynthesis?.cancel();
  function speak(text) {
    hush();
    const voice = aloud && (voices().find(v => /IN/.test(v.lang)) || voices()[0]);
    if (voice) speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(text), { voice, lang: voice.lang }));
  }
  window.speechSynthesis?.addEventListener?.('voiceschanged', () => { const b = box?.querySelector('[data-viva=aloud]'); if (b) b.hidden = !voices().length; });

  /* ---------- the pages ---------- */
  const tick = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  const choice = (name, options, value) => `<div class="plan-hours">${options.map(([v, label]) => `<label><input type="radio" name="${name}" value="${v}" ${String(v) === String(value) ? 'checked' : ''}><span>${label}</span></label>`).join('')}</div>`;
  const setupHtml = () => `<form class="plan-form viva-setup"><section><h3>Get questions about your notebook</h3>
      <p>Your own AI writes them, for example ChatGPT, Gemini or Claude. Give it your notebook and this prompt.</p>
      ${choice('level', [['1', 'Level 1'], ['2', 'Level 2'], ['both', 'Both']], setup.level)}
      ${choice('count', [[8, '8 questions'], [12, '12'], [16, '16']], setup.count)}
      <button type="button" class="btn-primary" data-viva="copy">Copy the prompt</button>
      <details><summary>See the prompt</summary><pre>${esc(prompt())}</pre></details>
      <p class="viva-note">This website never gets your notebook, but the AI that you choose does. Remove your name and roll number from it first.</p></section>
      <section><h3>Paste its answer here</h3>
      <textarea name="text" spellcheck="false" aria-label="The answer of your AI" placeholder="The whole code block, from { to }">${esc(setup.text)}</textarea>
      <p class="viva-error" role="alert">${esc(error)}</p>
      <div class="plan-row"><button class="btn-primary">Start the viva</button><label class="btn-outline viva-file">Choose a file<input type="file" accept=".json,.txt,.md,application/json,text/plain"></label></div>
      <button type="button" class="ready-clear" data-viva="example">Try it with an example</button></section></form>`;
  function askHtml() {
    const q = now(), done = q.step === 'done', number = viva.order.length;
    return `<div class="viva-room"><header><strong>Question ${number} of ${viva.list.length}</strong><span class="ready-bar"><i style="width:${(number - (done ? 0 : 1)) / viva.list.length * 100}%"></i></span>
        <button type="button" class="ready-clear" data-viva="aloud" aria-pressed="${aloud}" ${voices().length ? '' : 'hidden'}>${aloud ? 'Voice on' : 'Voice off'}</button><button type="button" class="ready-clear" data-viva="end">End viva</button></header>
      <div class="viva-talk" role="log">${q.log.map(([who, text]) => `<p class="${who}"><span class="viva-who">${who === 'you' ? 'You' : 'Examiner'}: </span>${esc(text)}</p>`).join('')}</div>
      ${done ? `<section class="viva-check"><header><h3>${NAMES[result(q)]}</h3><span>${q.hit.length} of ${q.points.length} points</span></header>
          <ul>${q.points.map((p, i) => { const on = q.hit.includes(i); return `<li class="${on ? 'on' : ''}">${tick}<span>${esc(p.idea)}</span>${on ? '' : `<button type="button" data-said="${i}">I said this</button>`}</li>`; }).join('')}</ul>
          ${q.answer ? `<details ${result(q) === 'strong' ? '' : 'open'}><summary>A good answer</summary><p>${esc(q.answer)}</p>${q.log.some(([, t]) => q.harder && t.endsWith(q.harder)) && q.harderAnswer ? `<p><strong>To the harder question:</strong> ${esc(q.harderAnswer)}</p>` : ''}</details>` : ''}
          <button type="button" class="btn-primary" data-viva="next">${viva.order.length < viva.list.length ? 'Next question' : 'See the result'}</button></section>`
        : `<form class="viva-answer"><textarea name="answer" rows="3" aria-label="Your answer" placeholder="Answer as you would say it">${esc(viva.draft || '')}</textarea><div class="plan-row"><button class="btn-primary">Answer</button><button type="button" class="ready-clear" data-viva="lost">I don\u2019t know</button></div></form>`}</div>`;
  }
  function endHtml() {
    const asked = viva.order.map(i => viva.list[i]), points = asked.reduce((n, q) => n + q.points.length, 0), hit = asked.reduce((n, q) => n + q.hit.length, 0);
    const rank = { weak: 0, partly: 1, strong: 2 }, list = [...asked].sort((a, b) => rank[result(a)] - rank[result(b)]), again = asked.filter(q => result(q) !== 'strong').length;
    if (!asked.length) return `<div class="empty"><h3>No question answered yet</h3><div class="plan-row viva-middle"><button type="button" class="btn-primary" data-viva="again-all">Start again</button><button type="button" class="btn-outline" data-viva="new">New questions</button></div></div>`;
    return `<div class="viva-room viva-end"><section class="viva-score"><p><b>${hit}</b> of ${points} points named</p><span class="ready-bar"><i style="width:${hit / points * 100}%"></i></span>
        <div class="plan-row">${again ? `<button type="button" class="btn-primary" data-viva="again">Practise ${again === 1 ? 'the weak one' : `the ${again} weak ones`} again</button>` : ''}<button type="button" class="btn-outline" data-viva="judge">Copy my viva for the AI</button><button type="button" class="btn-outline" data-viva="new">New questions</button></div>
        <p class="viva-note">This page only looks for words. For a real opinion on your answers, paste the copied viva into your AI.</p></section>
      ${list.map(q => { const link = result(q) === 'strong' || !q.topic ? null : find(q.topic, [q.question, ...missing(q).map(i => q.points[i].idea)].join(' ')), open = missing(q); return `<section class="viva-item ${result(q)}"><header><h3>${esc(q.question)}</h3><span>${NAMES[result(q)]}</span></header>${open.length ? `<ul>${open.map(i => `<li>${esc(q.points[i].idea)}</li>`).join('')}</ul>` : ''}${link ? `<button type="button" class="viva-link plan-start" data-id="${link.id}">Learn: ${esc(link.title)}</button>` : ''}</section>`; }).join('')}</div>`;
  }
  const judge = () => `Here is my practice viva for my ${meta.subject} project. Be a strict but friendly examiner. Judge what I meant, not single words.
For each question: a mark from 0 to 5, what was wrong or missing, and one better sentence that I could have said. If I said something wrong, tell me clearly.
At the end: the three topics that I should learn first. Use simple English.

${viva.order.map((i, n) => `Question ${n + 1}\n${viva.list[i].log.map(([who, text]) => `${who === 'you' ? 'Me' : 'Examiner'}: ${text}`).join('\n')}`).join('\n\n')}`;

  function render(target) {
    box = target;
    box.innerHTML = `<div class="plan viva">${!viva ? setupHtml() : viva.over ? endHtml() : askHtml()}</div>`;
    bind();
  }
  const redraw = focus => { save(); render(box); const el = focus && box.querySelector(focus); if (el) { el.focus({ preventScroll: true }); (el.closest('.viva-check,.viva-answer') || el).scrollIntoView({ block: 'nearest', behavior: 'instant' }); } };
  function begin(text) {
    try {
      const { list, left } = read(text);
      error = '';
      setup.text = '';
      start(list);
      if (left) toast(`${list.length} questions are ready. ${left} ${left === 1 ? 'was' : 'were'} not complete and ${left === 1 ? 'is' : 'are'} left out.`);
      redraw('textarea');
      window.scrollTo(0, 0);
    } catch (e) { error = e.message; redraw('[name=text]'); }
  }
  const fresh = q => Object.assign(q, { log: [], hit: [], asked: [], pressed: false, step: 'new' });
  function bind() {
    const form = box.querySelector('.viva-setup'), answer = box.querySelector('.viva-answer');
    if (form) {
      form.onchange = async e => {
        if (e.target.type === 'file') {
          const file = e.target.files[0];
          if (!file) return;
          if (file.size > 2e6) { error = 'This file is too large. Choose the answer of your AI, not your notebook.'; redraw(); return; }
          setup.text = await file.text();
          begin(setup.text);
        } else if (e.target.name === 'level' || e.target.name === 'count') {
          Object.assign(setup, { level: form.level.value, count: +form.count.value });
          form.querySelector('pre').textContent = prompt();
          save();
        }
      };
      form.text.oninput = () => { setup.text = form.text.value; save(); };
      form.onsubmit = e => { e.preventDefault(); begin(form.text.value); };
    }
    if (answer) {
      const field = answer.answer, send = text => { reply(text); viva.draft = ''; redraw(now().step === 'done' ? '[data-viva=next]' : 'textarea'); };
      field.oninput = () => { viva.draft = field.value; save(); };
      // Enter sends, as in a chat. Shift and Enter makes a new line.
      field.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); answer.requestSubmit(); } };
      answer.onsubmit = e => { e.preventDefault(); const text = field.value.trim().slice(0, 4000); if (text) send(text); else field.focus(); };
      answer.querySelector('[data-viva=lost]').onclick = () => send('');
    }
    box.querySelectorAll('[data-said]').forEach(b => { b.onclick = () => { now().hit.push(+b.dataset.said); redraw('[data-viva=next]'); }; });
    const actions = {
      copy: () => copy(prompt(), () => toast('Prompt copied. Now give it to your AI with your notebook.')),
      judge: () => copy(judge(), () => toast('Copied. Now paste it into your AI.')),
      example: () => begin(JSON.stringify(about.example)),
      aloud: () => { aloud = !aloud; if (aloud) speak(now().log.filter(l => l[0] === 'examiner').at(-1)[1]); else hush(); redraw('[data-viva=aloud]'); },
      end: () => { finish(); redraw(); window.scrollTo(0, 0); },
      next: () => { next(); redraw('.viva-answer textarea'); window.scrollTo(0, 0); },
      new: () => { viva = null; redraw(); window.scrollTo(0, 0); },
      again: () => { start(viva.order.map(i => viva.list[i]).filter(q => result(q) !== 'strong').map(fresh)); redraw('textarea'); window.scrollTo(0, 0); },
      'again-all': () => { start(viva.list.map(fresh)); redraw('textarea'); },
    };
    box.querySelectorAll('[data-viva]').forEach(b => { if (actions[b.dataset.viva]) b.onclick = actions[b.dataset.viva]; });
  }
  return { render, leave: hush, read, hears, prompt };
};
