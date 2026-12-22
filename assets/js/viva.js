/* "Practise viva". The student's own AI writes the questions and a review from the notebook, and this page asks them.
   Everything happens in the browser. It is only kept in this tab, so that a refresh does not lose it. */
window.practiseViva = options => {
  'use strict';
  const { meta, esc, find, toast, copy } = options, about = window.VIVA_PRACTICE, KEY = `viva-atlas-${meta.subject}-practice-2`;
  // bank: all questions and the review from the AI. viva: the round that is running. pick: what the next round should be.
  let setup = { level: '1', count: 20, text: '' }, bank = null, viva = null, pick = { kind: 'mixed', count: 10 }, aloud = false, box = null, error = '';
  try { ({ setup = setup, bank = null, viva = null, pick = pick, aloud = false } = JSON.parse(sessionStorage.getItem(KEY)) || {}); } catch {}
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ setup, bank, viva, pick, aloud })); } catch {} };

  /* ---------- the prompts ---------- */
  const FORMAT = `{
  "review": [
    {
      "problem": "one weakness, mistake or contradiction, in one short sentence",
      "where": "the cell, section or line where it is",
      "why": "why it matters, in one or two sentences",
      "fix": "what I should change, as exactly as possible",
      "serious": "high"
    }
  ],
  "questions": [
    {
      "question": "one question, as an examiner would say it",
      "topic": "one or two words, for example: overfitting",
      "difficulty": "easy",
      "weak_spot": false,
      "points": [
        {
          "idea": "one thing that a good answer must contain, in one short sentence",
          "words": ["memory", "vram", "out of memory", "does not fit", "too big for the gpu"],
          "if_missing": "a follow-up question that leads to this idea without giving it away",
          "if_missing_words": ["words that a right reply to this follow-up contains"]
        }
      ],
      "harder": "a deeper follow-up question for a student who said everything",
      "harder_answer": "its answer in one to three sentences",
      "answer": "a complete, simple answer in two to four sentences"
    }
  ]
}`;
  const prompt = () => `You prepare me for the oral exam (viva) of my ${meta.subject} project. My ${about.work} is attached. If you can't see it, tell me and stop. Don't invent anything.

Read all of it first. Then do two things: review my work, and write ${setup.count} questions that an examiner would ask about MY work.

${setup.level === 'both' ? `${about.levels[1]}\n${about.levels[2]}\nMix both levels.` : about.levels[setup.level]}

The review:
- Look for what an examiner would attack: ${about.weak}.
- Also look for contradictions, for example text that says something else than the code or the numbers.
- 4 to 10 entries, the most serious first. "serious" is "high", "medium" or "low". Only real problems that you can point at. If there are fewer, write fewer.

The questions:
- Ask about what is really there. Name my own columns, models, numbers and settings, for example "You set max_depth to 6. Why?"
- Cover different parts: ${about.areas}. Leave out what I didn't do.
- Start with one easy question about the whole project.
- For every problem in the review, write at least one question in which the examiner asks about it, such as "Why is it that ...?" or "Here you say ..., but there ... Which one is right?" Set "weak_spot" to true for these.
- "difficulty" is "easy", "medium" or "hard". Use about a third of each.
- Each question has 2 to 4 "points". Only ask for a point if the question really asks for it.
- "words" decides if my answer counts, so be generous. Write 8 to 15 words or short phrases, in lower case. My answer counts if it contains ONE of them. Think of a nervous student who answers in five words: simple words, technical words, short forms, other names for the same thing, and the names from my notebook, for example "price tier", "tiers", "four classes", "categories". Leave out words that also fit a wrong answer.
- "if_missing" can't be answered with yes or no. "if_missing_words" has 5 to 10 words that a right reply to it contains.
- Everything is in simple English, and correct. If my work contains a mistake, "answer" says what would be right and how I can admit it calmly.
- Leave out names, roll numbers and other personal data.

Answer with ONE JSON code block in exactly this format, and nothing else:

${FORMAT}`;
  const transcript = () => viva.order.map((i, n) => `Question ${n + 1}\n${viva.list[i].log.map(([who, text]) => `${who === 'you' ? 'Me' : 'Examiner'}: ${text}`).join('\n')}\nA good answer would be: ${viva.list[i].answer}`).join('\n\n');
  const judge = () => `Here is my practice viva for my ${meta.subject} project. Mark it like a fair examiner. Judge what I meant, not single words: short but right is right, also with typing mistakes. If I said something wrong, tell me clearly.

Answer with ONE JSON code block in exactly this format, and nothing else. "marks" has one entry for each question, in the same order. Use simple English.

{
  "marks": [
    { "question": 1, "percent": 70, "comment": "what was right, and what was wrong or missing", "better": "one sentence that I could have said" }
  ],
  "learn_first": ["the most important topic to learn", "the second", "the third"]
}

${transcript()}`;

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
  // Every complete { ... } that has the wanted name directly inside. So extra text and a reply that was cut off do no harm.
  function pieces(source, name) {
    const found = [], starts = [], first = new RegExp(`^\\{\\s*"${name}"\\s*:`);
    let inside = false, broken = 0;
    for (let i = 0; i < source.length; i++) {
      const c = source[i];
      if (inside) { if (c === '\\') i++; else if (c === '"') inside = false; continue; }
      if (c === '"' && starts.length) inside = true;
      else if (c === '{') starts.push({ at: i, named: false });
      else if (c === '}' && starts.length) {
        const { at } = starts.pop(), part = source.slice(at, i + 1);
        if (part.length > 60000 || !part.includes(`"${name}"`)) continue;
        try { const value = JSON.parse(part); if (Object.hasOwn(value, name)) found.push(value); } catch { if (first.test(part)) broken++; }
      }
    }
    return { found, broken: broken + starts.filter(s => first.test(source.slice(s.at, s.at + 60))).length };
  }
  const line = (value, max = 900) => typeof value === 'string' || typeof value === 'number' ? String(value).trim().slice(0, max) : '';
  const list = value => (Array.isArray(value) ? value : String(value ?? '').split(',')).map(w => line(w, 60)).filter(w => stems(w).length).slice(0, 25);
  const LEVELS = ['easy', 'medium', 'hard'];
  function clean(raw) {
    const question = line(raw?.question, 500), level = String(raw?.difficulty ?? '').toLowerCase();
    const points = (Array.isArray(raw?.points) ? raw.points : []).map(p => ({ idea: line(p?.idea, 300), words: list(p?.words), ask: line(p?.if_missing, 400), askWords: list(p?.if_missing_words) })).filter(p => p.idea && p.words.length).slice(0, 5);
    if (!question || !points.length) return null;
    const difficulty = LEVELS.includes(level) ? LEVELS.indexOf(level) + 1 : Math.min(3, Math.max(1, Math.round(+level) || 2));
    return { question, topic: line(raw.topic, 60), difficulty, weak: raw.weak_spot === true || raw.weak_spot === 'true', points, harder: line(raw.harder, 500), harderAnswer: line(raw.harder_answer), answer: line(raw.answer, 1500) };
  }
  function sourceOf(text) {
    let source = String(text).replace(/^\uFEFF/, '');
    if (!/"\w+"\s*:/.test(source)) source = source.replace(/[\u201C\u201D\u201E]/g, '"');
    return tidy(source.slice(Math.max(0, source.search(/[{[]/))));
  }
  function read(text) {
    const raw = String(text);
    if (!raw.trim()) throw Error('Paste the answer of your AI first.');
    if (/"cells"\s*:/.test(raw) && /"nbformat"/.test(raw)) throw Error('This is your notebook. Give it to your AI together with the prompt, and paste what the AI answers.');
    if (raw.includes('You prepare me for the oral exam')) throw Error('This is the prompt. Give it to your AI, and paste what the AI answers.');
    const source = sourceOf(raw);
    if (!/"question"\s*:/.test(source)) throw Error('There are no questions in this text. Copy the whole code block from your AI.');
    const { found, broken } = pieces(source, 'question');
    const questions = found.map(clean).filter(Boolean).filter((q, i, all) => all.findIndex(x => x.question === q.question) === i).slice(0, 60);
    if (!questions.length) throw Error('The questions are not in the right format. Ask your AI: "Answer again with only the JSON in the format from my prompt."');
    const review = pieces(source, 'problem').found.map(r => ({ problem: line(r.problem, 300), where: line(r.where, 200), why: line(r.why, 600), fix: line(r.fix, 600), serious: ['high', 'medium', 'low'].includes(String(r.serious).toLowerCase()) ? String(r.serious).toLowerCase() : 'medium' }))
      .filter((r, i, all) => r.problem && all.findIndex(x => x.problem === r.problem) === i).slice(0, 15);
    const rank = { high: 0, medium: 1, low: 2 };
    return { list: questions, review: review.sort((a, b) => rank[a.serious] - rank[b.serious]), left: broken + found.length - questions.length };
  }
  function readMarks(text) {
    if (!String(text).trim()) throw Error('Paste the marks from your AI first.');
    const source = sourceOf(text), marks = pieces(source, 'percent').found, start = source.search(/\{[^{]*"marks"/);
    let learn = [];
    try { learn = list(JSON.parse(source.match(/"learn_first"\s*:\s*(\[[^\]]*\])/)[1])); } catch {}
    const right = marks.filter(m => Number.isFinite(parseFloat(m.percent))).map((m, i) => ({ at: (Math.round(+m.question) || i + 1) - 1, percent: Math.min(100, Math.max(0, Math.round(parseFloat(m.percent)))), comment: line(m.comment), better: line(m.better) })).filter(m => viva.order[m.at] !== undefined);
    if (!right.length) throw Error(start < 0 ? 'There are no marks in this text. Copy the whole code block from your AI.' : 'The marks are not complete. Ask your AI to answer again with only the JSON.');
    return { right, learn };
  }

  /* ---------- listening to an answer ---------- */
  // Compares word stems, so that "memorised", "memorising" and a small typing mistake count, too.
  const SPELL = [[/isation/g, 'ization'], [/ise(d|s|r)?\b/g, 'ize$1'], [/ising\b/g, 'izing'], [/our\b/g, 'or']];
  const stem = w => { const s = w.length < 5 ? w.replace(/(?<=\w{3})s$/, '') : w.replace(/ies$/, 'y').replace(/(ing|ed|es|s|ly)$/, m => w.length - m.length >= 3 ? '' : m); return s.length < 4 ? s : s.replace(/([b-df-hj-np-tv-z])\1$/, '$1').replace(/e$/, ''); };
  const NUMBERS = { one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10' };
  function words(text) {
    let t = String(text).toLowerCase().replace(/[\u2019']/g, '').replace(/(?<=\d),(?=\d{3})/g, '').replace(/[-_/]/g, ' ');
    for (const [from, to] of SPELL) t = t.replace(from, to);
    return (t.match(/\d+(?:\.\d+)?%?|[\p{L}\p{N}]+/gu) || []).map(w => NUMBERS[w] || w);
  }
  const stems = text => words(text).map(stem);
  const SMALL = new Set(stems('a an and are as at be because been but by can could did do does each every for from had has have how i if in into is it its just like make more most my need no not of on one only or other our same should so such than that the their them then there these they this to too use used using was we were what when where which who why will with would you your very also all any some it\u2019s thing things get gets give gives way'));
  const content = text => [...new Set(stems(text))].filter(w => !SMALL.has(w) && (w.length > 1 || /\d/.test(w)));
  function near(a, b) {
    if (a === b) return true;
    if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1 || /\d/.test(a + b)) return false;
    let i = 0, j = 0;
    while (i < a.length && a[i] === b[i]) i++;
    while (j < Math.min(a.length, b.length) - i && a.at(-1 - j) === b.at(-1 - j)) j++;
    // One letter wrong, missing or too many, or two neighbours swapped. In a short word, the beginning must be right.
    if (Math.min(a.length, b.length) < 6 && i < 3) return false;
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

  /* ---------- marking ---------- */
  // A named point counts fully, after a helping question a bit less. Otherwise, the words that fit the idea give a part of it.
  const HELPED = .75;
  const knows = (q, w) => q.said.some(x => near(x, w));
  function part(q, p) {
    const idea = content(p.idea), share = idea.length ? idea.filter(w => knows(q, w)).length / idea.length : 0;
    const phrase = Math.max(0, ...p.words.map(content).filter(w => w.length > 1).map(w => w.filter(x => knows(q, x)).length / w.length));
    const score = Math.min(.7, Math.max(share * 1.3, phrase * .7));
    return score < .15 ? 0 : score;
  }
  const point = (q, i) => Math.max(q.got[i] || 0, part(q, q.points[i]));
  function percent(q) {
    if (q.mark) return q.mark.percent;
    const named = q.points.reduce((n, _, i) => n + point(q, i), 0) / q.points.length, good = content(q.answer), heard = good.filter(w => knows(q, w)).length;
    // What fits the good answer lifts the rest a little, because a right answer can be said in many ways.
    return Math.round(100 * (named + (1 - named) * .5 * (good.length ? Math.min(1, heard / Math.min(6, good.length)) : 0)));
  }
  const result = q => percent(q) >= 80 ? 'strong' : percent(q) >= 40 ? 'partly' : 'weak';
  const NAMES = { strong: 'Strong', partly: 'Partly right', weak: 'Needs work' };
  const average = all => all.length ? Math.round(all.reduce((n, q) => n + percent(q), 0) / all.length) : 0;

  /* ---------- the examiner ---------- */
  const now = () => viva.list[viva.at], missing = q => q.points.map((_, i) => i).filter(i => (q.got[i] || 0) < HELPED);
  const say = (who, text) => { now().log.push([who, text]); if (who === 'examiner') speak(text); };
  const fresh = q => ({ ...q, log: [], got: {}, said: [], asked: [], pressed: false, step: 'new', mark: null });
  const KINDS = { mixed: ['Mixed', () => true], easy: ['Easy', q => q.difficulty === 1], medium: ['Medium', q => q.difficulty === 2], hard: ['Hard', q => q.difficulty === 3], weak: ['Weak spots', q => q.weak] };
  const pool = kind => bank.list.filter(KINDS[kind][1]);
  // New questions first, then the ones that went worst.
  const choose = () => pool(pick.kind).map((q, i) => [q.best ?? -1, i, q]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, pick.count).map(x => x[2]);
  function start(questions) {
    viva = { list: questions.map(fresh), at: 0, order: [], over: false };
    ask(viva.list.findIndex(q => q.difficulty === Math.min(...viva.list.map(x => x.difficulty))));
  }
  function ask(at) { viva.at = at; viva.order.push(at); viva.draft = ''; now().step = 'main'; say('examiner', now().question); }
  // A strong answer brings a harder question, a weak one an easier one.
  function next() {
    const last = now(), aim = last.difficulty + { strong: 1, partly: 0, weak: -1 }[result(last)];
    const open = viva.list.map((q, i) => i).filter(i => !viva.order.includes(i));
    if (!open.length) { finish(); return; }
    ask(open.reduce((best, i) => Math.abs(viva.list[i].difficulty - aim) < Math.abs(viva.list[best].difficulty - aim) ? i : best));
  }
  function remember() { viva.order.forEach(i => { const own = bank.list.find(q => q.question === viva.list[i].question); if (own) own.best = percent(viva.list[i]); }); }
  function finish() { viva.order = viva.order.filter(i => viva.list[i].step === 'done'); viva.over = true; remember(); hush(); }
  function reply(text) {
    const q = now(), lost = !text || LOST.test(text) && text.split(/\s+/).length < 8, before = q.points.reduce((n, _, i) => n + point(q, i), 0);
    const heardBefore = new Set(q.log.filter(l => l[0] === 'examiner').flatMap(l => stems(l[1]))), last = q.asked.at(-1);
    say('you', text || 'I don\u2019t know.');
    if (q.step === 'harder') { q.step = 'done'; return; }
    if (!lost) {
      // Repeating the words of the examiner does not count.
      q.said.push(...content(text).filter(w => !heardBefore.has(w) && !q.said.includes(w)));
      q.points.forEach((p, i) => {
        const helped = q.asked.includes(i);
        const own = w => hears(text, w) && stems(w).some(x => !heardBefore.has(x));
        if (p.words.some(own) || (q.step === 'missing' && i === last && p.askWords.some(own))) q.got[i] = Math.max(q.got[i] || 0, helped ? HELPED : 1);
      });
    }
    const open = missing(q).filter(i => !q.asked.includes(i) && q.points[i].ask).sort((a, b) => point(q, a) - point(q, b)), better = q.points.reduce((n, _, i) => n + point(q, i), 0) > before + .05;
    if (q.step === 'main' && !lost && !better && !q.pressed && text.split(/\s+/).length < 5) { q.pressed = true; say('examiner', 'That is very short. Can you explain it?'); return; }
    if (open.length && q.asked.length < 2) {
      q.asked.push(open[0]);
      q.step = 'missing';
      say('examiner', `${lost ? 'Let\u2019s go step by step. ' : better ? 'Good. ' : ''}${q.points[open[0]].ask}`);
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
  const tick = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>', half = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>';
  const plural = n => `${n} question${n === 1 ? '' : 's'}`;
  const choice = (name, all, value) => `<div class="plan-hours">${all.map(([v, label, off]) => `<label><input type="radio" name="${name}" value="${v}" ${String(v) === String(value) ? 'checked' : ''} ${off ? 'disabled' : ''}><span>${label}</span></label>`).join('')}</div>`;
  const slider = (name, value, min, max, step, label) => `<label class="viva-count"><span>${label} <output>${value}</output></span><input type="range" name="${name}" min="${min}" max="${max}" step="${step}" value="${value}" ${min === max ? 'disabled' : ''}></label>`;
  const tags = q => `<span class="tag viva-${LEVELS[q.difficulty - 1]}">${KINDS[LEVELS[q.difficulty - 1]][0]}</span>${q.weak ? '<span class="tag viva-spot">Weak spot</span>' : ''}`;

  const setupHtml = () => `<form class="plan-form viva-setup"><section><h3>Get questions about your notebook</h3>
      <p>Your own AI writes them, for example ChatGPT, Gemini or Claude. It also tells you what is weak in your notebook. Give it your notebook and this prompt.</p>
      ${choice('level', [['1', 'Level 1'], ['2', 'Level 2'], ['both', 'Both']], setup.level)}
      ${slider('count', setup.count, 5, 40, 5, 'Questions:')}
      <button type="button" class="btn-primary" data-viva="copy">Copy the prompt</button>
      <details><summary>See the prompt</summary><pre>${esc(prompt())}</pre></details>
      <p class="viva-note">This website never gets your notebook, but the AI that you choose does. Remove your name and roll number from it first.</p></section>
      <section><h3>Paste its answer here</h3>
      <textarea name="text" spellcheck="false" aria-label="The answer of your AI" placeholder="The whole code block, from { to }">${esc(setup.text)}</textarea>
      <p class="viva-error" role="alert">${esc(error)}</p>
      <div class="plan-row"><button class="btn-primary">Continue</button><label class="btn-outline viva-file">Choose a file<input type="file" accept=".json,.txt,.md,application/json,text/plain"></label></div>
      <button type="button" class="ready-clear" data-viva="example">Try it with an example</button></section></form>`;

  const reviewHtml = () => `<h3>What to improve in your notebook</h3>
      ${bank.review.length ? `<p>Your AI found ${bank.review.length === 1 ? 'one thing' : `${bank.review.length} things`}. Check each one before you change something, because an AI can be wrong.</p>
        <div class="viva-review">${bank.review.map((r, i) => `<details ${i ? '' : 'open'}><summary><span>${esc(r.problem)}</span><b class="viva-${r.serious}">${{ high: 'Serious', medium: 'Medium', low: 'Small' }[r.serious]}</b></summary><dl>${[['Where', r.where], ['Why it matters', r.why], ['What to do', r.fix]].filter(x => x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></details>`).join('')}</div>`
      : '<p>There is no review in this answer. Copy the prompt again and paste the new answer to get one.</p>'}`;
  function bankHtml() {
    if (!pool(pick.kind).length) pick.kind = 'mixed';
    const max = pool(pick.kind).length, asked = bank.list.filter(q => q.best !== undefined);
    pick.count = Math.min(max, Math.max(1, pick.count));
    return `<form class="plan-form viva-bank"><section><h3>${plural(bank.list.length)} ${bank.list.length === 1 ? 'is' : 'are'} ready</h3>
      ${asked.length ? `<p>You have answered ${asked.length} of them, ${Math.round(asked.reduce((n, q) => n + q.best, 0) / asked.length)}% right on average. New ones come first.</p>` : '<p>Choose what the examiner asks. You can do several rounds.</p>'}
      ${choice('kind', Object.entries(KINDS).map(([k, [name]]) => [k, `${name} <small>${pool(k).length}</small>`, !pool(k).length]), pick.kind)}
      ${slider('count', pick.count, 1, max, 1, 'Questions in this round:')}
      <button class="btn-primary">Start the viva</button>
      <button type="button" class="ready-clear" data-viva="new">Use another notebook</button></section><section>${reviewHtml()}</section></form>`;
  }
  function askHtml() {
    const q = now(), done = q.step === 'done', number = viva.order.length, score = percent(q);
    return `<div class="viva-room"><header><strong>Question ${number} of ${viva.list.length}</strong><span class="ready-bar"><i style="width:${(number - (done ? 0 : 1)) / viva.list.length * 100}%"></i></span>
        <button type="button" class="ready-clear" data-viva="aloud" aria-pressed="${aloud}" ${voices().length ? '' : 'hidden'}>${aloud ? 'Voice on' : 'Voice off'}</button><button type="button" class="ready-clear" data-viva="end">End viva</button></header>
      <div class="viva-tags">${tags(q)}</div>
      <div class="viva-talk" role="log">${q.log.map(([who, text]) => `<p class="${who}"><span class="viva-who">${who === 'you' ? 'You' : 'Examiner'}: </span>${esc(text)}</p>`).join('')}</div>
      ${done ? `<section class="viva-check"><header><h3>${NAMES[result(q)]}</h3><span class="viva-percent ${result(q)}">about ${score}%</span></header>
          <ul>${q.points.map((p, i) => { const s = point(q, i), on = s >= HELPED; return `<li class="${on ? 'on' : s ? 'half' : ''}">${s && !on ? half : tick}<span>${esc(p.idea)}</span>${on ? '' : `<button type="button" data-said="${i}">I said this</button>`}</li>`; }).join('')}</ul>
          ${q.answer ? `<details ${result(q) === 'strong' ? '' : 'open'}><summary>A good answer</summary><p>${esc(q.answer)}</p>${q.log.some(([, t]) => q.harder && t.endsWith(q.harder)) && q.harderAnswer ? `<p><strong>To the harder question:</strong> ${esc(q.harderAnswer)}</p>` : ''}</details>` : ''}
          <button type="button" class="btn-primary" data-viva="next">${viva.order.length < viva.list.length ? 'Next question' : 'See the result'}</button></section>`
        : `<form class="viva-answer"><textarea name="answer" rows="3" aria-label="Your answer" placeholder="Answer as you would say it">${esc(viva.draft || '')}</textarea><div class="plan-row"><button class="btn-primary">Answer</button><button type="button" class="ready-clear" data-viva="lost">I don\u2019t know</button></div></form>`}</div>`;
  }
  function endHtml() {
    const asked = viva.order.map(i => viva.list[i]);
    if (!asked.length) return `<div class="empty"><h3>No question answered yet</h3><div class="plan-row viva-middle"><button type="button" class="btn-primary" data-viva="bank">Back to the start</button></div></div>`;
    const marked = asked.filter(q => q.mark).length, total = average(asked), again = asked.filter(q => result(q) !== 'strong').length;
    return `<div class="viva-room viva-end"><section class="viva-score"><p><b>${marked ? '' : '<small>about</small> '}${total}%</b> right in ${plural(asked.length)}</p><span class="ready-bar"><i style="width:${total}%"></i></span>
        <div class="plan-row">${again ? `<button type="button" class="btn-primary" data-viva="again">Practise ${again === 1 ? 'the weak one' : `the ${again} weak ones`} again</button>` : ''}<button type="button" class="${again ? 'btn-outline' : 'btn-primary'}" data-viva="bank">Another round</button></div></section>
      <section class="viva-marks">${marked ? `<h3>Marked by your AI</h3>${viva.learn?.length ? `<p>Learn first: <strong>${viva.learn.map(esc).join(', ')}</strong></p>` : ''}`
        : `<h3>Get real marks</h3><p>This page only compares words, so its percentage is an estimate. Your AI understands what you meant. Copy your viva for it, and paste its marks here.</p>
          <div class="viva-paste"><textarea rows="2" spellcheck="false" aria-label="The marks from your AI" placeholder="The marks from your AI"></textarea><div class="plan-row"><button type="button" class="btn-outline" data-viva="judge">1. Copy my viva</button><button type="button" class="btn-outline" data-viva="marks">2. Show marks</button></div></div><p class="viva-error" role="alert">${esc(error)}</p>`}</section>
      ${asked.map((q, i) => [percent(q), i, q]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([score, , q]) => { const kind = result(q), link = kind === 'strong' || !q.topic ? null : find(q.topic, [q.question, ...missing(q).map(i => q.points[i].idea)].join(' ')), open = q.points.map((p, i) => [p, point(q, i)]).filter(x => x[1] < HELPED);
        return `<section class="viva-item ${kind}"><header><h3>${esc(q.question)}</h3><span class="viva-percent ${kind}">${score}%</span></header>${q.mark ? `<p>${esc(q.mark.comment)}</p>${q.mark.better ? `<p><strong>Better:</strong> ${esc(q.mark.better)}</p>` : ''}` : open.length && kind !== 'strong' ? `<ul>${open.map(([p]) => `<li>${esc(p.idea)}</li>`).join('')}</ul>` : ''}${link ? `<button type="button" class="viva-link plan-start" data-id="${link.id}">Learn: ${esc(link.title)}</button>` : ''}</section>`; }).join('')}</div>`;
  }

  function render(target) {
    box = target;
    box.innerHTML = `<div class="plan viva">${!bank ? setupHtml() : !viva ? bankHtml() : viva.over ? endHtml() : askHtml()}</div>`;
    bind();
  }
  const redraw = focus => { save(); render(box); const el = focus && box.querySelector(focus); if (el) { el.focus({ preventScroll: true }); (el.closest('.viva-check,.viva-answer') || el).scrollIntoView({ block: 'nearest', behavior: 'instant' }); } };
  const top = focus => { redraw(focus); window.scrollTo(0, 0); };
  function begin(text) {
    try {
      const { list: questions, review, left } = read(text);
      error = '';
      setup.text = '';
      bank = { list: questions, review };
      viva = null;
      pick = { kind: 'mixed', count: Math.min(10, questions.length) };
      if (left) toast(`${plural(questions.length)} ${questions.length === 1 ? 'is' : 'are'} ready. ${left} ${left === 1 ? 'was' : 'were'} not complete and ${left === 1 ? 'is' : 'are'} left out.`);
      top('.viva-bank .btn-primary');
    } catch (e) { error = e.message; redraw('[name=text]'); }
  }
  function bind() {
    const form = box.querySelector('.viva-setup'), own = box.querySelector('.viva-bank'), answer = box.querySelector('.viva-answer');
    box.querySelectorAll('[type=range]').forEach(r => { r.addEventListener('input', () => { r.closest('label').querySelector('output').textContent = r.value; }); });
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
    if (own) {
      own.onchange = e => {
        if (e.target.name === 'kind') { pick.kind = e.target.value; pick.count = Math.min(pool(pick.kind).length, Math.max(pick.count, 10)); redraw(`[name=kind][value=${pick.kind}]`); }
        else if (e.target.name === 'count') { pick.count = +e.target.value; save(); }
      };
      own.onsubmit = e => { e.preventDefault(); pick.count = +own.count.value; start(choose()); top('.viva-answer textarea'); };
    }
    if (answer) {
      const field = answer.answer, send = text => { reply(text); viva.draft = ''; if (now().step === 'done') remember(); redraw(now().step === 'done' ? '[data-viva=next]' : 'textarea'); };
      field.oninput = () => { viva.draft = field.value; save(); };
      // Enter sends, as in a chat. Shift and Enter makes a new line.
      field.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); answer.requestSubmit(); } };
      answer.onsubmit = e => { e.preventDefault(); const text = field.value.trim().slice(0, 4000); if (text) send(text); else field.focus(); };
      answer.querySelector('[data-viva=lost]').onclick = () => send('');
    }
    box.querySelectorAll('[data-said]').forEach(b => { b.onclick = () => { now().got[b.dataset.said] = 1; remember(); redraw('[data-viva=next]'); }; });
    const actions = {
      copy: () => copy(prompt(), () => toast('Prompt copied. Now give it to your AI with your notebook.')),
      judge: () => copy(judge(), () => toast('Copied. Now paste it into your AI.')),
      marks: () => {
        try {
          const { right, learn } = readMarks(box.querySelector('.viva-paste textarea').value);
          right.forEach(m => { viva.list[viva.order[m.at]].mark = m; });
          viva.learn = learn;
          error = '';
          remember();
          top();
        } catch (e) { error = e.message; const text = box.querySelector('.viva-paste textarea').value; redraw(); box.querySelector('.viva-paste textarea').value = text; error = ''; }
      },
      example: () => begin(JSON.stringify(about.example)),
      aloud: () => { aloud = !aloud; if (aloud) speak(now().log.filter(l => l[0] === 'examiner').at(-1)[1]); else hush(); redraw('[data-viva=aloud]'); },
      end: () => { finish(); top(); },
      next: () => { next(); top('.viva-answer textarea'); },
      bank: () => { viva = null; top(); },
      new: () => { bank = viva = null; error = ''; top(); },
      again: () => { start(viva.order.map(i => viva.list[i]).filter(q => result(q) !== 'strong')); top('.viva-answer textarea'); },
    };
    box.querySelectorAll('[data-viva]').forEach(b => { if (actions[b.dataset.viva]) b.onclick = actions[b.dataset.viva]; });
  }
  // For the tests: how many percent these answers to a question would get.
  const mark = (raw, answers) => { const keep = viva; viva = { list: [fresh(clean(raw))], at: 0, order: [], over: false }; ask(0); for (const a of answers) if (now().step !== 'done') reply(a); const q = now(); viva = keep; return { percent: percent(q), log: q.log }; };
  return { render, leave: hush, read, hears, prompt, mark };
};
