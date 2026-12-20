(() => {
  "use strict";
  const ICON = {
    sun: '<svg class="icon" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>',
    moon: '<svg class="icon" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13z"/></svg>',
    bookmark:
      '<svg class="icon" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    arrow:
      '<svg class="icon" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
    check:
      '<svg class="icon" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12 5 5L20 6"/></svg>',
    copy: '<svg class="icon" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  };
  const DB = window.VIVA_DATA,
    all = DB.questions,
    meta = DB.meta;
  const $ = (id) => document.getElementById(id),
    escape = (s) =>
      String(s ?? "").replace(
        /[&<>"']/g,
        (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
      );
  const state = {
    view: "all",
    level: "all",
    kind: "all",
    search: "",
    sort: "priority",
    limit: 35,
    selected: null,
    visible: [],
  };
  const storageKey = "viva-atlas-mlp-v1";
  const questionIds = new Set(all.map((q) => String(q.id)));
  // A backup can only carry study flags for published cards.
  function readProgress(text) {
    const { done, bookmarks } = JSON.parse(text);
    for (const map of [done, bookmarks]) {
      if (
        !map ||
        Array.isArray(map) ||
        typeof map !== "object" ||
        Object.entries(map).some(([id, flag]) => !questionIds.has(id) || typeof flag !== "boolean")
      )
        throw new Error("Invalid progress");
    }
    return { done, bookmarks };
  }
  let saved = { done: {}, bookmarks: {} };
  try {
    const local = localStorage.getItem(storageKey);
    if (local) saved = readProgress(local);
  } catch {}
  const persist = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(saved));
    } catch {}
  };
  const count = (key) => Object.values(saved[key]).filter(Boolean).length;
  const pretty = (key) => meta.sections.find((s) => s.key === key)?.name || key;
  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove("show"), 2200);
  }
  function updateStats() {
    $("navAll").textContent = meta.unique;
    $("navBookmarks").textContent = count("bookmarks") || "";
    $("progressSide").textContent = `${count("done")} of ${all.length} mastered`;
    $("sideFill").style.width = (count("done") / all.length) * 100 + "%";
  }
  function setup() {
    initTheme();
    const chap = $("chapters");
    chap.innerHTML = meta.sections
      .map(
        (s) =>
          `<button class="chapter-btn" data-view="${s.key}"><span class="chapter-number">${s.id}</span><span class="chapter-name">${escape(s.name)}</span><span class="chapter-count">${s.count}</span></button>`,
      )
      .join("");
    document.querySelectorAll("[data-view]").forEach((b) =>
      b.addEventListener("click", () => {
        state.view = b.dataset.view;
        state.limit = 35;
        closeSidebar();
        render();
      }),
    );
    document.querySelectorAll("[data-level]").forEach((b) =>
      b.addEventListener("click", () => {
        state.level = b.dataset.level;
        state.limit = 35;
        render();
      }),
    );
    $("kindSelect").addEventListener("change", (e) => {
      state.kind = e.target.value;
      state.limit = 35;
      render();
    });
    $("sortSelect").addEventListener("change", (e) => {
      state.sort = e.target.value;
      render();
    });
    $("searchInput").addEventListener("input", (e) => {
      state.search = e.target.value.trim().toLowerCase();
      state.limit = 35;
      render();
    });
    $("clearSearch").onclick = () => {
      $("searchInput").value = "";
      state.search = "";
      render();
    };
    $("loadMore").onclick = () => {
      state.limit += 35;
      render();
    };
    $("randomBtn").onclick = () => {
      const a = state.visible;
      if (!a.length) return;
      openDetail(a[Math.floor(Math.random() * a.length)].id);
    };
    $("openSidebar").onclick = () => {
      $("sidebar").classList.add("show");
      $("overlay").classList.add("visible");
    };
    $("closeSidebar").onclick = closeSidebar;
    $("overlay").onclick = () => {
      closeSidebar();
      closeDetail();
    };
    $("closeDetail").onclick = closeDetail;
    $("bookmarkDetailBtn").onclick = () => toggle("bookmarks", state.selected);
    $("markDoneBtn").onclick = () => toggle("done", state.selected);
    $("prevBtn").onclick = () => step(-1);
    $("nextBtn").onclick = () => step(1);
    $("copyLinkBtn").onclick = () => {
      const link = location.href.split("#")[0] + "#q-" + state.selected;
      navigator.clipboard
        ?.writeText(link)
        .then(() => toast("Question link copied"))
        .catch(() => toast("Copy this page URL to share"));
    };
    $("shortcutsBtn").onclick = () => $("shortcutsDialog").showModal();
    $("closeShortcuts").onclick = () => $("shortcutsDialog").close();
    $("resetProgress").onclick = () => {
      if (confirm("Clear bookmarks and mastered-question progress?")) {
        saved = { done: {}, bookmarks: {} };
        persist();
        render();
        $("shortcutsDialog").close();
        toast("Progress reset");
      }
    };
    $("exportBtn").onclick = () =>
      download("viva-atlas-progress.json", JSON.stringify(saved, null, 2), "application/json");
    $("importInput").onchange = (e) => {
      let f = e.target.files[0];
      if (!f) return;
      f.text().then((t) => {
        try {
          saved = readProgress(t);
          persist();
          render();
          toast("Progress imported");
        } catch {
          toast("Invalid progress file");
        }
      });
    };
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeDetail();
        closeSidebar();
      }
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
        e.preventDefault();
        $("searchInput").focus();
      }
      if (
        state.selected != null &&
        !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)
      ) {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
        if (e.key.toLowerCase() === "m") toggle("done", state.selected);
      }
    });
    window.addEventListener("hashchange", openHash);
    render();
    openHash();
  }
  function initTheme() {
    const btn = $("themeToggle");
    function update() {
      const dark = document.documentElement.dataset.theme === "dark";
      $("themeIcon").innerHTML = dark ? ICON.sun : ICON.moon;
      btn.setAttribute("aria-pressed", String(dark));
      btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      document
        .querySelector("meta[name=theme-color]")
        .setAttribute("content", dark ? "#0b1220" : "#f6f8fc");
    }
    update();
    btn.onclick = () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem("viva-atlas-theme", next);
      } catch {}
      update();
    };
  }
  function closeSidebar() {
    $("sidebar").classList.remove("show");
    if (state.selected == null) $("overlay").classList.remove("visible");
  }
  const searchIndex = new Map(
    all.map((q) => [
      q.id,
      [q.title, pretty(q.cat), q.subtopic, q.answer_v7.short, q.answer_v7.detail, q.answer_v7.code]
        .join(" ")
        .toLowerCase(),
    ]),
  );
  function getResults() {
    let list = all.filter((q) => {
      if (state.view === "priority" && !q.high) return false;
      if (state.view === "bookmarks" && !saved.bookmarks[q.id]) return false;
      if (state.view === "unread" && saved.done[q.id]) return false;
      if (!["all", "priority", "bookmarks", "unread"].includes(state.view) && q.cat !== state.view)
        return false;
      if (state.level !== "all" && !q.levels.includes(state.level)) return false;
      if (state.kind !== "all" && q.answer_v7.kind !== state.kind) return false;
      if (state.search && !searchIndex.get(q.id).includes(state.search)) return false;
      return true;
    });
    // Chapter mode has a teaching order: one subtopic header, then its distinct prompts.
    const section = meta.sections.find((s) => s.key === state.view);
    if (section && state.sort === "priority" && !state.search) {
      const topicOrder = new Map((section.subtopics || []).map((t, i) => [t.name, i]));
      list.sort(
        (a, b) =>
          (topicOrder.get(a.subtopic) ?? 99) - (topicOrder.get(b.subtopic) ?? 99) ||
          Number(b.high) - Number(a.high) ||
          b.repeat - a.repeat ||
          a.id - b.id,
      );
    } else if (state.sort === "alpha") list.sort((a, b) => a.title.localeCompare(b.title));
    else if (state.sort === "frequency") list.sort((a, b) => b.repeat - a.repeat || a.id - b.id);
    else if (state.sort === "priority")
      list.sort((a, b) => Number(b.high) - Number(a.high) || b.repeat - a.repeat || a.id - b.id);
    else list.sort((a, b) => a.id - b.id);
    return list;
  }
  function render() {
    updateStats();
    const v = state.view,
      section = meta.sections.find((s) => s.key === v);
    document
      .querySelectorAll("[data-view]")
      .forEach((b) => b.classList.toggle("active", b.dataset.view === v));
    document
      .querySelectorAll("[data-level]")
      .forEach((b) => b.classList.toggle("active", b.dataset.level === state.level));
    $("currentLocation").textContent =
      section?.name ||
      {
        all: "Question library",
        priority: "High priority",
        bookmarks: "Bookmarks",
        unread: "To revise",
      }[v];
    $("sectionEyebrow").textContent = section
      ? `CHAPTER ${section.id} / ${meta.sections.length}`
      : "CURATED STUDY SPACE";
    $("pageTitle").textContent = section
      ? section.name
      : {
          all: "Your study library",
          priority: "Most asked questions",
          bookmarks: "Your saved questions",
          unread: "Ready for revision",
        }[v];
    $("pageSubtitle").textContent = section
      ? section.subtitle
      : "Study in chapters, or search the entire collection.";
    $("clearSearch").hidden = !state.search;
    state.visible = getResults();
    $("randomBtn").disabled = !state.visible.length;
    $("resultCount").textContent =
      `${state.visible.length.toLocaleString()} study cards ${state.search ? "matching your search" : "in this view"}`;
    let shown = state.visible.slice(0, state.limit);
    $("questionList").innerHTML =
      shown
        .map(
          (q, i) =>
            `${section && !state.search && state.sort === "priority" && (!i || shown[i - 1].subtopic !== q.subtopic) ? `<div class="topic-divider"><span>${escape(q.subtopic || "Questions")}</span></div>` : ""}<article class="question-card" data-id="${q.id}" tabindex="0" role="button" aria-label="Open: ${escape(q.title)}"><div class="card-number">${String(i + 1).padStart(2, "0")}</div><div class="card-main"><div class="card-title">${escape(q.title)}</div><div class="card-meta">${q.levels.map((l) => `<span class="tag level${l}">Level ${l}</span>`).join("")}${saved.done[q.id] ? '<span class="tag done">✓ Mastered</span>' : ""}</div></div><div class="card-end"><button class="bookmark-small ${saved.bookmarks[q.id] ? "bookmarked" : ""}" data-bookmark="${q.id}" title="Bookmark">${ICON.bookmark}</button><span class="card-chevron">${ICON.arrow}</span></div></article>`,
        )
        .join("") ||
      '<div class="empty"><h3>No questions found</h3><p>Try another search term, chapter, level or type.</p></div>';
    $("loadMoreWrap").hidden = state.visible.length <= state.limit;
    document.querySelectorAll(".question-card").forEach((el) => {
      el.onclick = (e) => {
        if (e.target.closest("[data-bookmark]")) return;
        openDetail(+el.dataset.id);
      };
      el.onkeydown = (e) => {
        if (e.key === "Enter") openDetail(+el.dataset.id);
      };
    });
    document.querySelectorAll("[data-bookmark]").forEach(
      (el) =>
        (el.onclick = (e) => {
          e.stopPropagation();
          toggle("bookmarks", +el.dataset.bookmark);
        }),
    );
  }
  function toggle(which, id) {
    if (id == null) return;
    saved[which][id] = !saved[which][id];
    persist();
    render();
    if (state.selected === id) renderDetail();
    toast(
      which === "done"
        ? saved.done[id]
          ? "Marked as mastered"
          : "Moved to revise"
        : saved.bookmarks[id]
          ? "Bookmarked"
          : "Bookmark removed",
    );
  }
  function openDetail(id) {
    if (!all.some((x) => x.id === id)) return;
    state.selected = id;
    $("detailPanel").hidden = false;
    $("overlay").classList.add("visible");
    renderDetail();
    if (location.hash !== `#q-${id}`) {
      try {
        history.replaceState(null, "", `#q-${id}`);
      } catch (e) {
        location.hash = `q-${id}`;
      }
    }
  }
  function closeDetail() {
    state.selected = null;
    $("detailPanel").hidden = true;
    if (!$("sidebar").classList.contains("show")) $("overlay").classList.remove("visible");
    if (location.hash.startsWith("#q-")) {
      try {
        history.replaceState(null, "", location.pathname + location.search);
      } catch (e) {
        location.hash = "";
      }
    }
  }
  function openHash() {
    const match = location.hash.match(/^#q-(\d+)$/);
    if (match) openDetail(+match[1]);
  }
  function step(delta) {
    let idx = state.visible.findIndex((q) => q.id === state.selected);
    if (idx < 0) {
      idx = all.findIndex((q) => q.id === state.selected);
      const next = all[idx + delta];
      if (next) openDetail(next.id);
    } else {
      const next = state.visible[idx + delta];
      if (next) openDetail(next.id);
    }
  }
  function highlightPython(source) {
    const lex =
      /(#[^\n]*|(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(?:from|import|as|def|return|if|elif|else|for|in|while|try|except|with|class|pass|lambda|not|and|or|is|None|True|False|print|raise|yield|break|continue)\b|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*(?=\())/g;
    let cursor = 0,
      result = "";
    for (const m of source.matchAll(lex)) {
      const idx = m.index;
      result += escape(source.slice(cursor, idx));
      const v = m[0];
      let type = v.startsWith("#")
        ? "comment"
        : v.startsWith('"') || v.startsWith("'")
          ? "string"
          : /^\d/.test(v)
            ? "number"
            : /^(from|import|as|def|return|if|elif|else|for|in|while|try|except|with|class|pass|lambda|not|and|or|is|None|True|False|raise|yield|break|continue)$/.test(
                  v,
                )
              ? "keyword"
              : "function";
      result += `<span class="tok-${type}">${escape(v)}</span>`;
      cursor = idx + v.length;
    }
    return result + escape(source.slice(cursor));
  }
  function renderMath(tex) {
    return tex
      ? `<div class="math-display" role="math" aria-label="Mathematical formula">\\[${escape(tex)}\\]</div>`
      : "";
  }
  function codeCell(source, filename = "example.py") {
    if (!source) return "";
    const lines = String(source).split("\n");
    return `<div class="editor lesson-editor"><div class="editor-head"><div class="editor-file"><span class="editor-file-name">${escape(filename)}</span></div><button class="copy-code" type="button" aria-label="Copy Python code">${ICON.copy} Copy code</button></div><pre class="codebox"><code>${lines.map((line, i) => `<span class="code-line"><span class="line-number">${i + 1}</span><span class="line-text">${highlightPython(line) || " "}</span></span>`).join("")}</code></pre></div>`;
  }
  function rich(s) {
    return escape(s || "")
      .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\n\n/g, '<span class="text-break"></span>')
      .replace(/\n/g, "<br>");
  }
  function comparisonHeaders(q) {
    const map = {
      561: ["StandardScaler", "MinMaxScaler"],
      107: ["Parameter", "Hyperparameter"],
      739: ["Soft-margin SVM", "Logistic regression"],
      915: ["Boosting concept", "XGBoost / LightGBM"],
      342: ["Accuracy", "Precision"],
      893: ["Bias", "Variance"],
      918: ["Underfitting", "Overfitting"],
      908: ["hstack", "vstack"],
      1044: ["GridSearchCV", "RandomizedSearchCV"],
      1038: ["Bagging", "Boosting"],
      784: ["K-Nearest Neighbors", "K-Means"],
      948: ["hstack", "vstack"],
      229: ["Matplotlib", "Seaborn"],
      537: ["Histogram", "Bar chart"],
      98: ["One-Hot Encoding", "Ordinal / Label Encoding"],
      96: ["StandardScaler", "MinMaxScaler"],
      11: ["GridSearchCV", "RandomizedSearchCV"],
      15: ["Bagging", "Boosting"],
      12: ["XGBoost", "LightGBM"],
      58: ["Random Forest", "XGBoost"],
      80: ["Supervised", "Unsupervised"],
      281: ["KNN", "K-Means"],
      79: ["K-Means random init", "K-Means++ init"],
      382: ["Pipeline", "ColumnTransformer"],
      381: ["Transformer", "Pipeline"],
      935: ["Macro average", "Micro average"],
      977: ["Macro average", "Micro average"],
      674: ["RMSE", "RMSLE"],
      908: ["hstack", "vstack"],
      42: ["Authentication", "Authorization"],
      162: ["Batch GD", "Stochastic GD"],
      199: ["Machine Learning", "Deep Learning"],
      622: ["Word TF-IDF", "Character TF-IDF"],
      166: ["Graph", "Tree"],
      919: ["L1", "L2"],
      958: ["L1", "L2"],
      735: ["Level-wise", "Leaf-wise"],
    };
    return map[q.id] || ["First approach", "Second approach"];
  }
  function comparisonTable(q, rows) {
    if (!rows || !rows.length) return "";
    const names = comparisonHeaders(q);
    return `<section class="direct-section"><h3>Side-by-side comparison</h3><div class="compare-scroll"><table class="compare-table"><thead><tr><th scope="col">Aspect</th><th scope="col">${escape(names[0])}</th><th scope="col">${escape(names[1])}</th></tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${rich(r[0])}</th><td>${rich(r[1])}</td><td>${rich(r[2])}</td></tr>`).join("")}</tbody></table></div></section>`;
  }
  function renderDetail() {
    const q = all.find((x) => x.id === state.selected);
    if (!q) return;
    const a = q.answer_v7;
    const short = a.short || a.summary || "Question-specific answer not available";
    const detail = a.detail || "";
    const code = a.code || "";
    const blocks = [];
    if (a.comparison?.length) blocks.push(comparisonTable(q, a.comparison));
    if (detail)
      blocks.push(
        `<section class="direct-section"><h3>${a.kind === "project" ? "How to substantiate your answer" : "Why this matters"}</h3><div class="direct-prose">${rich(detail)}</div></section>`,
      );
    if (a.example)
      blocks.push(
        `<section class="direct-section"><h3>Example</h3><div class="direct-prose">${rich(a.example)}</div></section>`,
      );
    if (a.formula)
      blocks.push(
        `<section class="direct-section"><h3>Formula</h3>${renderMath(a.formula)}</section>`,
      );
    if (code)
      blocks.push(
        `<section class="direct-section"><h3>${a.kind === "code" ? "Working Python solution" : "Python example"}</h3>${codeCell(code)}</section>`,
      );
    if (a.note)
      blocks.push(
        `<div class="answer-important"><strong>Remember</strong><p>${rich(a.note)}</p></div>`,
      );
    if (a.kind === "needs_review")
      blocks.push(
        `<div class="answer-important"><strong>Needs source context</strong><p>Do not memorize a fabricated answer. Check the relevant notebook or task specification.</p></div>`,
      );
    $("detailContent").innerHTML =
      `<header class="lesson-title"><h2>${escape(q.title)}</h2><div class="detail-badges">${q.levels.map((l) => `<span class="tag level${l}">Level ${l}</span>`).join("")}</div></header><section class="answer-direct"><div class="answer-label">${a.kind === "code" ? "WHAT TO WRITE" : a.kind === "project" ? "ANSWER FROM YOUR NOTEBOOK" : "DIRECT VIVA ANSWER"}</div><div class="direct-answer">${rich(short)}</div></section>${blocks.join("")}`;
    if (window.MathJax && window.MathJax.typesetPromise) {
      window.MathJax.typesetClear?.([$("detailContent")]);
      window.MathJax.typesetPromise([$("detailContent")]).catch(() => {});
    }
    $("bookmarkDetailBtn").innerHTML = ICON.bookmark;
    $("bookmarkDetailBtn").classList.toggle("bookmarked", !!saved.bookmarks[q.id]);
    $("markDoneBtn").classList.toggle("completed", !!saved.done[q.id]);
    $("markDoneBtn").innerHTML =
      ICON.check + (saved.done[q.id] ? " Mastered" : " Mark as mastered");
    let idx = state.visible.findIndex((x) => x.id === q.id);
    if (idx < 0) {
      idx = all.findIndex((x) => x.id === q.id);
      $("prevBtn").disabled = idx <= 0;
      $("nextBtn").disabled = idx >= all.length - 1;
    } else {
      $("prevBtn").disabled = idx <= 0;
      $("nextBtn").disabled = idx >= state.visible.length - 1;
    }
    $("detailContent").scrollTop = 0;
    document.querySelectorAll(".copy-code").forEach(
      (btn) =>
        (btn.onclick = () =>
          navigator.clipboard
            ?.writeText(code)
            .then(() => {
              btn.innerHTML = ICON.check + " Copied";
            })
            .catch(() => {
              btn.textContent = "Select code to copy";
            })),
    );
  }
  function download(name, content, type) {
    let a = document.createElement("a"),
      url = URL.createObjectURL(new Blob([content], { type }));
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  setup();
})();
