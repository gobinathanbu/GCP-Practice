/* ACE Path — app logic: routing, progress, rendering, quizzes, mock exam */
(function () {
  const ACE = window.ACE;
  const MODS = ACE.modules;
  const DOMAINS = {
    1: { name: "Setting up a cloud solution environment", weight: "~20%" },
    2: { name: "Planning & implementing a cloud solution", weight: "~30%" },
    3: { name: "Ensuring successful operation", weight: "~30%" },
    4: { name: "Configuring access & security", weight: "~20%" },
  };
  const PASS = 70;
  const $view = document.getElementById("view");
  const $nav = document.getElementById("nav");

  /* ---------------- Progress store ---------------- */
  const KEY = "acePath.v1";
  let P = load();
  function load() {
    try { return { ...fresh(), ...(JSON.parse(localStorage.getItem(KEY)) || {}) }; } catch (e) { return fresh(); }
  }
  function fresh() { return { mods: {}, mocks: [], review: false, flash: {}, wrong: {}, seen: {}, guide: {} }; }
  function save() { localStorage.setItem(KEY, JSON.stringify(P)); renderNav(); }
  function mp(id) { return (P.mods[id] = P.mods[id] || { learn: false, diagram: false, lab: {}, labDone: false, quiz: null }); }

  function modPct(m) {
    const s = mp(m.id);
    let p = 0;
    if (s.learn) p += 34;
    if (s.labDone) p += 33;
    if (s.quiz !== null && s.quiz >= PASS) p += 33;
    return p;
  }
  function overallPct() {
    const total = MODS.reduce((a, m) => a + modPct(m), 0) / MODS.length;
    const mockBonus = P.mocks.some((x) => x.pct >= PASS) ? 100 : 0;
    return Math.round(total * 0.9 + mockBonus * 0.1);
  }
  function domainPct(d) {
    const ms = MODS.filter((m) => m.domains.includes(d));
    if (!ms.length) return 0;
    return Math.round(ms.reduce((a, m) => a + modPct(m), 0) / ms.length);
  }

  /* ---------------- Roadmap (1 hour a day, Mon–Fri) ---------------- */
  function buildDays() {
    const days = [];
    MODS.forEach((m) => {
      days.push({ mod: m, kind: "learn", title: m.short, what: "Lessons + animated diagram", link: `#/module/${m.id}/learn`, done: () => mp(m.id).learn });
      days.push({ mod: m, kind: "practice", title: m.short, what: "Hands-on lab + quiz", link: `#/module/${m.id}/lab`, done: () => mp(m.id).labDone && (mp(m.id).quiz || 0) >= PASS });
    });
    days.push({ kind: "guide", title: "Exam guide check", what: "Tick every official topic", link: "#/guide", done: () => ACE.guide.every((g) => P.guide[g.id]) });
    days.push({ kind: "review", title: "Revision day", what: "Flashcards + cheat sheet", link: "#/flashcards", done: () => P.review });
    days.push({ kind: "mock", title: "Mock exam", what: "50 questions · 2 hours", link: "#/mock", done: () => P.mocks.some((x) => x.pct >= PASS) });
    return days;
  }

  /* ---------------- Helpers ---------------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function ring(pct, size = 130, color = "#fff", track = "rgba(255,255,255,.25)") {
    const r = 52, c = 2 * Math.PI * r;
    return `<svg class="ring" viewBox="0 0 130 130" width="${size}" height="${size}">
      <circle cx="65" cy="65" r="${r}" fill="none" stroke="${track}" stroke-width="12"/>
      <circle cx="65" cy="65" r="${r}" fill="none" stroke="${color}" stroke-width="12" stroke-linecap="round"
        stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}" transform="rotate(-90 65 65)" style="transition:stroke-dashoffset .8s"/>
      <text x="65" y="73" text-anchor="middle">${pct}%</text></svg>`;
  }
  window.copyCmd = function (btn) {
    const txt = btn.closest(".cmd").querySelector("pre").innerText;
    navigator.clipboard && navigator.clipboard.writeText(txt);
    btn.textContent = "Copied ✓";
    setTimeout(() => (btn.textContent = "Copy"), 1200);
  };

  /* ---------------- Nav ---------------- */
  function renderNav() {
    const h = location.hash || "#/";
    const link = (href, icon, label, extra = "") =>
      `<a href="${href}" class="${h === href || (href !== "#/" && h.startsWith(href + "/")) ? "active" : ""}"><span class="num">${icon}</span><span class="label">${label}</span>${extra}</a>`;
    let html = `<div class="nav-title">Start</div>`;
    html += link("#/", "🏠", "Dashboard");
    html += link("#/roadmap", "🗓", "Study Roadmap");
    html += link("#/glossary", "📚", "Glossary");
    html += `<div class="nav-title">Modules</div>`;
    MODS.forEach((m, i) => {
      const p = modPct(m);
      const cls = p >= 100 ? "done" : p > 0 ? "part" : "";
      const active = h.startsWith(`#/module/${m.id}/`) ? "active" : "";
      html += `<a href="#/module/${m.id}/learn" class="${active}"><span class="num ${cls}">${p >= 100 ? "✓" : i + 1}</span><span class="label">${m.icon} ${m.short}</span></a>`;
    });
    html += `<div class="nav-title">Exam prep</div>`;
    html += link("#/guide", "☑️", "Exam Topics");
    html += link("#/practice", "🔁", "Practice & Mistakes");
    html += link("#/flashcards", "🃏", "Flashcards");
    html += link("#/cheatsheet", "📋", "Cheat Sheet");
    html += link("#/mock", "🎯", "Mock Exam");
    $nav.innerHTML = html;
  }

  /* ---------------- Dashboard ---------------- */
  function viewDashboard() {
    const days = buildDays();
    const nextIdx = days.findIndex((d) => !d.done());
    const next = days[nextIdx];
    const doneMods = MODS.filter((m) => modPct(m) >= 100).length;
    const quizzes = MODS.map((m) => mp(m.id).quiz).filter((x) => x !== null);
    const avgQuiz = quizzes.length ? Math.round(quizzes.reduce((a, b) => a + b, 0) / quizzes.length) : 0;
    const bestMock = P.mocks.length ? Math.max(...P.mocks.map((x) => x.pct)) : null;

    $view.innerHTML = `
      <div class="hero">
        ${ring(overallPct())}
        <div>
          <h1>Your path to Associate Cloud Engineer</h1>
          <p>${MODS.length} visual modules · animated diagrams · hands-on labs · quizzes · a full mock exam.
          One hour a day, Monday to Friday, for about ${Math.ceil(days.length / 5)} weeks. Everything is saved in this browser.</p>
        </div>
      </div>

      ${next ? `
      <div class="card today mt-lg">
        <div class="row">
          <div>
            <span class="pill blue">Day ${nextIdx + 1} of ${days.length} · Today's 1-hour session</span>
            <h2 style="margin-top:8px">${next.mod ? next.mod.icon + " " : ""}${next.title}</h2>
            <div class="muted">${next.what}</div>
          </div>
          <div class="spacer"></div>
          <a class="btn primary" href="${next.link}">Start session →</a>
        </div>
      </div>` : `<div class="card today mt-lg"><h2>🎉 You finished the whole roadmap!</h2><p class="muted">Keep taking the mock exam until you score 85%+ consistently, then book the real exam.</p></div>`}

      <div class="grid grid-4 mt">
        <div class="card stat"><b>${doneMods}/${MODS.length}</b><span>Modules completed</span></div>
        <div class="card stat"><b>${days.filter((d) => d.done()).length}/${days.length}</b><span>Study days done</span></div>
        <div class="card stat"><b>${quizzes.length ? avgQuiz + "%" : "—"}</b><span>Average quiz score</span></div>
        <div class="card stat"><b>${bestMock !== null ? bestMock + "%" : "—"}</b><span>Best mock exam</span></div>
      </div>

      <div class="grid grid-2 mt">
        <div class="card">
          <h3>📊 Readiness by exam section</h3>
          <p class="muted small">The ACE exam has 4 sections. Each bar fills as you finish the modules that cover it.</p>
          ${[1, 2, 3, 4].map((d) => `
            <div class="domain-row">
              <span class="name">${d}. ${DOMAINS[d].name} <span class="muted small">(${DOMAINS[d].weight})</span></span>
              <span class="pct">${domainPct(d)}%</span>
              <div class="bar"><i style="width:${domainPct(d)}%"></i></div>
            </div>`).join("")}
        </div>
        <div class="card">
          <h3>🎓 About the exam</h3>
          <table class="cs-table">
            <tr><th>Exam</th><td>Google Cloud Associate Cloud Engineer (ACE)</td></tr>
            <tr><th>Format</th><td>50–60 multiple-choice and multiple-select questions</td></tr>
            <tr><th>Time</th><td>2 hours</td></tr>
            <tr><th>Fee</th><td>About US$125 (taxes may apply)</td></tr>
            <tr><th>Valid for</th><td>3 years</td></tr>
            <tr><th>Taken</th><td>Online (proctored) or at a test center</td></tr>
          </table>
          <p class="muted small">Check the official exam guide on cloud.google.com before booking. Details can change.</p>
        </div>
      </div>

      <div class="card mt">
        <h3>🧭 How to use this app</h3>
        <div class="grid grid-4 small">
          <div><b>1. Learn</b><br>Read the lessons. Every module starts with a simple real-world analogy.</div>
          <div><b>2. See it</b><br>Step through the animated diagram to see how the pieces connect.</div>
          <div><b>3. Do it</b><br>Follow the lab in a free GCP account. Typing commands yourself makes them stick.</div>
          <div><b>4. Test it</b><br>Pass the quiz with 70% or more. Then take the mock exam at the end.</div>
        </div>
      </div>`;
  }

  /* ---------------- Roadmap ---------------- */
  function viewRoadmap() {
    const days = buildDays();
    let html = `<h1>🗓 ${Math.ceil(days.length / 5)}-Week Roadmap</h1><p class="muted">One hour a day, Monday to Friday. Use weekends to catch up or repeat the labs. Click any day to open it.</p>`;
    for (let w = 0; w < Math.ceil(days.length / 5); w++) {
      const chunk = days.slice(w * 5, w * 5 + 5);
      const wdone = chunk.filter((d) => d.done()).length;
      html += `<div class="week"><h3>Week ${w + 1} <span class="pill ${wdone === chunk.length ? "green" : "blue"}">${wdone}/${chunk.length}</span></h3><div class="days">`;
      chunk.forEach((d, i) => {
        const n = w * 5 + i + 1;
        html += `<div class="day ${d.done() ? "done" : ""}" onclick="location.hash='${d.link}'">
          <div class="d">Day ${n} · ${["Mon", "Tue", "Wed", "Thu", "Fri"][i]}</div>
          <div class="t">${d.mod ? d.mod.icon + " " : d.kind === "mock" ? "🎯 " : "🃏 "}${d.title}</div>
          <div class="muted">${d.what}</div></div>`;
      });
      html += `</div></div>`;
    }
    $view.innerHTML = html;
  }

  /* ---------------- Module ---------------- */
  function viewModule(id, tab) {
    const m = MODS.find((x) => x.id === id);
    if (!m) return viewDashboard();
    const s = mp(m.id);
    const idx = MODS.indexOf(m);
    const tabs = [
      ["learn", "📖 Learn", s.learn],
      ["diagram", "🎬 Diagram", s.diagram],
      ["commands", "⌨️ Commands", false],
      ["lab", "🧪 Lab", s.labDone],
      ["quiz", "✅ Quiz", (s.quiz || 0) >= PASS],
    ];
    $view.innerHTML = `
      <div class="mod-head">
        <div class="mod-icon">${m.icon}</div>
        <div style="flex:1">
          <div class="muted small">Module ${idx + 1} of ${MODS.length} · Exam sections: ${m.domains.map((d) => `<span class="pill purple">${d}. ${DOMAINS[d].name}</span>`).join(" ")}</div>
          <h1 style="margin-top:6px">${m.title}</h1>
          <div class="muted">${m.summary}</div>
        </div>
      </div>
      <div class="tabs">${tabs.map(([k, l, ok]) => `<a class="tab ${k === tab ? "active" : ""}" href="#/module/${m.id}/${k}">${l}${ok ? '<span class="ok">✓</span>' : ""}</a>`).join("")}</div>
      <div id="tabbody"></div>
      <div class="row mt-lg">
        ${idx > 0 ? `<a class="btn" href="#/module/${MODS[idx - 1].id}/learn">← ${MODS[idx - 1].short}</a>` : ""}
        <div class="spacer"></div>
        ${idx < MODS.length - 1 ? `<a class="btn" href="#/module/${MODS[idx + 1].id}/learn">${MODS[idx + 1].short} →</a>` : `<a class="btn primary" href="#/mock">Go to the mock exam →</a>`}
      </div>`;
    const body = document.getElementById("tabbody");
    ({ learn: tabLearn, diagram: tabDiagram, commands: tabCommands, lab: tabLab, quiz: tabQuiz }[tab] || tabLearn)(m, body);
  }

  function tabLearn(m, el) {
    const s = mp(m.id);
    el.innerHTML = `
      <div class="analogy"><div class="e">${m.analogy.emoji}</div><div><b>Think of it like this:</b> ${m.analogy.text}</div></div>
      ${m.lessons.map((l, i) => `<div class="card lesson"><h3><span class="n">${i + 1}</span>${l.t}</h3>${l.h}</div>`).join("")}
      <div class="card lesson"><h3>🎯 Exam tips for this module</h3>${m.tips.map((t) => `<div class="exam-tip">${t}</div>`).join("")}</div>
      <div class="row mt">
        <button class="btn ${s.learn ? "success" : "primary"}" id="markLearn">${s.learn ? "✓ Lessons completed" : "Mark lessons as read"}</button>
        <a class="btn" href="#/module/${m.id}/diagram">Next: watch the diagram 🎬</a>
      </div>`;
    document.getElementById("markLearn").onclick = () => { s.learn = !s.learn; save(); route(); };
  }

  function tabDiagram(m, el) {
    const s = mp(m.id);
    el.innerHTML = `<div id="dg"></div>
      <p class="muted small mt">Tip: press <b>Play</b> to watch it all, or use <b>Next</b> to go one step at a time. The moving dots show traffic, requests or data.</p>
      <div class="row"><a class="btn primary" href="#/module/${m.id}/commands">Next: learn the commands ⌨️</a></div>`;
    window.renderDiagram(document.getElementById("dg"), m.diagram, () => { if (!s.diagram) { s.diagram = true; save(); } });
  }

  function tabCommands(m, el) {
    el.innerHTML = `<p class="muted">These are the commands you will use in the lab. The exam often asks <i>which command</i> does something, so learn how they are built: <code>gcloud &lt;service&gt; &lt;resource&gt; &lt;action&gt; --flags</code>.</p>
      ${m.commands.map(([c, d]) => `<div class="cmd"><pre>${esc(c)}</pre><div class="desc">${d}<button class="btn copy" onclick="copyCmd(this)">Copy</button></div></div>`).join("")}
      <div class="row mt"><a class="btn primary" href="#/module/${m.id}/lab">Next: do the lab 🧪</a></div>`;
  }

  function tabLab(m, el) {
    const s = mp(m.id);
    const L = m.lab;
    const render = () => {
      const checked = L.steps.filter((_, i) => s.lab[i]).length;
      el.innerHTML = `
        <div class="card">
          <div class="row"><h2 style="margin:0">🧪 ${L.title}</h2><div class="spacer"></div><span class="pill ${checked === L.steps.length ? "green" : "blue"}">${checked}/${L.steps.length} steps</span></div>
          <p class="muted">${L.goal}</p>
          <div class="warn">🔑 <b>Do this first, every time you open Cloud Shell.</b> It forgets variables between sessions. Replace YOUR_PROJECT_ID with the ID you created in the Projects &amp; Billing lab:<br><code>gcloud config set project YOUR_PROJECT_ID</code><br><code>export PROJECT_ID=$(gcloud config get-value project)</code></div>
          <div class="note">💰 <b>Cost:</b> ${L.cost} &nbsp;·&nbsp; ⏱ about ${L.time || "30 min"}. Run the commands in <b>Cloud Shell</b> (the <code>&gt;_</code> icon at the top-right of the Cloud Console).</div>
          ${L.steps.map((st, i) => `
            <label class="lab-step ${s.lab[i] ? "checked" : ""}">
              <input type="checkbox" data-i="${i}" ${s.lab[i] ? "checked" : ""}/>
              <div style="flex:1;min-width:0"><div class="txt">${st.t}</div>${st.c ? `<pre>${esc(st.c)}</pre>` : ""}</div>
            </label>`).join("")}
        </div>
        ${L.cleanup ? `<div class="warn mt">🧹 <b>Clean up afterwards so you don't get charged:</b><pre style="background:#0f172a;color:#e2e8f0;padding:10px 14px;border-radius:10px;font-family:var(--mono);font-size:.82rem;white-space:pre-wrap;margin:8px 0 0">${esc(L.cleanup)}</pre></div>` : ""}
        <div class="row mt">
          <button class="btn ${s.labDone ? "success" : "primary"}" id="labDone">${s.labDone ? "✓ Lab completed" : "Mark lab as complete"}</button>
          <a class="btn" href="#/module/${m.id}/quiz">Next: take the quiz ✅</a>
        </div>`;
      el.querySelectorAll("input[type=checkbox]").forEach((cb) => (cb.onchange = () => {
        s.lab[cb.dataset.i] = cb.checked;
        if (L.steps.every((_, i) => s.lab[i])) s.labDone = true;
        save(); render();
      }));
      document.getElementById("labDone").onclick = () => { s.labDone = !s.labDone; save(); route(); };
    };
    render();
  }

  /* ---------------- Question rendering (shared) ---------------- */
  // Prepare a question: shuffle options and remap the answer(s)
  function prep(q) {
    const order = shuffle(q.o.map((_, i) => i));
    const ans = Array.isArray(q.a) ? q.a : [q.a];
    return { ...q, o: order.map((i) => q.o[i]), ans: ans.map((a) => order.indexOf(a)).sort(), multi: Array.isArray(q.a) };
  }
  const sameSet = (a, b) => a.length === b.length && a.slice().sort().every((x, i) => x === b.slice().sort()[i]);

  function optsHtml(q, picked, reveal) {
    return q.o.map((o, i) => {
      let cls = "";
      if (reveal) { if (q.ans.includes(i)) cls = "right"; else if (picked.includes(i)) cls = "wrong"; }
      else if (picked.includes(i)) cls = "sel";
      return `<div class="opt ${cls} ${reveal ? "locked" : ""}" data-i="${i}"><span class="k">${"ABCDEF"[i]}</span><span>${o}</span></div>`;
    }).join("");
  }

  /* ---------------- Module quiz ---------------- */
  function tabQuiz(m, el) {
    const s = m.practice ? { quiz: null } : mp(m.id);
    const qs = shuffle(m.quiz).map(prep);
    let i = 0, correct = 0, picked = [], revealed = false;
    const start = () => {
      el.innerHTML = `<div class="card q-card"><h2>✅ ${m.short} quiz</h2>
        <p class="muted">${qs.length} practice questions. ${m.practice ? "Practice only: this does not change your module scores." : `You need <b>${PASS}%</b> to pass the module.`}
        ${s.quiz !== null ? `Your best score so far: <b>${s.quiz}%</b>.` : ""}</p>
        <button class="btn primary" id="go">Start quiz</button></div>`;
      document.getElementById("go").onclick = draw;
    };
    const draw = () => {
      const q = qs[i];
      el.innerHTML = `<div class="card q-card">
        <div class="q-meta"><span>Question ${i + 1} of ${qs.length}</span><span>${correct} correct</span></div>
        <div class="bar" style="margin-bottom:16px"><i style="width:${(i / qs.length) * 100}%"></i></div>
        <div class="q-text">${q.q}${q.multi ? ` <span class="pill amber">Choose ${q.ans.length}</span>` : ""}</div>
        <div id="opts">${optsHtml(q, picked, revealed)}</div>
        ${revealed ? `<div class="explain">${sameSet(picked, q.ans) ? '<b class="ok">✓ Correct!</b>' : '<b class="no">✗ Not quite.</b>'} ${q.e}</div>` : ""}
        <div class="row mt">
          <div class="spacer"></div>
          ${revealed ? `<button class="btn primary" id="nx">${i === qs.length - 1 ? "See results" : "Next question →"}</button>`
                     : `<button class="btn primary" id="ck" ${picked.length ? "" : "disabled"}>Check answer</button>`}
        </div></div>`;
      if (!revealed) el.querySelectorAll(".opt").forEach((o) => (o.onclick = () => {
        const k = +o.dataset.i;
        if (q.multi) picked = picked.includes(k) ? picked.filter((x) => x !== k) : [...picked, k];
        else picked = [k];
        draw();
      }));
      const ck = document.getElementById("ck");
      if (ck) ck.onclick = () => { revealed = true; const ok = sameSet(picked, q.ans); if (ok) correct++; mark(q, ok); draw(); };
      const nx = document.getElementById("nx");
      if (nx) nx.onclick = () => { i++; picked = []; revealed = false; i < qs.length ? draw() : done(); };
    };
    const done = () => {
      const pct = Math.round((correct / qs.length) * 100);
      if (m.practice) {
        el.innerHTML = `<div class="card q-card" style="text-align:center"><div class="score-big">${pct}%</div><p>${correct} of ${qs.length} correct. Anything you got wrong is saved in your mistakes list.</p><button class="btn primary" id="backp">Back to practice</button></div>`;
        document.getElementById("backp").onclick = viewPractice;
        return;
      }
      s.quiz = Math.max(s.quiz || 0, pct);
      save();
      const pass = pct >= PASS;
      el.innerHTML = `<div class="card q-card" style="text-align:center">
        <div style="font-size:3rem">${pass ? "🎉" : "💪"}</div>
        <div class="score-big" style="color:${pass ? "var(--green)" : "var(--red)"}">${pct}%</div>
        <p>${correct} of ${qs.length} correct. ${pass ? "You passed this module!" : `You need ${PASS}% to pass. Read the lessons again and retry. The questions and options get shuffled each time.`}</p>
        <div class="row" style="justify-content:center">
          <button class="btn" id="retry">Retry quiz</button>
          ${pass ? (MODS.indexOf(m) < MODS.length - 1 ? `<a class="btn primary" href="#/module/${MODS[MODS.indexOf(m) + 1].id}/learn">Next module →</a>` : `<a class="btn primary" href="#/mock">Take the mock exam →</a>`) : `<a class="btn primary" href="#/module/${m.id}/learn">Review lessons</a>`}
        </div></div>`;
      document.getElementById("retry").onclick = () => tabQuiz(m, el);
    };
    start();
  }

  /* ---------------- Question bank, practice, guide, glossary ---------------- */
  function bank() { return ACE.mock.concat(MODS.flatMap((m) => m.quiz.map((q) => ({ ...q, d: q.d || m.domains[0] })))); }
  function pick(d, n) { return shuffle(bank().filter((q) => q.d === d)).sort((a, b) => (P.seen[a.q] || 0) - (P.seen[b.q] || 0)).slice(0, n); }
  function mark(q, ok) { if (ok) delete P.wrong[q.q]; else P.wrong[q.q] = 1; save(); }

  function viewPractice() {
    const wrong = bank().filter((q) => P.wrong[q.q]);
    $view.innerHTML = `<h1>🔁 Practice & Mistakes</h1>
      <p class="muted">${bank().length} questions in total. A wrong answer anywhere in the app is saved here until you get it right.</p>
      <div class="card today"><div class="row"><div><h3>My mistakes</h3><span class="muted">${wrong.length ? wrong.length + " to fix" : "None saved right now"}</span></div><div class="spacer"></div>
      <button class="btn primary" data-p="0" ${wrong.length ? "" : "disabled"}>Fix my mistakes</button></div></div>
      <div class="grid grid-2 mt">${[1, 2, 3, 4].map((d) => `<div class="card"><h3>${d}. ${DOMAINS[d].name}</h3><p class="muted small">${DOMAINS[d].weight} of the exam · ${bank().filter((q) => q.d === d).length} questions</p><button class="btn" data-p="${d}">Practice 10 questions</button></div>`).join("")}</div>`;
    $view.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => {
      const d = +b.dataset.p;
      const quiz = d ? pick(d, 10) : shuffle(wrong).slice(0, 20);
      if (d) { quiz.forEach((q) => (P.seen[q.q] = (P.seen[q.q] || 0) + 1)); save(); }
      $view.innerHTML = `<div id="pq"></div>`;
      tabQuiz({ practice: true, short: d ? "Section " + d : "My mistakes", quiz }, document.getElementById("pq"));
    }));
  }

  function viewGuide() {
    const done = ACE.guide.filter((g) => P.guide[g.id]).length;
    $view.innerHTML = `<h1>☑️ Exam topics checklist</h1>
      <p class="muted">The topics in Google's exam guide (checked December 2026), in our own short words, with a link to where this app teaches it. Tick a topic only when you could explain it to a friend. <a href="https://cloud.google.com/learn/certification/cloud-engineer" target="_blank" rel="noopener">Google's official exam page</a></p>
      <div class="card"><b>${done} of ${ACE.guide.length}</b> topics ticked<div class="bar mt"><i style="width:${(done / ACE.guide.length) * 100}%"></i></div></div>
      ${[1, 2, 3, 4].map((d) => `<div class="card mt"><h3>${d}. ${DOMAINS[d].name} <span class="pill purple">${DOMAINS[d].weight}</span></h3>
        ${ACE.guide.filter((g) => g.id[0] === String(d)).map((g) => `<label class="lab-step" style="padding:8px 0"><input type="checkbox" data-g="${g.id}" ${P.guide[g.id] ? "checked" : ""}/><span style="flex:1">${g.t}</span><a class="small" href="#/module/${g.m}/learn">${MODS.find((m) => m.id === g.m).short}</a></label>`).join("")}</div>`).join("")}`;
    $view.querySelectorAll("[data-g]").forEach((c) => (c.onchange = () => { const y = window.scrollY; P.guide[c.dataset.g] = c.checked; save(); viewGuide(); window.scrollTo(0, y); }));
  }

  function viewGlossary() {
    $view.innerHTML = `<h1>📚 Glossary</h1><p class="muted">Plain-English meanings for the words that confuse beginners.</p><input class="search" id="gq" placeholder="Search a word, e.g. subnet"/><div id="gl"></div>`;
    const draw = (f) => {
      document.getElementById("gl").innerHTML = `<table class="cs-table">${ACE.glossary.filter((g) => g.join(" ").toLowerCase().includes(f.toLowerCase())).map((g) => `<tr><th>${g[0]}</th><td>${g[1]}</td></tr>`).join("")}</table>`;
    };
    draw(""); document.getElementById("gq").oninput = (e) => draw(e.target.value);
  }

  // Interactive subnet size helper used in the basics module
  window.cidrCalc = function (n) {
    n = +n; const total = 2 ** (32 - n);
    document.getElementById("cidrOut").innerHTML = `<b>10.0.0.0/${n}</b> = ${total.toLocaleString()} addresses, ${(total - 4).toLocaleString()} usable in a Google Cloud subnet`;
    document.getElementById("cidrBits").innerHTML = Array.from({ length: 32 }, (_, i) => `<i style="display:inline-block;width:2.6%;height:22px;margin-right:.4%;border-radius:3px;background:${i < n ? "#1a73e8" : "#34a853"}"></i>`).join("");
  };

  /* ---------------- Mock exam ---------------- */
  let EX = null; // running exam state
  function viewMock() {
    if (EX && !EX.finished) return drawExam();
    const hist = P.mocks.slice(-5).reverse();
    $view.innerHTML = `<h1>🎯 Mock Exam</h1>
      <div class="card">
        <p>A full practice exam, like the real one: <b>50 scenario questions</b>, <b>2-hour timer</b>, and <b>no feedback until you submit</b>.
        You can flag questions and come back to them. A ${PASS}%+ score is a good sign. Aim for 85%+ before you book the real exam.</p>
        <p class="muted small">The questions come from a pool of ${bank().length}, split by section using the published weights (about 20/30/30/20%). Questions you have seen least come first, so later attempts will repeat some.</p>
        <button class="btn primary" id="startExam">Start the mock exam (2:00:00)</button>
      </div>
      ${hist.length ? `<div class="card mt"><h3>Previous attempts</h3><table class="cs-table"><tr><th>Date</th><th>Score</th><th>Result</th></tr>
        ${hist.map((h) => `<tr><td>${new Date(h.date).toLocaleString()}</td><td>${h.pct}%</td><td>${h.pct >= PASS ? '<span class="pill green">Pass</span>' : '<span class="pill red">Keep practicing</span>'}</td></tr>`).join("")}</table></div>` : ""}`;
    document.getElementById("startExam").onclick = startExam;
  }
  function startExam() {
    const pool = pick(1, 10).concat(pick(2, 15), pick(3, 15), pick(4, 10));
    pool.forEach((q) => (P.seen[q.q] = (P.seen[q.q] || 0) + 1)); save();
    EX = { qs: shuffle(pool).map(prep), ans: {}, flags: {}, cur: 0, end: Date.now() + 120 * 60 * 1000, finished: false };
    drawExam();
  }
  let tick = null;
  function drawExam() {
    const q = EX.qs[EX.cur];
    const picked = EX.ans[EX.cur] || [];
    const answered = Object.keys(EX.ans).filter((k) => EX.ans[k].length).length;
    $view.innerHTML = `
      <div class="exam-bar"><span class="timer" id="timer"></span><span class="muted">${answered}/${EX.qs.length} answered</span><div class="spacer"></div>
        <button class="btn" id="flag">${EX.flags[EX.cur] ? "🚩 Unflag" : "🏳 Flag for review"}</button>
        <button class="btn primary" id="submit">Submit exam</button></div>
      <div class="grid" style="grid-template-columns: 1fr 300px; align-items:start">
        <div class="card q-card">
          <div class="q-meta"><span>Question ${EX.cur + 1} of ${EX.qs.length}</span><span>Section ${q.d}: ${DOMAINS[q.d].name}</span></div>
          <div class="q-text">${q.q}${q.multi ? ` <span class="pill amber">Choose ${q.ans.length}</span>` : ""}</div>
          <div>${optsHtml(q, picked, false)}</div>
          <div class="row mt"><button class="btn" id="prev" ${EX.cur === 0 ? "disabled" : ""}>← Previous</button><div class="spacer"></div>
          <button class="btn primary" id="next" ${EX.cur === EX.qs.length - 1 ? "disabled" : ""}>Next →</button></div>
        </div>
        <div class="card"><b class="small">Question map</b><div class="qnav mt" style="grid-template-columns:repeat(5,1fr)">
          ${EX.qs.map((_, i) => `<button data-i="${i}" class="${(EX.ans[i] || []).length ? "ans" : ""} ${EX.flags[i] ? "flag" : ""} ${i === EX.cur ? "cur" : ""}">${i + 1}</button>`).join("")}
        </div><p class="muted small mt">Blue = answered · orange underline = flagged</p></div>
      </div>`;
    $view.querySelectorAll(".opt").forEach((o) => (o.onclick = () => {
      const k = +o.dataset.i;
      let p = EX.ans[EX.cur] || [];
      p = q.multi ? (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]) : [k];
      EX.ans[EX.cur] = p; drawExam();
    }));
    $view.querySelectorAll(".qnav button").forEach((b) => (b.onclick = () => { EX.cur = +b.dataset.i; drawExam(); }));
    document.getElementById("prev").onclick = () => { EX.cur--; drawExam(); };
    document.getElementById("next").onclick = () => { EX.cur++; drawExam(); };
    document.getElementById("flag").onclick = () => { EX.flags[EX.cur] = !EX.flags[EX.cur]; drawExam(); };
    document.getElementById("submit").onclick = () => {
      const left = EX.qs.length - answered;
      if (confirm(left ? `You still have ${left} unanswered question(s). Submit anyway?` : "Submit your exam?")) finishExam();
    };
    clearInterval(tick);
    const upd = () => {
      const t = document.getElementById("timer");
      if (!t) return clearInterval(tick);
      const ms = EX.end - Date.now();
      if (ms <= 0) { clearInterval(tick); alert("Time is up! Your exam will be submitted."); return finishExam(); }
      const h = Math.floor(ms / 3600000), mi = Math.floor((ms % 3600000) / 60000), se = Math.floor((ms % 60000) / 1000);
      t.textContent = `⏱ ${h}:${String(mi).padStart(2, "0")}:${String(se).padStart(2, "0")}`;
      t.classList.toggle("low", ms < 10 * 60000);
    };
    upd(); tick = setInterval(upd, 1000);
  }
  function finishExam() {
    clearInterval(tick);
    EX.finished = true;
    const by = { 1: [0, 0], 2: [0, 0], 3: [0, 0], 4: [0, 0] };
    let correct = 0;
    EX.qs.forEach((q, i) => { const ok = sameSet(EX.ans[i] || [], q.ans); by[q.d][1]++; if (ok) { by[q.d][0]++; correct++; } q._ok = ok; mark(q, ok); });
    const pct = Math.round((correct / EX.qs.length) * 100);
    P.mocks.push({ date: Date.now(), pct }); save();
    let filter = "all";
    const draw = () => {
      $view.innerHTML = `<h1>🎯 Mock exam results</h1>
        <div class="grid grid-2">
          <div class="card" style="text-align:center"><div class="score-big" style="color:${pct >= PASS ? "var(--green)" : "var(--red)"}">${pct}%</div>
            <p>${correct} of ${EX.qs.length} correct · ${pct >= 85 ? "Excellent. You look ready to book the exam! 🚀" : pct >= PASS ? "Good. Strengthen your weak sections, then aim for 85%+." : "Keep going. Review the weak sections below and try again."}</p>
            <button class="btn primary" id="again">Take another mock exam</button></div>
          <div class="card"><h3>Score by section</h3>
            ${[1, 2, 3, 4].map((d) => { const [c, t] = by[d]; const p = t ? Math.round((c / t) * 100) : 0; return `<div class="domain-row"><span class="name">${d}. ${DOMAINS[d].name}</span><span class="pct">${c}/${t}</span><div class="bar"><i style="width:${p}%;${p < PASS ? "background:var(--red)" : ""}"></i></div></div>`; }).join("")}
          </div>
        </div>
        <div class="row mt-lg"><h2 style="margin:0">Review answers</h2><div class="spacer"></div>
          <button class="btn ${filter === "all" ? "primary" : ""}" data-f="all">All</button>
          <button class="btn ${filter === "wrong" ? "primary" : ""}" data-f="wrong">Only wrong</button></div>
        ${EX.qs.map((q, i) => (filter === "wrong" && q._ok ? "" : `<div class="card q-card mt">
          <div class="q-meta"><span>Q${i + 1} · Section ${q.d}</span><span>${q._ok ? '<span class="pill green">Correct</span>' : '<span class="pill red">Wrong</span>'}</span></div>
          <div class="q-text">${q.q}</div>${optsHtml(q, EX.ans[i] || [], true)}<div class="explain">${q.e}</div></div>`)).join("")}`;
      document.getElementById("again").onclick = () => { EX = null; startExam(); };
      $view.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => { filter = b.dataset.f; draw(); }));
    };
    draw();
  }

  /* ---------------- Cheat sheet ---------------- */
  function viewCheatsheet() {
    $view.innerHTML = `<h1>📋 Cheat Sheet</h1><p class="muted">The "which service should I use?" decisions the exam tests again and again. Search it, or print it (Cmd/Ctrl+P).</p>
      <input class="search" id="q" placeholder="Search… e.g. 'global', 'SQL', 'serverless', 'cheapest'"/>
      <div id="cs"></div>`;
    const draw = (f) => {
      f = (f || "").toLowerCase();
      document.getElementById("cs").innerHTML = ACE.cheatsheet.map((sec) => {
        const rows = sec.rows.filter((r) => !f || r.join(" ").toLowerCase().includes(f));
        if (!rows.length) return "";
        return `<div class="card mt"><h3>${sec.title}</h3><table class="cs-table"><tr>${sec.head.map((h) => `<th>${h}</th>`).join("")}</tr>
          ${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
      }).join("") || `<p class="muted">Nothing matches.</p>`;
    };
    draw();
    document.getElementById("q").oninput = (e) => draw(e.target.value);
  }

  /* ---------------- Flashcards ---------------- */
  function viewFlash() {
    let deck = shuffle(ACE.flashcards), i = 0, known = 0;
    const draw = () => {
      if (i >= deck.length) {
        P.review = true; save();
        $view.innerHTML = `<h1>🃏 Flashcards</h1><div class="card" style="text-align:center"><div style="font-size:3rem">🏁</div>
          <h2>Deck complete!</h2><p>You knew <b>${known}</b> of ${deck.length}. Your revision day is marked as done.</p>
          <button class="btn primary" id="again">Go through it again</button> <a class="btn" href="#/cheatsheet">Open the cheat sheet</a></div>`;
        document.getElementById("again").onclick = () => { deck = shuffle(ACE.flashcards); i = 0; known = 0; draw(); };
        return;
      }
      const c = deck[i];
      $view.innerHTML = `<h1>🃏 Flashcards</h1><p class="muted">Click the card to flip it. Be honest: mark "Still learning" if you hesitated.</p>
        <div class="q-meta" style="max-width:620px;margin:0 auto 10px"><span>Card ${i + 1} of ${deck.length}</span><span>${known} known</span></div>
        <div class="flash" id="fc"><div class="flash-inner">
          <div class="flash-face flash-front">${c[0]}</div>
          <div class="flash-face flash-back">${c[1]}</div></div></div>
        <div class="row mt" style="justify-content:center">
          <button class="btn" id="no">🔁 Still learning</button><button class="btn success" id="yes">✓ I knew it</button></div>`;
      document.getElementById("fc").onclick = (e) => e.currentTarget.classList.toggle("flip");
      document.getElementById("yes").onclick = () => { known++; i++; draw(); };
      document.getElementById("no").onclick = () => { deck.push(c); i++; draw(); };
    };
    draw();
  }

  /* ---------------- Router ---------------- */
  function route() {
    clearInterval(tick);
    const parts = (location.hash || "#/").slice(2).split("/");
    document.getElementById("sidebar").classList.remove("open");
    renderNav();
    switch (parts[0]) {
      case "roadmap": viewRoadmap(); break;
      case "module": viewModule(parts[1], parts[2] || "learn"); break;
      case "mock": viewMock(); break;
      case "guide": viewGuide(); break;
      case "glossary": viewGlossary(); break;
      case "practice": viewPractice(); break;
      case "cheatsheet": viewCheatsheet(); break;
      case "flashcards": viewFlash(); break;
      default: viewDashboard();
    }
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  window.addEventListener("beforeunload", (e) => { if (EX && !EX.finished) { e.preventDefault(); e.returnValue = ""; } });
  route();
})();
