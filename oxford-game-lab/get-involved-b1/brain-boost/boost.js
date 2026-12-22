const $ = (s) => document.querySelector(s);
const app = $("#app");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const norm = (s) =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .trim()
    .replace(/[.!?]+$/, "")
    .trim()
    .replace(/\s+/g, " ");
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const modes = ["Recall", "Matching", "Multiple choice", "Gap filling"];
const kinds = ["Vocabulary", "Grammar"];
let bank, items, mode, block, title, queue, log, streak, best, retry;
const pool = (kind) => items.filter((q) => q.kind === kind);
function link(hash = "") {
  history.replaceState(null, "", location.pathname + hash);
  $(".share-details input").value = location.href;
  $(".share-details").hidden = true;
  $(".share-links small").textContent = "";
}
function home() {
  link();
  app.innerHTML = `<header class="hero"><p>OXFORD</p><h1>BRAIN BOOST</h1><p>B1 MID-YEAR REVISION</p></header>
 ${bank.pilot ? '<p lang="ru">Демо · Пробные задания без привязки к презентациям</p>' : ""}
 ${kinds
   .map(
     (
       kind,
       i,
     ) => `<section class="panel stack"><div class="row"><h2>${kind} Boost</h2>
 ${i ? "" : `<select aria-label="Vocabulary mode">${modes.map((m) => `<option>${m}</option>`).join("")}</select>`}</div>
 <div class="row">${[...new Set(pool(kind).map((q) => q.block))].map((b) => `<button class="${i ? "mint" : "primary"}" data-key="${i}-${b}">Block ${b} · ${pool(kind).filter((q) => q.block === b).length}</button>`).join("")}</div></section>`,
   )
   .join("")}
 <div class="panel stack"><button class="primary" data-key="mixed">⚡ Final Mixed Challenge</button></div>`;
  app
    .querySelectorAll("[data-key]")
    .forEach(
      (btn) =>
        (btn.onclick = () =>
          openBlock(btn.dataset.key + "-" + $("select").selectedIndex)),
    );
}
function openBlock(key) {
  const mixed = key.startsWith("mixed-");
  const [k, b, m] = key.split("-").map(Number);
  if (!/^(mixed-[0-3]|[01]-\d+-[0-3])$/.test(key)) return home();
  mode = mixed || k ? "Recall" : modes[m];
  block = mixed
    ? kinds.flatMap((kind) => shuffle(pool(kind)).slice(0, 5))
    : pool(kinds[k]).filter((q) => q.block === b);
  if (!block.length) return home();
  title = mixed
    ? "Final Mixed Challenge"
    : kinds[k] + " Boost · Block " + b + (k ? "" : " · " + mode);
  link("#" + key);
  start(block);
}
function start(list) {
  retry = list !== block;
  queue = shuffle(list);
  log = [];
  streak = best = 0;
  render();
}
function header() {
  app.innerHTML = `<div class="bar"><button id="home">← Blocks</button><span>★ ${log.filter((x) => x.ok).length * 10} pts</span><span>🔥 ${streak}</span></div>
 <strong>${title}${retry ? " · Review" : ""}</strong>
 <progress aria-label="Completed" value="${log.length}" max="${queue.length}"></progress>
 <section class="panel stack" id="task"></section>`;
  $("#home").onclick = home;
  return $("#task");
}
function record(q, value, hint) {
  const ok = q.answers.some((a) => norm(a) === norm(value));
  log.push({ q, value, hint, ok });
  streak = ok ? streak + 1 : 0;
  best = Math.max(best, streak);
  return ok;
}
function render() {
  if (log.length === queue.length) return finish();
  if (mode === "Matching") return match();
  const q = queue[log.length],
    task = header();
  const gap = mode === "Gap filling";
  const choices =
    mode === "Multiple choice"
      ? [
          q,
          ...shuffle(pool("Vocabulary").filter((x) => x.id !== q.id)).slice(
            0,
            3,
          ),
        ].map((x) => x.answers[0])
      : q.options;
  task.innerHTML = `<small>${log.length + 1} / ${queue.length}　·　${esc(q.format || mode)}</small>
 <h2>${esc(gap ? q.context : q.prompt)}</h2>
 ${q.hint && !choices ? '<button id="hint">Show a Hint</button>' : ""}
 <form>${
   choices
     ? shuffle(choices)
         .map((a) => `<button type="button">${esc(a)}</button>`)
         .join("")
     : '<input aria-label="Your answer" placeholder="Your answer" required autocomplete="off" autocapitalize="off" spellcheck="false"><button class="primary">Check answer</button>'
 }</form>`;
  let hinted = false;
  if ($("#hint"))
    $("#hint").onclick = () => {
      hinted = true;
      const p = document.createElement("p");
      p.textContent = gap ? q.prompt : q.hint;
      $("#hint").replaceWith(p);
    };
  const form = $("form");
  function check(value) {
    if (!value.trim() || !form.isConnected) return;
    const ok = record(q, value, hinted);
    $("#hint")?.remove();
    form.remove();
    feedback([{ q, value, ok }]);
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    check(form.querySelector("input").value);
  };
  if (choices)
    form
      .querySelectorAll("button")
      .forEach((btn) => (btn.onclick = () => check(btn.textContent)));
}
function feedback(rows) {
  const task = $("#task");
  task.insertAdjacentHTML(
    "beforeend",
    rows
      .map(
        ({ q, value, ok }) => `
 <div class="${ok ? "good" : "bad"}">${ok ? "✓ Correct · +10" : "Your answer · " + esc(value)}<h3>${esc(q.answers[0])}</h3>
 ${esc(q.rule || q.hint.replace(/_+/, q.answers[0]))}
 ${q.translation ? `<details lang="ru"><summary>Перевод</summary>${esc(q.translation)} · ${esc(q.sentenceRu)}</details>` : ""}</div>`,
      )
      .join("") +
      `<button id="next" class="primary">${queue.length === log.length ? "Results" : "Next →"}</button>`,
  );
  $(".bar span").textContent =
    "★ " + log.filter((x) => x.ok).length * 10 + " pts";
  $(".bar span:last-child").textContent = "🔥 " + streak;
  $("progress").value = log.length;
  $("#next").onclick = render;
}
function match() {
  const task = header(),
    left = queue.length - log.length;
  if (left === 1) {
    mode = "Recall";
    render();
    mode = "Matching";
    return;
  }
  const batch = queue.slice(log.length, log.length + (left === 5 ? 3 : 4)),
    defs = shuffle(batch);
  task.innerHTML = `<small>${log.length} / ${queue.length} · Choose a word, then its definition</small>
 <div class="pairs">${batch.map((q, i) => `<button>${esc(q.answers[0])}</button><button disabled>${esc(defs[i].prompt)}</button>`).join("")}</div>`;
  const words = [...task.querySelectorAll("button:nth-child(odd)")];
  const meanings = [...task.querySelectorAll("button:nth-child(even)")];
  let selected;
  words.forEach(
    (btn) =>
      (btn.onclick = () => {
        selected = btn;
        words.forEach((w) => w.setAttribute("aria-pressed", w === btn));
        meanings.forEach((d) => (d.disabled = d.dataset.used === "yes"));
      }),
  );
  meanings.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        record(defs[i], selected.textContent, false);
        selected.disabled = true;
        selected.setAttribute("aria-pressed", false);
        btn.dataset.used = "yes";
        meanings.forEach((d) => (d.disabled = true));
        if (words.every((w) => w.disabled)) {
          $(".pairs").remove();
          feedback(log.slice(-batch.length));
        }
      }),
  );
}
function finish() {
  const task = header(),
    errors = log.filter((x) => !x.ok),
    total = log.length,
    correct = total - errors.length;
  const accuracy = Math.round((100 * correct) / total);
  const counts = (flag) => {
    const rows = log.filter((x) => x.hint === flag);
    return rows.filter((x) => x.ok).length + "/" + rows.length;
  };
  const date = new Date().toISOString();
  task.innerHTML = `<h2>${accuracy}% accuracy · ${correct}/${total}</h2>
 <strong>Best streak · ${best}</strong>
 <div>Without a hint · ${counts(false)}<br>With a hint · ${counts(true)}</div>
 ${errors.length ? `<details><summary>Review mistakes (${errors.length})</summary>${errors.map((x) => `<p>${esc(x.q.prompt)}<br>${esc(x.value)} → <b>${esc(x.q.answers[0])}</b></p>`).join("")}</details><button id="retry">Retry mistakes</button>` : ""}
 <button id="again">Repeat block</button>
 <form><input name="student" required maxlength="55" placeholder="Name or student ID" aria-label="Name or student ID"><input required name="group" maxlength="32" placeholder="Group" aria-label="Group"><button class="primary">Submit Results</button><small role="status"></small></form>`;
  if (errors.length) $("#retry").onclick = () => start(errors.map((x) => x.q));
  $("#again").onclick = () => openBlock(location.hash.slice(1));
  $("form").onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target,
      status = form.querySelector("small");
    const n = form.student.value.trim(),
      group = form.group.value.trim();
    if (!n || !group || form.student.disabled) return;
    const report = {
      course: "Get Involved B1",
      module: "Brain Boost",
      pilot: bank.pilot,
      group,
      block: title,
      retry,
      date,
      correct,
      total,
      accuracy,
      completion: 100,
      noHint: counts(false),
      hint: counts(true),
      ids: log.map((x) => x.q.id),
      errors: errors.map((x) => x.q.id),
    };
    const url = new URL(
      "https://functions.yandexcloud.net/d4e6a8hb8dpme19oj6i2",
    );
    url.search = new URLSearchParams({
      a: "home-done",
      n,
      l: JSON.stringify(report),
    });
    app.querySelectorAll("input,button").forEach((b) => (b.disabled = true));
    status.textContent = "Sending…";
    try {
      const res = await fetch(url, {
        cache: "no-store",
        referrerPolicy: "no-referrer",
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok || !(await res.json()).ok) throw Error();
      status.textContent = "Results received!";
    } catch {
      status.textContent =
        "Delivery unconfirmed. Please check with your teacher.";
    }
    app
      .querySelectorAll("button:not(form button)")
      .forEach((b) => (b.disabled = false));
  };
}
try {
  bank = await (await fetch("bank.json")).json();
  items = bank.items;
  openBlock(location.hash.slice(1));
} catch {
  app.textContent = "Unable to load Brain Boost. Please refresh the page.";
}
