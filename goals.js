// Goals (today's top 3, week, month), weekly review and the vision board.
(function () {
"use strict";
const make = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const button = (text, onclick, cls) => make("button", { type: "button", textContent: text, onclick, className: cls || "", disabled: !ready });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const today = () => iso(new Date());
let period = "month";

/* ---------- periods and progress ---------- */
const monday = id => shift(id, -((at(id).getDay() + 6) % 7));
const keyFor = (p, id = today()) => (p === "day" ? id : p === "week" ? monday(id) : id.slice(0, 7));
const inPeriod = (p, key, id) => !!id && keyFor(p, id) === key;
const AUTO = {
  problems: (p, k) => Object.values(data.probs).filter(v => inPeriod(p, k, v.solvedOn)).length,
  hours: (p, k) => Object.entries(data.days).filter(([id]) => inPeriod(p, k, id)).reduce((n, [, d]) => n + (d.hours || 0) + (d.mins || 0) / 60, 0),
  workouts: (p, k) => Object.entries(data.days).filter(([id, d]) => inPeriod(p, k, id) && d.done.gym).length,
  apps: (p, k) => Object.values(data.apps).filter(a => inPeriod(p, k, a.on)).length
};
const LABEL = { problems: "DSA problems solved", hours: "Study hours", workouts: "Workouts", apps: "Internship applications" };
const goals = (p, key) => Object.entries(data.goals).filter(([, g]) => g.period === p && g.key === key).sort((a, b) => a[0].localeCompare(b[0]));
const addGoal = g => { const id = uid(); data.goals[id] = g; save("goals", id); };
const removeButton = id => { const b = button("×", () => { delete data.goals[id]; save("goals", id); }, "x"); b.setAttribute("aria-label", "Remove goal"); return b; };

function row([id, g]) {
  if (g.type === "tick") {
    const tick = button((g.done ? "● " : "○ ") + g.title, () => { data.goals[id] = { ...g, done: !g.done }; save("goals", id); }, "tick" + (g.done ? " done" : ""));
    tick.setAttribute("aria-pressed", !!g.done);
    return make("div", { className: "goal" }, make("div", { className: "between" }, tick, removeButton(id)));
  }
  const have = Math.round(AUTO[g.type](g.period, g.key) * 10) / 10;
  const bar = make("i", {});
  bar.style.width = Math.min(100, (have / g.target) * 100) + "%";
  return make("div", { className: "goal" },
    make("div", { className: "between" }, make("span", { textContent: g.title || LABEL[g.type] }),
      make("span", {}, make("b", { textContent: have + " / " + g.target + (have >= g.target ? " 🎉" : "") }), removeButton(id))),
    make("div", { className: "track" }, bar));
}

function renderGoals() {
  const day = goals("day", today());
  $("top3").replaceChildren(...day.map(row));
  $("topForm").hidden = day.length >= 3;

  const key = keyFor(period), list = goals(period, key);
  document.querySelectorAll("#periods button").forEach(b => b.setAttribute("aria-pressed", b.dataset.p === period));
  $("periodLabel").textContent = period === "week"
    ? nice(key) + " to " + nice(shift(key, 6))
    : at(key + "-01").toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  $("goalList").replaceChildren(...list.map(row));
  if (!list.length) {
    const before = keyFor(period, period === "week" ? shift(key, -7) : shift(key + "-01", -1));
    const old = goals(period, before);
    $("goalList").append(make("p", { className: "mute", textContent: "No goals yet for this " + period + "." }));
    if (old.length) $("goalList").append(button("Reuse last " + period + "'s goals", () => old.forEach(([, g]) => addGoal({ ...g, key, done: false }))));
  }

  const rid = "review-" + monday(today());
  if (document.activeElement !== $("review")) $("review").value = data.goals[rid]?.text || "";
  $("review").disabled = !ready;
  const past = Object.entries(data.goals).filter(([id, g]) => g.type === "review" && id !== rid && g.text).sort().reverse().slice(0, 6);
  $("pastReviews").replaceChildren(...past.map(([, g]) => make("p", { className: "mute", textContent: "Week of " + nice(g.key) + ": " + g.text })));
}

document.querySelectorAll("#periods button").forEach(b => (b.onclick = () => { period = b.dataset.p; render(); }));
$("topForm").onsubmit = e => {
  e.preventDefault();
  const title = $("topName").value.trim();
  if (!ready || !title || goals("day", today()).length >= 3) return;
  e.target.reset();
  addGoal({ period: "day", key: today(), type: "tick", title, done: false });
};
$("goalType").onchange = () => {
  const tick = $("goalType").value === "tick";
  $("goalTarget").hidden = tick;
  $("goalName").placeholder = tick ? "e.g. Finish resume" : "Name (optional)";
};
$("goalForm").onsubmit = e => {
  e.preventDefault();
  const type = $("goalType").value, title = $("goalName").value.trim(), target = +$("goalTarget").value;
  if (!ready) return;
  if (type === "tick" && !title) return say("Give the goal a name.");
  if (type !== "tick" && !(target > 0)) return say("Set a target number.");
  e.target.reset(); $("goalType").onchange();
  addGoal({ period, key: keyFor(period), type, title, ...(type === "tick" ? { done: false } : { target }) });
};
$("review").onchange = e => {
  const key = monday(today()), id = "review-" + key;
  data.goals[id] = { type: "review", key, text: e.target.value.trim() };
  save("goals", id);
};
$("toApps").onclick = () => show("intern");

/* ---------- January goals, from the monthly plan ---------- */
const slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
const QUESTIONS = Object.values(JANUARY).flatMap(v => v.dsa.split(";").map(q => q.match(/^\s*Q(\d+) (.+)$/)).filter(Boolean).map(m => ({ n: +m[1], name: m[2].trim() })));
function renderJanuary() {
  const showIt = period === "month" && keyFor("month") === "2027-01";
  $("janPlan").hidden = !showIt;
  if (!showIt) return;
  const solved = q => !!data.probs[slug(q.name)]?.solvedOn;
  const ticked = key => Object.keys(JANUARY).filter(id => data.days[id]?.done?.[key]).length;
  $("tracks").replaceChildren(...[
    ["🤖 AI / ML", "Build foundations, then complete and document one small end-to-end ML project.", ticked("jan-ai"), 31, "days"],
    ["💻 DSA", "Complete 40 named problems in C++, then use review days to strengthen patterns.", QUESTIONS.filter(solved).length, 40, "problems"],
    ["🚀 DevOps", "Explore Linux, Git, Docker, CI/CD, deployment, monitoring and basic security.", ticked("jan-ops"), 31, "days"]
  ].map(([title, goal, have, need, unit]) => {
    const bar = make("i", {});
    bar.style.width = (have / need) * 100 + "%";
    return make("div", { className: "track-goal" },
      make("div", { className: "between" }, make("strong", { textContent: title }), make("b", { textContent: have + " / " + need + " " + unit })),
      make("p", { className: "mute", textContent: goal }), make("div", { className: "track" }, bar));
  }));
  $("janQs").replaceChildren(make("div", { className: "qs" }, ...QUESTIONS.slice().sort((a, b) => a.n - b.n).map(q =>
    make("span", { textContent: (solved(q) ? "✓ " : "○ ") + q.n + ". " + q.name, className: solved(q) ? "got" : "" }))));
  document.querySelectorAll("#reflect input").forEach(i => {
    if (document.activeElement !== i) i.value = data.goals["reflect-2027-01-" + i.dataset.r]?.text || "";
    i.disabled = !ready;
  });
}
document.querySelectorAll("#reflect input").forEach(i => (i.onchange = () => {
  const id = "reflect-2027-01-" + i.dataset.r;
  data.goals[id] = { type: "reflect", text: i.value.trim() };
  save("goals", id);
}));

/* ---------- vision board ---------- */
// Images are stored one per row and downloaded once, not on every sync.
const MAX = 6, loading = new Set();
const cache = read("planner-vision", {});
const ids = () => data.prefs.vision?.ids || [];
let shown = "";
async function fetchImage(id) {
  if (cache[id] || loading.has(id) || !window.sbc || !window.me) return;
  loading.add(id);
  const { data: rows } = await window.sbc.from("items").select("value").eq("kind", "vision").eq("id", id);
  if (rows && rows[0]) { cache[id] = rows[0].value.src; write("planner-vision", cache); renderVision(); }
  setTimeout(() => loading.delete(id), 30000);
}
function renderVision() {
  const list = ids();
  list.forEach(fetchImage);
  $("addVision").disabled = !ready || list.length >= MAX;
  $("addVision").textContent = list.length ? "+ Add image" : "✨ Add your vision board image";
  $("vision").classList.toggle("empty", !list.length);
  const state = list.map(id => id + (cache[id] ? 1 : 0)).join();
  if (state === shown) return;
  shown = state;
  $("slides").replaceChildren(...list.filter(id => cache[id]).map(id => {
    const remove = button("Remove", async () => {
      if (remove.textContent === "Remove") { remove.textContent = "Tap again to remove"; return; }
      data.prefs.vision = { ids: ids().filter(x => x !== id) };
      delete cache[id]; write("planner-vision", cache);
      save("prefs", "vision");
      if (window.sbc) await window.sbc.from("items").delete().match({ user_id: window.me, kind: "vision", id });
    });
    return make("figure", {}, make("img", { src: cache[id], alt: "Vision board image" }), remove);
  }));
}
async function shrink(file) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  await img.decode();
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  const canvas = make("canvas", { width: Math.round(img.width * scale), height: Math.round(img.height * scale) });
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(url);
  return canvas.toDataURL("image/jpeg", 0.82);
}
$("addVision").onclick = () => $("visionFile").click();
$("visionFile").onchange = async e => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file || !ready || ids().length >= MAX) return;
  try {
    say("Adding your image…");
    const id = uid(), src = await shrink(file);
    if (window.sbc) {
      const { error } = await window.sbc.from("items").upsert({ user_id: window.me, kind: "vision", id, value: { src }, updated_at: new Date().toISOString() });
      if (error) throw error;
    }
    cache[id] = src; write("planner-vision", cache);
    data.prefs.vision = { ids: [...ids(), id] };
    save("prefs", "vision");
    say("Image added.");
  } catch (err) { say("Couldn't add that image. Check your internet or try a JPG or PNG."); }
};

const previous = render;
render = function () { previous(); renderGoals(); renderJanuary(); renderVision(); document.querySelectorAll("#goalsTab form button").forEach(b => (b.disabled = !ready)); };
render();
})();
