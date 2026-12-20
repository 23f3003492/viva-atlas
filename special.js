(() => {
  "use strict";
  const data = window.TERM_VIVA;
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const getJSON = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key) || "{}") || {};
    } catch {
      return {};
    }
  };
  const icons = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13z"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
  };
  function icon(name) {
    return `<svg class="icon" viewBox="0 0 24 24">${icons[name]}</svg>`;
  }
  function setupTheme() {
    const btn = document.querySelector("[data-theme-toggle]");
    function update() {
      const dark = document.documentElement.dataset.theme === "dark";
      btn.innerHTML = icon(dark ? "sun" : "moon");
      btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      document.querySelector('meta[name="theme-color"]').content = dark ? "#0b1322" : "#f6f8fc";
    }
    update();
    btn.onclick = () => {
      let val = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = val;
      try {
        localStorage.setItem("viva-atlas-theme", val);
      } catch {}
      update();
    };
  }
  function setupMobile() {
    const open = $("mobileMenu"),
      rail = $("navRail"),
      bk = $("navBackdrop");
    if (!open) return;
    open.onclick = () => {
      rail.classList.add("open");
      bk.classList.add("visible");
    };
    bk.onclick = () => {
      rail.classList.remove("open");
      bk.classList.remove("visible");
    };
    $("sectionNav").addEventListener("click", (event) => {
      if (!event.target.closest("button")) return;
      rail.classList.remove("open");
      bk.classList.remove("visible");
    });
  }
  function inlineMD(str) {
    return esc(str)
      .replace(/`([^`\n]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
  }
  const lexer =
    /(#[^\n]*|(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(?:from|import|as|def|return|if|elif|else|for|in|while|try|except|finally|with|class|pass|lambda|not|and|or|is|None|True|False|print|raise|yield|break|continue)\b|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*(?=\())/g;
  function highlight(source) {
    let res = "",
      i = 0;
    for (const match of source.matchAll(lexer)) {
      let k = match.index;
      res += esc(source.slice(i, k));
      let v = match[0],
        cls = v.startsWith("#")
          ? "com"
          : v[0] === '"' || v[0] === "'"
            ? "str"
            : /^\d/.test(v)
              ? "num"
              : /^(from|import|as|def|return|if|elif|else|for|in|while|try|except|finally|with|class|pass|lambda|not|and|or|is|None|True|False|raise|yield|break|continue)$/.test(
                    v,
                  )
                ? "key"
                : "fn";
      res += `<span class="syntax-${cls}">${esc(v)}</span>`;
      i = k + v.length;
    }
    return res + esc(source.slice(i));
  }
  function editor(src, name = "exercise.py") {
    const lines = String(src || "").split("\n");
    return `<div class="editor"><div class="editor-bar"><span><i class="file-dot"></i>${esc(name)}</span><button class="copy-btn" type="button" data-copy-code>Copy code</button></div><pre class="code-lines"><code>${lines.map((line, i) => `<span class="code-row"><span class="code-num">${i + 1}</span><span class="code-body">${highlight(line) || " "}</span></span>`).join("")}</code></pre></div>`;
  }
  function wireCopy(root, raw) {
    root.querySelectorAll("[data-copy-code]").forEach((btn) => {
      btn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(raw);
          btn.textContent = "Copied";
        } catch {
          let tmp = document.createElement("textarea");
          tmp.value = raw;
          document.body.append(tmp);
          tmp.select();
          try {
            document.execCommand("copy");
            btn.textContent = "Copied";
          } catch {
            btn.textContent = "Select code";
          }
          tmp.remove();
        }
        setTimeout(() => {
          if (btn.isConnected) btn.textContent = "Copy code";
        }, 1800);
      };
    });
  }
  const state = { category: "all", filter: "all", search: "", selected: null, visible: [] };
  const completed = getJSON("va-term-progress-v8");
  const saveProgress = () => {
    try {
      localStorage.setItem("va-term-progress-v8", JSON.stringify(completed));
    } catch {}
  };
  const currentList = () => data.questions;
  const stableId = (item) => item.id;
  function isDone(item) {
    return !!completed[stableId(item)];
  }
  function setHash(item) {
    if (!item) return;
    const hash = "#" + item.id;
    try {
      history.replaceState(null, "", hash);
    } catch {
      location.hash = hash;
    }
  }
  function catList() {
    return [...new Set(data.questions.map((x) => x.category))];
  }
  function makeSections() {
    let cats = catList(),
      nav = $("sectionNav");
    nav.innerHTML =
      `<button data-cat="all" class="${state.category === "all" ? "active" : ""}"><span>All questions</span><span class="count">${currentList().length}</span></button>` +
      cats
        .map(
          (cat) =>
            `<button data-cat="${esc(cat)}" class="${state.category === cat ? "active" : ""}"><span>${esc(cat)}</span><span class="count">${currentList().filter((x) => x.category === cat).length}</span></button>`,
        )
        .join("");
    nav.querySelectorAll("button").forEach(
      (btn) =>
        (btn.onclick = () => {
          state.category = btn.dataset.cat;
          state.selected = null;
          makeSections();
          renderList();
        }),
    );
  }
  function filterRows() {
    let src = currentList();
    return src.filter((x) => {
      if (state.category !== "all" && x.category !== state.category) return false;
      if (state.filter === "theory" && x.kind !== "theory") return false;
      if (state.filter === "coding" && x.kind !== "coding") return false;
      if (state.filter === "unread" && isDone(x)) return false;
      if (state.search) {
        const hay = [x.question, x.answer, x.detail, x.category, x.code].join(" ").toLowerCase();
        if (!hay.includes(state.search)) return false;
      }
      return true;
    });
  }
  function renderList() {
    state.visible = filterRows();
    $("cellCount").textContent = `${state.visible.length} shown`;
    let list = $("cellList");
    if (!state.visible.length) {
      list.innerHTML = '<div class="empty-message">No matches. Try another topic or filter.</div>';
      state.selected = null;
      renderDetail();
      return;
    }
    let group = "";
    list.innerHTML = state.visible
      .map((item) => {
        let sec = item.category;
        const header = sec !== group ? `<div class="cell-group">${esc(sec)}</div>` : "";
        group = sec;
        const id = stableId(item),
          selected = state.selected === id;
        return (
          header +
          `<button class="cell-link ${selected ? "active" : ""}" data-id="${esc(id)}" type="button" aria-label="Read ${esc(item.question)}"><span class="cell-index">${String(data.questions.indexOf(item) + 1).padStart(2, "0")}</span><span class="cell-main"><span class="cell-title">${esc(item.question)}</span><span class="cell-meta"><span>${item.kind === "coding" ? "Code exercise" : "Concept"}</span>${isDone(item) ? '<span class="complete">✓ Reviewed</span>' : ""}</span></span></button>`
        );
      })
      .join("");
    list.querySelectorAll("[data-id]").forEach(
      (btn) =>
        (btn.onclick = () => {
          state.selected = btn.dataset.id;
          const item = state.visible.find((x) => stableId(x) === state.selected);
          setHash(item);
          renderList();
          if (window.innerWidth <= 900)
            $("termDetail")?.scrollIntoView({ behavior: "smooth", block: "start" });
          $("navRail").classList.remove("open");
          $("navBackdrop").classList.remove("visible");
        }),
    );
    if (!state.selected || !state.visible.some((x) => stableId(x) === state.selected))
      state.selected = stableId(state.visible[0]);
    list.querySelector(`[data-id="${CSS.escape(state.selected)}"]`)?.classList.add("active");
    renderDetail();
    progress();
  }
  function progress() {
    let arr = currentList();
    let count = arr.filter(isDone).length;
    $("railProgressText").textContent = `${count} of ${arr.length} questions mastered`;
    $("progressBar").style.width = (100 * count) / Math.max(1, arr.length) + "%";
  }
  function footer(item) {
    const idx = state.visible.findIndex((x) => stableId(x) === stableId(item)),
      prev = idx > 0,
      next = idx < state.visible.length - 1;
    return `<footer class="detail-bottom"><button class="solid-btn ${isDone(item) ? "done" : ""}" id="toggleMastery">${icon("check")} ${isDone(item) ? "Mastered — undo" : "Mark as mastered"}</button><div class="pager"><button class="outline-btn" id="goPrev" ${!prev ? "disabled" : ""}>← Previous</button><button class="outline-btn" id="goNext" ${!next ? "disabled" : ""}>Next →</button></div></footer>`;
  }
  function attachFooter(item) {
    let btn = $("toggleMastery");
    if (btn)
      btn.onclick = () => {
        completed[stableId(item)] = !isDone(item);
        saveProgress();
        renderList();
        progress();
      };
    $("goPrev")?.addEventListener("click", () => move(-1));
    $("goNext")?.addEventListener("click", () => move(1));
  }
  function move(dx) {
    let ix = state.visible.findIndex((x) => stableId(x) === state.selected);
    if (ix < 0) return;
    let n = state.visible[ix + dx];
    if (!n) return;
    state.selected = stableId(n);
    setHash(n);
    renderList();
    const d = $("termDetail");
    d?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function typeset() {
    window.MathJax?.typesetPromise?.([$("termDetail")]).catch(() => {});
  }
  function renderTerm(item) {
    let root = $("termDetail");
    const levels = item.levels;
    root.innerHTML = `<div class="d-eyebrow">${esc(item.category)} · Viva practice</div><h2 class="detail-heading">${esc(item.question)}</h2><div class="detail-sub">${levels.map((l) => `<span class="tag">Level ${esc(l)}</span>`).join("")}<span class="tag">${item.kind === "coding" ? "Hands-on coding" : "Theory question"}</span>${isDone(item) ? '<span class="tag good">Mastered</span>' : ""}</div><section class="detail-intro"><span class="tiny-label">DIRECT VIVA ANSWER</span><p>${inlineMD(item.answer)}</p></section>
 ${item.detail ? `<section class="detail-section"><h3>Explanation and important distinction</h3><div class="answer-prose"><p>${inlineMD(item.detail)}</p></div></section>` : ""}
 ${item.formula ? `<section class="detail-section"><h3>Formula</h3><div class="math-area">\\[${esc(item.formula)}\\]</div></section>` : ""}
 ${item.code ? `<section class="detail-section"><h3>Python solution</h3>${editor(item.code, "viva_exercise.py")}</section>` : ""}
${footer(item)}`;
    wireCopy(root, item.code);
    attachFooter(item);
    if (item.formula) typeset();
  }
  function renderDetail() {
    let item = currentList().find((x) => stableId(x) === state.selected);
    if (!item) {
      $("termDetail").innerHTML =
        '<div class="loading">Select a question from the navigator.</div>';
      return;
    }
    renderTerm(item);
  }
  function bindControls() {
    $("cellSearch").oninput = (e) => {
      state.search = e.target.value.trim().toLowerCase();
      renderList();
    };
    $("cellFilters")
      .querySelectorAll("[data-filter]")
      .forEach(
        (btn) =>
          (btn.onclick = () => {
            state.filter = btn.dataset.filter;
            $("cellFilters")
              .querySelectorAll("[data-filter]")
              .forEach((b) => b.classList.toggle("active", b === btn));
            renderList();
          }),
      );
    window.addEventListener("keydown", (e) => {
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
        e.preventDefault();
        $("cellSearch").focus();
      }
      if (e.key === "Escape") {
        $("navRail").classList.remove("open");
        $("navBackdrop").classList.remove("visible");
      }
      if (e.altKey && e.key === "ArrowLeft") move(-1);
      if (e.altKey && e.key === "ArrowRight") move(1);
    });
  }
  function init() {
    setupTheme();
    $("termTotal").textContent = data.questions.length;
    $("termCoding").textContent = data.questions.filter((q) => q.kind === "coding").length;
    state.selected = location.hash.slice(1);
    makeSections();
    setupMobile();
    bindControls();
    renderList();
  }
  init();
})();
