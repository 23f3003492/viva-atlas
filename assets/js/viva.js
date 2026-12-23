/* "Practise viva" has two separate tools. The viva: the student's own AI writes questions about the notebook, and this page asks them.
   "Improve my notebook": the same AI looks for mistakes, and this page keeps them as a list to tick off.
   Everything happens in the browser. The viva is only kept in this tab. The list stays in the browser, because repairing a notebook takes days. */
window.practiseViva = options => {
  'use strict';
  const { meta, esc, find, toast, copy } = options, about = window.VIVA_PRACTICE, KEY = `viva-atlas-${meta.subject}-practice-4`, LIST = `viva-atlas-${meta.subject}-improve`;
  // bank: all questions from the AI. viva: the round that is running. better: the list of improvements.
  let setup = { mode: 'mixed', topic: '', level: '1', count: 20, ready: false, way: { viva: 1, improve: 1 } }, tab = 'viva', better = null, again = false, bank = null, viva = null, aloud = false, box = null, error = '', seen = 0;
  const start0 = setup;
  try { ({ setup = setup, bank = null, viva = null, aloud = false, tab = 'viva' } = JSON.parse(sessionStorage.getItem(KEY)) || {}); } catch {}
  setup = { ...start0, ...setup };
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ setup, bank, viva, aloud, tab })); } catch {} };
  try { better = JSON.parse(localStorage.getItem(LIST)); if (!Array.isArray(better?.items)) better = null; } catch {}
  const saveList = () => { try { if (better) localStorage.setItem(LIST, JSON.stringify(better)); else localStorage.removeItem(LIST); } catch {} };

  /* ---------- the difficulty ---------- */
  const MODES = {
    easy: { name: 'Easy', text: 'What things are, and what each step does', quote: 'Take your time. We go through it step by step.', ask: 'Difficulty: EASY. Be friendly. Ask what things are and what each step does. Short questions, one idea at a time, no traps. "difficulty" is "easy" for every question.' },
    medium: { name: 'Medium', text: 'Why you did it, and what else was possible', quote: 'Fine. And why did you do it like that?', ask: 'Difficulty: MEDIUM. Ask why I did something, what else would have been possible, and what a result means. "difficulty" is "medium" for every question.' },
    hard: { name: 'Hard', text: 'Doubts, contradictions and \u201Cwhat if\u201D', quote: 'I don\u2019t believe this number. Convince me.', ask: 'Difficulty: HARD. Be a strict examiner who doubts everything. Attack weak choices and contradictions, ask "what if", connect two topics, and ask how things work inside. No question that a textbook definition would answer. "difficulty" is "hard" for every question.' },
    mixed: { name: 'Mixed', text: 'Starts easy and gets harder when you do well', quote: 'We start easy. Then we will see.', ask: 'Difficulty: MIXED. About a third easy (what is it), a third medium (why) and a third hard (doubts, "what if", how it works inside). "difficulty" is "easy", "medium" or "hard".' },
  };

  /* ---------- the prompts ---------- */
  const FORMAT = `{
  "questions": [
    {
      "question": "one question, as an examiner would say it",
      "topic": "one or two words, for example: overfitting",
      "difficulty": "easy",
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

Read all of it first. Then write ${setup.count} questions that an examiner would ask about MY work.

${setup.level === 'both' ? `${about.levels[1]}\n${about.levels[2]}\nMix both levels.` : about.levels[setup.level]}
${MODES[setup.mode].ask}

The review:
- Look for what an examiner would attack: ${about.weak}.
- Also look for contradictions, for example text that says something else than the code or the numbers.
- 4 to 10 entries, the most serious first. "serious" is "high", "medium" or "low". Only real problems that you can point at. If there are fewer, write fewer.

The questions:
- Ask about what is really there. Name my own columns, models, numbers and settings, for example "${about.sample}"
${setup.topic ? `- ALL questions are about one topic: ${setup.topic} (${about.topics[setup.topic]}). Start with an overview of it, and then go deeper. If my work has little about it, ask what I should have done there, and why.` : `- Cover different parts: ${about.areas}. Leave out what I didn't do.\n- Start with one question about the whole project.`}
- Also ask about choices without a reason, and about contradictions between the text and the code, if there are any.
- Each question has 2 to 4 "points". Only ask for a point if the question really asks for it.
- "words" decides if my answer counts, so be generous. Write 8 to 15 words or short phrases, in lower case. My answer counts if it contains ONE of them. Think of a nervous student who answers in five words: simple words, technical words, short forms, other names for the same thing, and the names from my notebook, for example ${about.names}. Leave out words that also fit a wrong answer.
- "if_missing" can't be answered with yes or no. "if_missing_words" has 5 to 10 words that a right reply to it contains.
- Everything is in simple English, and correct. If my work contains a mistake, "answer" says what would be right and how I can admit it calmly.
- Leave out names, roll numbers and other personal data.

Answer with ONE JSON code block in exactly this format, and nothing else:

${FORMAT}`;
  const checkPrompt = () => `You check my ${meta.subject} project like a strict but helpful examiner. My ${about.work} is attached. If you can't see it, tell me and stop. Don't invent anything.

Read all of it first. Then tell me what I should improve before I hand it in or explain it.

- Look for ${about.weak}.
- Also look for contradictions, for example text that says something else than the code or the numbers.
- 5 to 12 entries, the most serious first. "serious" is "high" (wrong, or it costs marks), "medium" (weak) or "low" (nicer). Only real problems that you can point at. If there are fewer, write fewer.
- "fix" says exactly what to change. "code" shows the changed lines if that helps, at most 12 lines, otherwise it is empty.
- "ask" is the question that an examiner would ask about this, and "say" is an honest, calm answer in one or two sentences, in case I can't change it any more.
- "good" has 2 to 4 things that are really good and should stay.
- Use simple English. Leave out names, roll numbers and other personal data.

Answer with ONE JSON code block in exactly this format, and nothing else:

{
  "good": ["one thing that is done well"],
  "review": [
    {
      "problem": "one weakness, mistake or contradiction, in one short sentence",
      "serious": "high",
      "where": "the cell, section or line where it is",
      "why": "why it matters, in one or two sentences",
      "fix": "what I should change, as exactly as possible",
      "code": "the changed lines, or empty",
      "ask": "the question of the examiner",
      "say": "my honest answer"
    }
  ]
}`;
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
    return { question, topic: line(raw.topic, 60), difficulty, points, harder: line(raw.harder, 500), harderAnswer: line(raw.harder_answer), answer: line(raw.answer, 1500) };
  }
  function sourceOf(text) {
    let source = String(text).replace(/^\uFEFF/, '');
    if (!/"\w+"\s*:/.test(source)) source = source.replace(/[\u201C\u201D\u201E]/g, '"');
    return tidy(source.slice(Math.max(0, source.search(/[{[]/))));
  }
  const SERIOUS = ['high', 'medium', 'low'];
  function read(text) {
    const raw = String(text);
    if (!raw.trim()) throw Error('Paste the answer of your AI first.');
    if (/"cells"\s*:/.test(raw) && /"nbformat"/.test(raw)) throw Error('This is your notebook. Give it to your AI together with the prompt, and paste what the AI answers.');
    if (/You prepare me for the oral exam|You check my .{2,20} project like/.test(raw)) throw Error('This is the prompt. Give it to your AI, and paste what the AI answers.');
    const source = sourceOf(raw);
    if (!/"(question|problem)"\s*:/.test(source)) throw Error('This is not the answer that this page needs. Copy the whole code block from your AI.');
    const { found, broken } = pieces(source, 'question');
    const questions = found.map(clean).filter(Boolean).filter((q, i, all) => all.findIndex(x => x.question === q.question) === i).slice(0, 60);
    const items = pieces(source, 'problem').found.map(x => ({ problem: line(x.problem, 300), serious: SERIOUS.includes(String(x.serious).toLowerCase()) ? String(x.serious).toLowerCase() : 'medium', where: line(x.where, 300), why: line(x.why), fix: line(x.fix), code: line(x.code, 1500), ask: line(x.ask, 400), say: line(x.say, 600), fixed: false }))
      .filter((x, i, all) => x.problem && all.findIndex(y => y.problem === x.problem) === i).slice(0, 25).sort((a, b) => SERIOUS.indexOf(a.serious) - SERIOUS.indexOf(b.serious));
    if (!questions.length && !items.length) throw Error('This is not in the right format. Ask your AI: "Answer again with only the JSON in the format from my prompt."');
    let good = [];
    try { good = JSON.parse(source.match(/"good"\s*:\s*(\[[^\]]*\])/)[1]).map(g => line(g, 300)).filter(Boolean).slice(0, 6); } catch {}
    return { list: questions, items, good, left: questions.length ? broken + found.length - questions.length : 0 };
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
  // A round has all questions that are still open. When all are answered, it starts again with all of them.
  const unasked = () => bank.list.filter(q => q.best === undefined);
  const round = () => { const open = unasked(); return open.length ? open : bank.list; };
  function start(questions) {
    viva = { list: questions.map(fresh), at: 0, order: [], over: false };
    ask(viva.list.findIndex(q => q.difficulty === Math.min(...viva.list.map(x => x.difficulty))));
  }
  function ask(at) { seen = 0; viva.at = at; viva.order.push(at); viva.draft = ''; now().step = 'main'; say('examiner', now().question); }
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
  const choice = (name, all, value) => `<div class="plan-hours" style="grid-template-columns:repeat(${all.length},1fr)">${all.map(([v, label, off]) => `<label><input type="radio" name="${name}" value="${v}" ${String(v) === String(value) ? 'checked' : ''} ${off ? 'disabled' : ''}><span>${label}</span></label>`).join('')}</div>`;
  // About two minutes for each question, with the follow-ups.
  const slider = (name, value, min, max, step, label) => `<label class="viva-count"><span>${label}<em>about <i>${value * 2}</i> min</em><output>${value}</output></span><input type="range" name="${name}" min="${min}" max="${max}" step="${step}" value="${value}" style="--p:${max > min ? (value - min) / (max - min) * 100 : 100}%" ${min === max ? 'disabled' : ''}></label>`;
  const tags = q => `<span class="tag viva-${LEVELS[q.difficulty - 1]}">${MODES[LEVELS[q.difficulty - 1]].name}</span>`;
  const ring = (value, small, about) => `<div class="plan-ring viva-ring ${value >= 80 ? 'strong' : value >= 40 ? 'partly' : 'weak'}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="${value} 100" ${value ? '' : 'hidden'}/></svg><p>${about ? '<i>about</i>' : ''}<b>${value}%</b>${small ? `<span>${small}</span>` : ''}</p></div>`;

  // The examiner of the home page. The face shows how strict the viva is.
  const FACES = { easy: ['M44 31q5-4 10-1M66 30q5-3 10 1', 'M52 49q8 8 16 0'], medium: ['M44 32h11M65 32h11', 'M53 51q7 3 14 0'], hard: ['M44 29l12 5M76 29l-12 5', 'M53 53q7-4 14 0'], mixed: ['M44 33h11M65 28q6-3 11 1', 'M53 51q8 4 14-2'] };
  const examiner = mode => `<div class="viva-face ${mode}"><svg viewBox="0 0 120 92" aria-hidden="true"><path class="body" d="M18 92Q20 62 60 62T102 92Z"/><circle class="face" cx="60" cy="38" r="20"/><path class="hair" d="M40 36Q38 14 60 14T80 36Q74 24 60 24T40 36Z"/><path class="ink" d="${FACES[mode][0]}"/><path class="ink" d="M46 37h11v7h-11zM63 37h11v7h-11zM57 39h6"/><path class="ink mouth" d="${FACES[mode][1]}"/><path class="ink" d="M60 63v10M52 63l8 8 8-8"/></svg></div>`;

  const chooseHtml = () => `<form class="plan-page viva-choose"><aside class="plan-side viva-card">${examiner(setup.mode)}<p class="viva-quote">${MODES[setup.mode].quote}</p></aside>
      <section class="viva-main"><h3>How hard should your viva be?</h3>
      <div class="viva-modes">${Object.entries(MODES).map(([key, m]) => `<label class="${key}"><input type="radio" name="mode" value="${key}" ${key === setup.mode ? 'checked' : ''}><span><strong>${m.name}</strong><small>${m.text}</small></span></label>`).join('')}</div>
      <div class="viva-pair"><div class="viva-topic"><h3>Topic</h3><select name="topic" aria-label="Topic">${[['', 'The whole project'], ...Object.keys(about.topics).map(name => [name, name])].map(([v, name]) => `<option value="${esc(v)}" ${v === setup.topic ? 'selected' : ''}>${esc(name)}</option>`).join('')}</select></div><div><h3>Level</h3>${choice('level', [['1', 'Level 1'], ['2', 'Level 2'], ['both', 'Both']], setup.level)}</div>
      <div class="viva-wide">${slider('count', setup.count, 5, 40, 5, 'Questions')}</div></div>
      <div class="plan-row"><button class="btn-primary">Continue</button><button type="button" class="ready-clear" data-viva="example">Try it with an example</button></div></section></form>`;

  // The way from the notebook to the answer of the AI. Both tools use it.
  const WAY = {
    viva: { quote: 'Show me your notebook first.', send: 'Send everything together. The AI writes your questions.', prompt: () => prompt() },
    improve: { quote: 'Let me look for what an examiner would attack.', send: 'Send everything together. The AI looks for mistakes and weak spots.', prompt: () => checkPrompt() },
  };
  const SIGN = { copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5"/><path d="M15.5 8.5V6.5A2.5 2.5 0 0 0 13 4H6.5A2.5 2.5 0 0 0 4 6.5V13a2.5 2.5 0 0 0 2.5 2.5h2"/>', send: '<path d="M20.5 3.5 10 14M20.5 3.5 14 20.5l-4-6.5-6.5-4z"/>', paste: '<rect x="5" y="5" width="14" height="16" rx="2.5"/><path d="M9 5.5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1.5zM12 10v6m-3-2.8 3 3 3-3"/>' };
  const sign = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIGN[name]}</svg>`;
  function wayHtml() {
    const at = setup.way[tab], way = WAY[tab], step = (n, icon, title, body) => `<li class="${at > n ? 'past' : at === n ? 'now' : ''}"><span class="viva-sign">${at > n ? tick : sign(icon)}</span><div><h3>${title}</h3>${body}</div></li>`;
    const chosen = `${MODES[setup.mode].name}, ${setup.level === 'both' ? 'both levels' : `Level ${setup.level}`}, ${plural(setup.count)}`;
    return `<form class="plan-page viva-setup"><aside class="plan-side viva-card">${examiner(tab === 'viva' ? setup.mode : 'mixed')}<p class="viva-quote">${way.quote}</p>
        ${tab === 'viva' ? `<div class="viva-chosen"><span>${setup.topic ? `<strong>${esc(setup.topic)}</strong>` : ''}${chosen}</span><button type="button" data-viva="choose">Change</button></div>` : better ? '<button type="button" class="ready-clear" data-viva="keep">Back to my list</button>' : ''}</aside>
      <section class="viva-main"><ol class="viva-way">
      ${step(1, 'copy', 'Copy the prompt', `<p>It tells your AI exactly what to do.</p><div class="plan-row"><button type="button" class="${at === 1 ? 'btn-primary' : 'btn-outline'}" data-viva="copy">${at > 1 ? 'Copy again' : 'Copy the prompt'}</button><details><summary>Read it</summary><pre>${esc(way.prompt())}</pre></details></div>`)}
      ${step(2, 'send', `Give it to your AI, with your ${about.bring}`, `<p>${way.send}</p><div class="viva-open">${[['ChatGPT', 'https://chatgpt.com/'], ['Gemini', 'https://gemini.google.com/'], ['Claude', 'https://claude.ai/new']].map(([name, url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer" data-open>${name}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 16 17 7M9 7h8v8"/></svg></a>`).join('')}</div><p class="viva-note">Only the AI gets your notebook, never this website. Remove your name and roll number first.</p>`)}
      ${step(3, 'paste', 'Bring its answer back', `<div class="viva-drop"><textarea name="text" rows="2" spellcheck="false" aria-label="The answer of your AI" placeholder="Paste it here, or drop the file"></textarea><button class="btn-primary viva-go">Continue</button><div class="viva-ways">${navigator.clipboard?.readText ? `<button type="button" class="${at === 3 ? 'btn-primary' : 'btn-outline'}" data-viva="paste">Paste</button>` : ''}<label class="btn-outline viva-file">Choose a file<input type="file" accept=".json,.txt,.md,application/json,text/plain"></label></div></div><p class="viva-error" role="alert">${esc(error)}</p>`)}
      </ol>${tab === 'improve' && !better ? '<button type="button" class="ready-clear" data-viva="example">See an example</button>' : ''}</section></form>`;
  }

  function bankHtml() {
    const all = bank.list.length, asked = bank.list.filter(q => q.best !== undefined), left = all - asked.length;
    return `<form class="plan-page viva-bank"><aside class="plan-side viva-card">${examiner(bank.mode)}
        <h3>${!asked.length ? `${plural(all)} ${all === 1 ? 'is' : 'are'} ready` : left ? `${plural(left)} left` : 'You have answered everything'}</h3>
        ${asked.length ? `<p>${left ? `${asked.length} of ${all} answered, ` : ''}${Math.round(asked.reduce((n, q) => n + q.best, 0) / asked.length)}% right on average.</p>` : `<p>${MODES[bank.mode].quote}</p>`}
        <button class="btn-primary">${!asked.length ? 'Start the viva' : left ? 'Continue the viva' : 'Start again'}</button><button type="button" class="ready-clear" data-viva="new">New questions</button></aside>
      <section class="viva-main"><h3>What you will be asked about</h3>
        <div class="viva-topics">${topics().map(([name, all]) => { const known = all.filter(q => q.best !== undefined), score = known.length ? Math.round(known.reduce((n, q) => n + q.best, 0) / known.length) : null; return `<div><strong>${esc(name)}</strong><small>${plural(all.length)}</small>${score === null ? '' : `<span class="viva-percent ${score >= 80 ? 'strong' : score >= 40 ? 'partly' : 'weak'}">${score}%</span>`}<span class="ready-bar"><i class="${score === null ? '' : score >= 80 ? 'strong' : score >= 40 ? 'partly' : 'weak'}" style="width:${score ?? 0}%"></i></span></div>`; }).join('')}</div></section></form>`;
  }
  const topics = () => { const map = new Map(); bank.list.forEach(q => { const name = q.topic ? (q.topic[0].toUpperCase() + q.topic.slice(1)).replace(/\b(eda|pca|knn|svm|f1|roc|auc|cv|csv|gpu|rmse|mae|cnn|rnn|lstm|gru|gan|bert|gpt|llm|rag|mfcc|iou|api)(s?)\b/gi, (_, w, s) => w.toUpperCase() + s.toLowerCase()).replace(/\blora\b/gi, 'LoRA').replace(/\brelu\b/gi, 'ReLU') : 'Your project'; map.set(name, [...map.get(name) || [], q]); }); return [...map]; };

  function listHtml() {
    const all = better.items, fixed = all.filter(x => x.fixed).length, value = Math.round(fixed / all.length * 100), open = all.findIndex(x => !x.fixed);
    const facts = SERIOUS.map((s, i) => [['Serious', 'hard'], ['Medium', 'medium'], ['Small', 'easy']][i].concat(all.filter(x => x.serious === s && !x.fixed).length)).filter(x => x[2]);
    return `<div class="plan-page viva-list"><aside class="plan-side viva-card viva-score"><div class="plan-ring viva-ring strong"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="${value} 100" ${value ? '' : 'hidden'}/></svg><p><b>${fixed}</b><span>of ${all.length} fixed</span></p></div>
        <h3>${fixed === all.length ? 'All done. Check it once more?' : 'Your list'}</h3>${facts.length ? `<div class="viva-tags">${facts.map(([name, kind, n]) => `<span class="tag viva-${kind}">${n} ${name.toLowerCase()}</span>`).join('')}</div>` : ''}
        <button type="button" class="${fixed === all.length ? 'btn-primary' : 'btn-outline'}" data-viva="recheck">Check the notebook again</button><button type="button" class="ready-clear" data-viva="forget">Delete this list</button></aside>
      <section class="viva-main">${better.good.length ? `<section class="viva-good"><h4>Good already</h4><ul>${better.good.map(g => `<li>${tick}<span>${esc(g)}</span></li>`).join('')}</ul></section>` : ''}
        <h3>What to improve</h3><p>Check each point before you change something, because an AI can be wrong. Tick it off when it is done.</p>
        <div class="viva-review">${all.map((x, i) => `<div class="${x.serious} ${x.fixed ? 'fixed' : ''}"><button type="button" class="plan-tick" data-fixed="${i}" aria-pressed="${x.fixed}" aria-label="Done: ${esc(x.problem)}">${tick}</button><details ${i === open || opened.has(i) ? 'open' : ''} data-at="${i}"><summary><span>${esc(x.problem)}</span><b class="viva-${{ high: 'hard', medium: 'medium', low: 'easy' }[x.serious]}">${{ high: 'Serious', medium: 'Medium', low: 'Small' }[x.serious]}</b></summary><dl>${[['Where', x.where], ['Why it matters', x.why], ['What to do', x.fix, x.code], ['The examiner may ask', x.ask], ['You could say', x.say]].filter(y => y[1] || y[2]).map(([a, b, c]) => `<div><dt>${a}</dt><dd>${esc(b)}${c ? `<pre>${esc(c)}</pre>` : ''}</dd></div>`).join('')}</dl></details></div>`).join('')}</div></section></div>`;
  }
  const opened = new Set();

  // Two tools, one page. During a viva, only the viva is there.
  const tabsHtml = () => viva && !viva.over && tab === 'viva' ? '' : `<div class="viva-tabs" role="group" aria-label="What do you want to do?">${[['viva', 'Viva'], ['improve', 'Improve notebook']].map(([key, name]) => `<button type="button" data-tab="${key}" aria-pressed="${tab === key}">${name}</button>`).join('')}</div>`;

  function askHtml() {
    const q = now(), done = q.step === 'done', number = viva.order.length, score = percent(q), kind = result(q);
    return `<div class="plan-page viva-room"><aside class="plan-side viva-card viva-seat">${examiner(LEVELS[q.difficulty - 1])}
        <div class="viva-state"><strong>Question ${number} of ${viva.list.length}</strong>
        <div class="viva-steps" aria-hidden="true">${viva.list.map((_, i) => { const x = viva.list[viva.order[i]]; return `<i class="${!x ? '' : x.step === 'done' ? result(x) : 'now'}"></i>`; }).join('')}</div>
        <div class="viva-tags">${tags(q)}</div></div>
        <div class="viva-tools"><button type="button" data-viva="aloud" aria-pressed="${aloud}" ${voices().length ? '' : 'hidden'}>${aloud ? 'Voice on' : 'Voice off'}</button><button type="button" data-viva="end">End viva</button></div></aside>
      <section class="viva-main"><div class="viva-talk" role="log">${q.log.map(([who, text], i) => `<p class="${who} ${i >= seen ? 'new' : ''}"><span class="viva-who">${who === 'you' ? 'You' : 'Examiner'}: </span>${esc(text)}</p>`).join('')}</div>
      ${done ? `<section class="viva-check"><div class="viva-verdict">${ring(score, '', true)}<div><h3>${NAMES[kind]}</h3><p>${{ strong: 'You could say this in the viva.', partly: 'You are on the way. Look at what is missing.', weak: 'Read the good answer, then say it in your own words.' }[kind]}</p></div></div>
          <ul>${q.points.map((p, i) => { const s = point(q, i), on = s >= HELPED; return `<li class="${on ? 'on' : s ? 'half' : ''}">${s && !on ? half : tick}<span>${esc(p.idea)}</span>${on ? '' : `<button type="button" data-said="${i}">I said this</button>`}</li>`; }).join('')}</ul>
          ${q.answer ? `<div class="viva-good"><h4>A good answer</h4><p>${esc(q.answer)}</p>${q.log.some(([, t]) => q.harder && t.endsWith(q.harder)) && q.harderAnswer ? `<h4>To the harder question</h4><p>${esc(q.harderAnswer)}</p>` : ''}</div>` : ''}
          <button type="button" class="btn-primary" data-viva="next">${viva.order.length < viva.list.length ? 'Next question' : 'See the result'}</button></section>`
        : `<form class="viva-answer"><textarea name="answer" rows="3" aria-label="Your answer" placeholder="Answer as you would say it">${esc(viva.draft || '')}</textarea><div><button type="button" class="ready-clear" data-viva="lost">I don\u2019t know</button><button class="btn-primary">Answer</button></div></form>`}</section></div>`;
  }

  function endHtml() {
    const asked = viva.order.map(i => viva.list[i]);
    if (!asked.length) return `<div class="empty"><h3>No question answered yet</h3><div class="plan-row viva-middle"><button type="button" class="btn-primary" data-viva="bank">Back to the start</button></div></div>`;
    const marked = asked.filter(q => q.mark).length, total = average(asked), again = asked.filter(q => result(q) !== 'strong').length;
    return `<div class="plan-page viva-end"><aside class="plan-side viva-card viva-score">${ring(total, `in ${plural(asked.length)}`, !marked)}
        <h3>${total >= 80 ? 'Very good' : total >= 60 ? 'Good, with some gaps' : total >= 40 ? 'You are getting there' : 'Keep practising'}</h3>
        ${again ? `<button type="button" class="btn-primary" data-viva="again">Practise ${again === 1 ? 'the weak one' : `the ${again} weak ones`}</button>` : ''}<button type="button" class="${again ? 'btn-outline' : 'btn-primary'}" data-viva="more">${unasked().length ? `Continue: ${plural(unasked().length)} left` : 'Start again'}</button><button type="button" class="ready-clear" data-viva="bank">See all topics</button></aside>
      <section class="viva-main"><section class="viva-marks">${marked ? `<h3>Marked by your AI</h3>${viva.learn?.length ? `<p>Learn first: <strong>${viva.learn.map(esc).join(', ')}</strong></p>` : ''}`
        : `<h3>Get real marks from your AI</h3><p>This page only compares words, so its percentage is an estimate. Your AI understands what you meant. Copy your viva for it, and paste its marks here.</p>
          <div class="viva-paste"><button type="button" class="btn-outline" data-viva="judge">Copy my viva</button><textarea rows="1" spellcheck="false" aria-label="The marks from your AI" placeholder="Paste the marks"></textarea><button type="button" class="btn-outline" data-viva="marks">Show marks</button></div><p class="viva-error" role="alert">${esc(error)}</p>`}</section>
      ${asked.map((q, i) => [percent(q), i, q]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([score, , q]) => { const kind = result(q), link = kind === 'strong' || !q.topic ? null : find(q.topic, [q.question, ...missing(q).map(i => q.points[i].idea)].join(' ')), open = q.points.map((p, i) => [p, point(q, i)]).filter(x => x[1] < HELPED);
        return `<section class="viva-item ${kind}"><header><h3>${esc(q.question)}</h3><span class="viva-percent ${kind}">${score}%</span></header><span class="ready-bar"><i style="width:${score}%"></i></span>${q.mark ? `<p>${esc(q.mark.comment)}</p>${q.mark.better ? `<p><strong>Better:</strong> ${esc(q.mark.better)}</p>` : ''}` : open.length && kind !== 'strong' ? `<ul>${open.map(([p]) => `<li>${esc(p.idea)}</li>`).join('')}</ul>` : ''}${link ? `<button type="button" class="viva-link plan-start" data-id="${link.id}">Learn: ${esc(link.title)}</button>` : ''}</section>`; }).join('')}</section></div>`;
  }

  function render(target) {
    box = target;
    const page = tab === 'improve' ? better && !again ? listHtml : wayHtml : !bank ? setup.ready ? wayHtml : chooseHtml : !viva ? bankHtml : viva.over ? endHtml : askHtml;
    box.innerHTML = `<div class="plan viva">${tabsHtml()}${page()}</div>`;
    bind();
    if (tab !== 'viva' || !viva || viva.over || now().step === 'done') return;
    // The examiner moves the lips while a new question appears.
    const log = now().log, face = box.querySelector('.viva-face');
    if (log.length > seen && log.at(-1)[0] === 'examiner') { face.classList.add('talks'); setTimeout(() => face.classList.remove('talks'), Math.min(3200, 500 + log.at(-1)[1].split(' ').length * 130)); }
    seen = log.length;
  }
  const redraw = focus => { save(); render(box); const el = focus && box.querySelector(focus); if (el) { el.focus({ preventScroll: true }); (el.closest('.viva-check,.viva-answer') || el).scrollIntoView({ block: 'nearest', behavior: 'instant' }); } };
  const top = focus => { redraw(focus); window.scrollTo(0, 0); };
  function begin(text) {
    try {
      const { list: questions, items, good, left } = read(text), other = tab === 'viva' ? !questions.length : !items.length;
      error = '';
      // The answer decides which tool it is for.
      if (other) { tab = tab === 'viva' ? 'improve' : 'viva'; toast(tab === 'viva' ? 'These are questions, so here is your viva.' : 'This is a check of your notebook, so here is your list.'); }
      setup.way[tab] = 1;
      if (tab === 'improve') { better = { items, good }; again = false; opened.clear(); saveList(); top('.plan-tick'); return; }
      const found = new Set(questions.map(q => q.difficulty));
      bank = { list: questions, mode: found.size === 1 ? LEVELS[questions[0].difficulty - 1] : 'mixed' };
      viva = null;
      if (left) toast(`${plural(questions.length)} ${questions.length === 1 ? 'is' : 'are'} ready. ${left} ${left === 1 ? 'was' : 'were'} not complete and ${left === 1 ? 'is' : 'are'} left out.`);
      top('.viva-bank .btn-primary');
    } catch (e) { error = e.message; redraw('[name=text]'); box.querySelector('[name=text]').value = text; error = ''; }
  }
  async function open(file) {
    if (!file) return;
    if (file.size > 2e6) { error = 'This file is too large. Choose the answer of your AI, not your notebook.'; redraw(); error = ''; return; }
    begin(await file.text());
  }
  // On this page, Ctrl+V works everywhere, not only in the field.
  document.addEventListener('paste', e => {
    if (!box?.querySelector('.viva-setup')?.offsetParent || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    const text = e.clipboardData?.getData('text');
    if (text) { e.preventDefault(); begin(text); }
  });
  function bind() {
    const first = box.querySelector('.viva-choose'), form = box.querySelector('.viva-setup'), own = box.querySelector('.viva-bank'), answer = box.querySelector('.viva-answer');
    box.querySelectorAll('[type=range]').forEach(r => { r.addEventListener('input', () => { const label = r.closest('label'); label.querySelector('output').textContent = r.value; label.querySelector('i').textContent = r.value * 2; r.style.setProperty('--p', `${(r.value - r.min) / (r.max - r.min) * 100}%`); }); });
    if (first) {
      window.styleMenu?.(first.topic);
      first.onchange = e => {
        Object.assign(setup, { mode: first.mode.value, topic: first.topic.value, level: first.level.value, count: +first.count.value });
        setup.way.viva = 1;
        save();
        if (e.target.name !== 'mode') return;
        box.querySelector('.viva-face').outerHTML = examiner(setup.mode);
        box.querySelector('.viva-quote').textContent = MODES[setup.mode].quote;
      };
      first.onsubmit = e => { e.preventDefault(); setup.ready = true; top('[data-viva=copy]'); };
    }
    if (form) {
      form.onchange = e => { if (e.target.type === 'file') open(e.target.files[0]); };
      // A pasted answer is read at once. If something is wrong with it, the page says what.
      form.text.onpaste = () => setTimeout(() => { if (form.text.value.trim()) begin(form.text.value); });
      form.onsubmit = e => { e.preventDefault(); begin(form.text.value); };
      form.ondragover = e => { e.preventDefault(); form.classList.add('over'); };
      form.ondragleave = e => { if (!form.contains(e.relatedTarget)) form.classList.remove('over'); };
      form.ondrop = e => { e.preventDefault(); form.classList.remove('over'); if (e.dataTransfer.files[0]) open(e.dataTransfer.files[0]); else if (e.dataTransfer.getData('text')) begin(e.dataTransfer.getData('text')); };
      form.querySelectorAll('[data-open]').forEach(a => { a.onclick = () => { setup.way[tab] = 3; setTimeout(redraw, 300); }; });
    }
    if (own) {
      own.onsubmit = e => { e.preventDefault(); start(round()); top('.viva-answer textarea'); };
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
      copy: () => copy(WAY[tab].prompt(), () => { setup.way[tab] = Math.max(2, setup.way[tab]); redraw('[data-open]'); toast('Prompt copied'); }),
      paste: () => navigator.clipboard.readText().then(begin).catch(() => { toast('Paste it into the field, for example with Ctrl+V'); box.querySelector('[name=text]')?.focus(); }),
      recheck: () => { again = true; setup.way.improve = 1; top('[data-viva=copy]'); },
      keep: () => { again = false; top(); },
      forget: () => { if (confirm('Delete this list?')) { better = null; saveList(); setup.way.improve = 1; top(); } },
      choose: () => { setup.ready = false; error = ''; top(); },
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
      example: () => begin(JSON.stringify(tab === 'viva' ? about.example : about.improve)),
      aloud: () => { aloud = !aloud; if (aloud) speak(now().log.filter(l => l[0] === 'examiner').at(-1)[1]); else hush(); redraw('[data-viva=aloud]'); },
      end: () => { finish(); top(); },
      next: () => { next(); top('.viva-answer textarea'); },
      bank: () => { viva = null; top(); },
      more: () => { start(round()); top('.viva-answer textarea'); },
      new: () => { bank = viva = null; error = ''; Object.assign(setup, { ready: false }); setup.way.viva = 1; top(); },
      again: () => { start(viva.order.map(i => viva.list[i]).filter(q => result(q) !== 'strong')); top('.viva-answer textarea'); },
    };
    box.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => { tab = b.dataset.tab; error = ''; again = false; top(`[data-tab=${tab}]`); }; });
    box.querySelectorAll('[data-at]').forEach(d => { d.ontoggle = () => { if (d.open) opened.add(+d.dataset.at); else opened.delete(+d.dataset.at); }; });
    box.querySelectorAll('[data-fixed]').forEach(b => { b.onclick = () => { const x = better.items[b.dataset.fixed]; x.fixed = !x.fixed; if (x.fixed) opened.delete(+b.dataset.fixed); saveList(); redraw(`[data-fixed="${b.dataset.fixed}"]`); }; });
    box.querySelectorAll('[data-viva]').forEach(b => { if (actions[b.dataset.viva]) b.onclick = actions[b.dataset.viva]; });
  }
  // For the tests: how many percent these answers to a question would get.
  const mark = (raw, answers) => { const keep = viva; viva = { list: [fresh(clean(raw))], at: 0, order: [], over: false }; ask(0); for (const a of answers) if (now().step !== 'done') reply(a); const q = now(); viva = keep; return { percent: percent(q), log: q.log }; };
  return { render, leave: hush, read, hears, prompt, checkPrompt, mark };
};
