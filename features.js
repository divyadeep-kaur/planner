// Routine editor, carry-over, DSA tracker, focus timer, weekly report, badges, themes and reminders.
(function () {
"use strict";
const html = (tag, attrs, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) k in e ? (e[k] = v) : e.setAttribute(k, v);
  e.append(...kids.filter(k => k != null));
  return e;
};
const btn = (text, onclick, cls) => html("button", { type: "button", textContent: text, onclick, className: cls || "", disabled: !ready });
const busy = box => box.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
const newId = () => Date.now().toString(36);
const today = () => iso(new Date());

/* ---------- January plan ---------- */
const JAN = [["ai", "AI / ML 🤖"], ["dsa", "DSA 💻"], ["ops", "DevOps / Career 🚀"]];
const SAMPLE = ["dsa", "py", "car"];
const questions = text => text.split(";").map(q => q.match(/^\s*Q(\d+) (.+)$/)).filter(Boolean).map(m => ({ n: +m[1], name: m[2].trim() }));
const janTasks = id => (JANUARY[id] ? JAN.map(([k, name]) => ({ key: "jan-" + k, name, note: JANUARY[id][k] })) : []);
// Ticking a day's DSA task also marks its numbered questions as solved; unticking undoes only that.
function finishJan(id, key, value) {
  day(id).done[key] = value;
  save("days", id);
  if (key !== "jan-dsa") return;
  for (const q of questions(JANUARY[id].dsa)) {
    const pid = slug(q.name), p = data.probs[pid] || { name: q.name };
    if (value && !p.solvedOn) data.probs[pid] = { ...p, status: "solved", gap: 7, next: shift(today(), 7), solvedOn: today(), auto: id };
    else if (!value && p.auto === id) data.probs[pid] = { name: p.name, link: p.link || "", note: p.note || "" };
    else continue;
    save("probs", pid);
  }
}

/* ---------- routine ---------- */
const DEFAULTS = {
  dsa:   { name: "DSA in C++ 💻", from: "09:00", to: "11:00", type: "task" },
  py:    { name: "Build 🛠️", from: "11:30", to: "13:00", type: "task" },
  car:   { name: "Internship prep 💼", from: "17:00", to: "17:30", type: "task" },
  gym:   { name: "Gym or movement 🏃", from: "18:00", to: "", type: "habit" },
  phone: { name: "No scrolling while studying 📵", from: "", to: "", type: "habit" },
  bed:   { name: "In bed by midnight 🌙", from: "23:30", to: "", type: "habit" }
};
const PLAN_FIELD = { dsa: "dsa", py: "py", car: "car" };
const routine = () => Object.entries(data.routine)
  .map(([key, v]) => ({ key, ...DEFAULTS[key], ...v })).filter(r => !r.off);
const onDay = (r, id) => !r.days || r.days.includes(at(id).getDay());
const noteFor = (r, id) => {
  const plan = DAYS.find(d => d.id === id);
  return r.note || (plan && PLAN_FIELD[r.key] ? plan[PLAN_FIELD[r.key]] : "");
};
const toggle = (id, key) => () => { day(id).done[key] = !day(id).done[key]; save("days", id); };

tasksFor = function (id) {
  const s = data.days[id] || { done: {}, extra: [] };
  const list = routine().filter(r => r.type !== "habit" && onDay(r, id) && !(JANUARY[id] && SAMPLE.includes(r.key))).map(r => ({
    key: r.key, from: r.from, to: r.to, name: r.name, note: noteFor(r, id), done: !!s.done[r.key], flip: toggle(id, r.key)
  }));
  for (const t of janTasks(id)) list.push({ ...t, from: "", done: !!s.done[t.key], flip: () => finishJan(id, t.key, !s.done[t.key]) });
  (s.extra || []).forEach((t, i) => list.push({ key: "x" + i, from: t.at || "", name: t.t, note: "Your task", done: !!t.d,
    flip: () => { day(id).extra[i].d = !t.d; } }));
  return list.sort((a, b) => (a.from || "99").localeCompare(b.from || "99"));
};

function renderHabits() {
  const s = data.days[sel] || { done: {} };
  $("habits").replaceChildren(...routine().filter(r => r.type === "habit" && onDay(r, sel)).map(r => {
    const b = btn((s.done[r.key] ? "✓ " : "") + r.name, toggle(sel, r.key));
    b.setAttribute("aria-pressed", !!s.done[r.key]);
    return b;
  }));
}

function carried() {
  const used = Object.keys(data.days).sort()[0];
  if (!used || sel !== today()) return [];
  const out = [];
  for (let n = 7; n >= 1; n--) {
    const id = shift(today(), -n);
    if (id < used) continue;
    const s = data.days[id] || { done: {}, extra: [] };
    const skip = s.skip || {};
    const plan = DAYS.find(d => d.id === id);
    if (plan) for (const r of routine()) {
      if (!JANUARY[id] && PLAN_FIELD[r.key] && onDay(r, id) && !s.done[r.key] && !skip[r.key])
        out.push({ id, key: r.key, label: r.name + ": " + noteFor(r, id), done: () => { day(id).done[r.key] = true; } });
    }
    for (const t of janTasks(id)) {
      if (!s.done[t.key] && !skip[t.key]) out.push({ id, key: t.key, label: t.name + ": " + t.note, done: () => finishJan(id, t.key, true) });
    }
    (s.extra || []).forEach((t, i) => {
      if (!t.d && !skip["x" + i]) out.push({ id, key: "x" + i, label: t.t, done: () => { day(id).extra[i].d = true; } });
    });
  }
  return out;
}
function renderCarry() {
  const list = carried();
  $("carry").hidden = !list.length;
  $("carryList").replaceChildren(...list.map(c => html("div", { className: "line" },
    html("span", {}, c.label, html("p", { className: "mute", textContent: "From " + nice(c.id) })),
    btn("Done", () => { c.done(); save("days", c.id); }),
    btn("Dismiss", () => { const d = day(c.id); (d.skip = d.skip || {})[c.key] = true; save("days", c.id); }))));
}

const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
let editing = null;
function renderRoutine() {
  $("routineList").replaceChildren(...routine().sort((a, b) => (a.from || "99").localeCompare(b.from || "99")).map(r =>
    html("div", { className: "line" },
      html("span", {}, r.name, html("p", { className: "mute", textContent:
        [r.type === "habit" ? "Habit" : "Task", r.from ? clock(r.from) : "", r.days ? r.days.map(d => WEEK[d]).join(" ") : "Every day"].filter(Boolean).join(" · ") })),
      btn("Edit", () => fillForm(r)),
      btn("Remove", () => { data.routine[r.key] = { off: true }; save("routine", r.key); }))));
  $("restore").hidden = Object.keys(DEFAULTS).every(k => data.routine[k] && !data.routine[k].off);
  if (!routine().length) $("routineList").replaceChildren(html("p", { className: "mute", textContent: "Nothing here yet. Add your first item below." }));
}
function fillForm(r) {
  editing = r ? r.key : null;
  $("rName").value = r?.name || ""; $("rNote").value = r?.note || "";
  $("rFrom").value = r?.from || ""; $("rTo").value = r?.to || ""; $("rType").value = r?.type || "task";
  document.querySelectorAll("#rDays input").forEach(c => (c.checked = !r?.days || r.days.includes(+c.value)));
  $("rSave").textContent = r ? "Save changes" : "Add to routine";
  if (r) $("rName").focus();
}
$("rDays").append(...[1, 2, 3, 4, 5, 6, 0].map(d => html("label", {}, html("input", { type: "checkbox", value: String(d), checked: true }), WEEK[d])));
$("rForm").onsubmit = e => {
  e.preventDefault();
  if (!ready) return;
  const days = [...document.querySelectorAll("#rDays input:checked")].map(c => +c.value);
  if (!days.length) { say("Pick at least one day."); return; }
  const key = editing || "r" + newId();
  data.routine[key] = { name: $("rName").value.trim(), note: $("rNote").value.trim(), from: $("rFrom").value, to: $("rTo").value, type: $("rType").value, days: days.length === 7 ? null : days };
  fillForm(null); save("routine", key);
};
$("restore").onclick = () => Object.keys(DEFAULTS).filter(k => !data.routine[k] || data.routine[k].off).forEach(k => { data.routine[k] = { ...DEFAULTS[k] }; save("routine", k); });
$("editRoutine").onclick = () => show("routine");

/* ---------- DSA tracker ---------- */
const slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
const planned = Object.entries(JANUARY).flatMap(([date, v]) => questions(v.dsa).map(q => ({ id: slug(q.name), name: q.name, n: q.n, date })));
const allProblems = () => {
  const m = new Map(planned.map(p => [p.id, { ...p }]));
  for (const [id, v] of Object.entries(data.probs)) m.set(id, { ...(m.get(id) || { id }), ...v });
  return [...m.values()];
};
function setProb(p, change) {
  data.probs[p.id] = { ...(data.probs[p.id] || { name: p.name }), ...change };
  save("probs", p.id);
}
function mark(p, status) {
  if (!status) return setProb(p, { status: "", next: "" });
  const gap = status === "solved" ? 7 : status === "stuck" ? 2 : 3;
  setProb(p, { status, gap, next: shift(today(), gap), solvedOn: status === "solved" ? p.solvedOn || today() : p.solvedOn || "" });
}
const revised = p => { const gap = Math.min((p.gap || 3) * 2, 60); setProb(p, { gap, next: shift(today(), gap), status: "solved", solvedOn: p.solvedOn || today() }); };
const due = () => allProblems().filter(p => p.next && p.next <= today());
const linkFor = p => /^https:\/\//.test(p.link || "") ? p.link : "https://leetcode.com/problemset/?search=" + encodeURIComponent(p.name);
const anchor = p => html("a", { href: linkFor(p), target: "_blank", rel: "noopener", textContent: (p.n ? "Q" + p.n + " " : "") + p.name });
let openProb = null;
function renderDsa() {
  const d = due();
  $("dueCard").hidden = !d.length;
  $("dueList").replaceChildren(...d.map(p => html("div", { className: "line" }, html("span", {}, anchor(p)), btn("Revised ✓", () => revised(p)), btn("Still stuck", () => mark(p, "stuck")))));
  $("dueHint").hidden = !d.length || sel !== today();
  $("dueHint").textContent = "🔁 " + d.length + " problem" + (d.length === 1 ? "" : "s") + " to revise";
  if (busy($("probs"))) return;
  const filter = $("pFilter").value;
  const list = allProblems().filter(p => filter === "all" || (filter === "todo" ? !p.status : p.status === filter));
  $("probs").replaceChildren(...list.map(p => {
    const status = html("select", { "aria-label": "Status of " + p.name, disabled: !ready },
      ...[["", "To do"], ["solved", "Solved"], ["stuck", "Stuck"], ["revise", "Revise"]].map(([v, t]) => new Option(t, v)));
    status.value = p.status || "";
    status.onchange = () => mark(p, status.value);
    const row = html("div", { className: "line" },
      html("span", {}, anchor(p), html("p", { className: "mute", textContent: p.next ? "Revise on " + nice(p.next) : p.date ? "Planned " + nice(p.date) : "Added by you" })),
      status, btn(p.note || p.link ? "📝 ✓" : "📝", () => { openProb = openProb === p.id ? null : p.id; renderDsa(); }));
    if (openProb === p.id) row.append(html("div", { className: "row full" },
      html("input", { value: p.link || "", placeholder: "Problem link (https://…)", "aria-label": "Link", onchange: e => setProb(p, { link: e.target.value.trim() }) }),
      html("input", { value: p.note || "", placeholder: "Approach or mistake to remember", "aria-label": "Note", onchange: e => setProb(p, { note: e.target.value }) })));
    return row;
  }));
}
$("pFilter").onchange = () => renderDsa();
$("addProb").onsubmit = e => {
  e.preventDefault();
  const name = $("pName").value.trim(), id = slug(name);
  if (!ready || !id) return;
  e.target.reset();
  setProb({ id, name }, { name });
};

/* ---------- focus timer ---------- */
const timer = () => read("planner-timer", null);
function tick() {
  const t = timer();
  const left = t ? Math.max(0, Math.round((t.end - Date.now()) / 1000)) : 0;
  $("clock").textContent = t ? String(Math.floor(left / 60)).padStart(2, "0") + ":" + String(left % 60).padStart(2, "0") : "00:00";
  $("stop").hidden = !t;
  $("starts").hidden = !!t;
  const mins = data.days[today()]?.mins || 0;
  $("focused").textContent = mins + " focused minutes today";
  if (t && !left && ready) {
    write("planner-timer", null);
    const id = today();
    day(id).mins = (day(id).mins || 0) + t.mins;
    save("days", id);
    say("Focus session done. Take a short break.");
    navigator.vibrate?.(300);
  }
}
document.querySelectorAll("#starts button").forEach(b => (b.onclick = () => {
  const mins = +b.dataset.m;
  write("planner-timer", { mins, end: Date.now() + mins * 60000 });
  tick(); schedule();
}));
$("stop").onclick = () => { write("planner-timer", null); tick(); schedule(); };
setInterval(tick, 1000);

/* ---------- report and badges ---------- */
const hoursOn = id => (data.days[id]?.hours || 0) + (data.days[id]?.mins || 0) / 60;
function renderReport() {
  const ids = [6, 5, 4, 3, 2, 1, 0].map(n => shift(today(), -n));
  const solved = allProblems().filter(p => p.solvedOn);
  const bars = (title, values, unit) => {
    const max = Math.max(1, ...values);
    return html("div", { className: "chart" }, html("h3", { textContent: title + ": " + Math.round(values.reduce((a, b) => a + b, 0) * 10) / 10 + unit }),
      html("div", { className: "bars" }, ...values.map((v, i) => html("div", {},
        html("span", { textContent: v ? String(Math.round(v * 10) / 10) : "" }),
        html("i", { style: "height:" + Math.round((v / max) * 60) + "px" }),
        html("span", { textContent: nice(ids[i]).slice(0, 2) })))));
  };
  const sleeps = ids.map(i => data.days[i]?.sleep).filter(v => v != null);
  $("report").replaceChildren(
    bars("Study hours", ids.map(hoursOn), " h"),
    bars("Problems solved", ids.map(i => solved.filter(p => p.solvedOn === i).length), ""),
    bars("Workout days", ids.map(i => (data.days[i]?.done.gym ? 1 : 0)), ""),
    html("p", { className: "mute", textContent: sleeps.length ? "Average sleep: " + (sleeps.reduce((a, b) => a + b, 0) / sleeps.length).toFixed(1) + " h" : "Log your sleep to see an average." }));
  let best = 0, run = 0, prev = "";
  Object.keys(data.days).sort().filter(active).forEach(i => {
    run = prev && shift(prev, 1) === i ? run + 1 : 1; prev = i; best = Math.max(best, run);
  });
  const hours = Object.keys(data.days).reduce((n, i) => n + hoursOn(i), 0);
  const gym = Object.values(data.days).filter(d => d.done.gym).length;
  $("badges").replaceChildren(...[
    ["🌱", "First solve", solved.length, 1], ["🔥", "3-day streak", best, 3], ["⚡", "7-day streak", best, 7], ["🏆", "30-day streak", best, 30],
    ["🧩", "25 problems", solved.length, 25], ["💎", "100 problems", solved.length, 100], ["⏱️", "25 study hours", hours, 25], ["💪", "10 workouts", gym, 10]
  ].map(([icon, name, have, need]) => html("div", { className: "badge" + (have >= need ? "" : " locked") },
    html("b", { textContent: icon }), html("span", { textContent: name }), html("small", { textContent: have >= need ? "Earned" : Math.floor(have) + " of " + need }))));
}

/* ---------- colour calendar ---------- */
const PALETTE = [["Rose", "#e5738f"], ["Peach", "#f29e6d"], ["Honey", "#e3b84e"], ["Sage", "#77ad84"], ["Teal", "#46a9a8"], ["Sky", "#639fd8"], ["Lavender", "#9a82d6"], ["Plum", "#a85d96"]];
let filter = "all", newColor = null;
const cats = () => {
  const own = data.prefs.colors || {};
  return [
    { id: "ex", name: "Exercise", color: own.ex || "#77ad84", on: d => !!d.done?.gym },
    { id: "study", name: "Study", color: own.study || "#9a82d6", on: d => !!(d.studied || d.hours || d.mins || d.done?.dsa || d.done?.py || d.done?.["jan-ai"] || d.done?.["jan-dsa"] || d.done?.["jan-ops"]) },
    ...Object.entries(data.cols).sort((a, b) => a[0].localeCompare(b[0])).map(([id, v], i) =>
      ({ id, custom: true, name: v.name, color: v.color || PALETTE[i % PALETTE.length][1], on: d => !!d.x?.[id] }))
  ];
};
const hits = (id, list) => { const d = data.days[id]; return d ? list.filter(c => c.on(d)) : []; };
const swatches = (box, current, pick) => box.replaceChildren(...PALETTE.map(([name, hex]) => {
  const b = btn("", () => pick(hex), "swatch");
  b.style.background = hex;
  b.setAttribute("aria-label", name);
  b.setAttribute("aria-pressed", hex === current);
  return b;
}));
const dot = color => { const i = html("i", { className: "dot" }); i.style.background = color; return i; };
const paint = (e, color, strength) => {
  e.style.setProperty("background", "color-mix(in srgb, " + color + " " + strength + "%, var(--card))", "important");
};

function renderColors() {
  const all = cats();
  if (filter !== "all" && !all.some(c => c.id === filter)) filter = "all";
  const active = all.find(c => c.id === filter);

  $("legend").replaceChildren(...[{ id: "all", name: "All", color: "var(--deep)" }, ...all].map(c => {
    const b = btn(c.name, () => { filter = c.id; render(); }, "tag");
    b.disabled = false;
    b.prepend(dot(c.color));
    b.setAttribute("aria-pressed", filter === c.id);
    return b;
  }));
  $("recolor").hidden = !active;
  if (active) swatches($("recolorSwatches"), active.color, hex => {
    if (active.custom) { data.cols[active.id] = { ...data.cols[active.id], color: hex }; save("cols", active.id); }
    else { data.prefs.colors = { ...data.prefs.colors }; data.prefs.colors[active.id] = hex; save("prefs", "colors"); }
  });

  for (const [id, cell] of Object.entries(cells)) {
    const found = hits(id, all);
    cell.style.removeProperty("background");
    cell.querySelector("i")?.remove();
    if (active) { if (found.includes(active)) paint(cell, active.color, 80); }
    else if (found.length) {
      const marks = html("i", { className: "marks" });
      found.slice(0, 5).forEach(c => marks.append(dot(c.color)));
      cell.append(marks);
    }
  }

  // GitHub-style year grid, one column per week
  const first = at("2026-11-30"), start = iso(first);
  $("heat").replaceChildren(...Array.from({ length: 57 * 7 }, (_, n) => {
    const id = shift(start, n), found = hits(id, all);
    const b = html("button", { type: "button", title: nice(id) + (found.length ? ": " + found.map(c => c.name).join(", ") : ""), onclick: () => { sel = id; render(); } });
    b.setAttribute("aria-label", b.title);
    if (active) { if (found.includes(active)) paint(b, active.color, 90); }
    else if (found.length) paint(b, "var(--deep)", Math.min(100, 25 + found.length * 25));
    if (id === sel) b.className = "picked";
    return b;
  }));

  // chips and table headers carry each column's colour
  const custom = all.filter(c => c.custom);
  $("mine").querySelectorAll("button").forEach((b, i) => {
    const c = custom[i];
    if (!c) return;
    b.textContent = c.name;
    b.prepend(dot(c.color));
    if (b.getAttribute("aria-pressed") === "true") paint(b, c.color, 45);
  });
  const ex = $("exY");
  ex.style.removeProperty("background");
  if (ex.getAttribute("aria-pressed") === "true") paint(ex, all[0].color, 55);
  $("log").querySelectorAll("th").forEach(th => {
    const c = all.find(k => th.textContent.replace(/ (×|Remove\?)$/, "") === k.name);
    if (c && !th.querySelector(".dot")) th.prepend(dot(c.color));
  });

  newColor = newColor || PALETTE[custom.length % PALETTE.length][1];
  swatches($("newSwatches"), newColor, hex => { newColor = hex; renderColors(); });
}
$("addCol").onsubmit = e => {
  e.preventDefault();
  const name = $("colName").value.trim(), id = newId();
  if (!name || !ready) return;
  data.cols[id] = { name, color: newColor };
  newColor = null; e.target.reset(); save("cols", id);
};

/* ---------- totals without preset tasks ---------- */
const active = id => hits(id, cats()).length > 0;
function renderTotals() {
  $("sP").textContent = allProblems().filter(p => p.solvedOn).length;
  let n = 0, c = today();
  if (!active(c)) c = shift(c, -1);
  while (active(c)) { n++; c = shift(c, -1); }
  $("sS").textContent = n;
  if (!tasksFor(sel).length) $("tasks").replaceChildren(html("p", { className: "mute", textContent: "Nothing planned for this day. Tap + to add a task, or edit your routine." }));
}

/* ---------- themes ---------- */
function renderTheme() {
  const look = data.prefs.main?.theme || (ready ? "pink" : read("planner-look", "pink"));
  document.documentElement.dataset.look = look;
  if (ready) write("planner-look", look);
  document.querySelectorAll("#themes button").forEach(b => { b.setAttribute("aria-pressed", b.dataset.t === look); b.disabled = !ready; });
}
document.querySelectorAll("#themes button").forEach(b => (b.onclick = () => {
  data.prefs.main = { ...data.prefs.main, theme: b.dataset.t }; save("prefs", "main");
}));

/* ---------- phone notifications ---------- */
const canPush = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const toBytes = s => Uint8Array.from(atob((s + "=".repeat((4 - (s.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const hash = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].slice(0, 12).map(b => b.toString(16).padStart(2, "0")).join("");
const row = (kind, id, value) => ({ user_id: window.me, kind, id, value, updated_at: new Date().toISOString() });
async function deviceSub() {
  if (!canPush) return null;
  const reg = await navigator.serviceWorker.getRegistration();
  return reg ? reg.pushManager.getSubscription() : null;
}
async function renderPush() {
  const sub = await deviceSub().catch(() => null);
  const on = !!sub && Notification.permission === "granted";
  $("pushOn").hidden = on; $("pushOff").hidden = !on; $("pushTest").hidden = !on;
  if (!canPush) { $("pushOn").hidden = true; $("pushMsg").textContent = "On iPhone, first add this site to your Home Screen, then open it from that icon."; }
}
$("pushOn").onclick = async () => {
  const msg = t => ($("pushMsg").textContent = t);
  try {
    if (!window.sbc || !window.me) return msg("Sign in on your Vercel site first.");
    if (await Notification.requestPermission() !== "granted") return msg("Notifications are blocked. Allow them in your phone's settings.");
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(VAPID_PUBLIC) });
    const { error } = await window.sbc.from("items").upsert(row("push", await hash(sub.endpoint), sub.toJSON()));
    if (error) throw error;
    msg("Notifications are on for this device."); renderPush(); schedule();
  } catch (e) { msg("Couldn't turn on notifications: " + e.message); }
};
$("pushOff").onclick = async () => {
  const sub = await deviceSub();
  if (!sub) return;
  await window.sbc?.from("items").delete().match({ user_id: window.me, kind: "push", id: await hash(sub.endpoint) });
  await sub.unsubscribe();
  $("pushMsg").textContent = "Notifications are off for this device."; renderPush();
};
$("pushTest").onclick = async () => {
  const { error } = await window.sbc.from("items").upsert(row("remind", "test", { at: new Date().toISOString(), title: "Planner test", body: "Notifications work 🎉" }));
  $("pushMsg").textContent = error ? "Couldn't queue the test: " + error.message : "Test queued. It should arrive within about a minute.";
};

// The database job sends these rows when their time arrives. Rebuilt for the next 14 days.
let planTimer = null, lastPlan = "", running = false;
function upcoming() {
  const out = {}, now = Date.now();
  const add = (id, when, title, body) => { if (when.getTime() > now) out[id] = { at: when.toISOString(), title, body }; };
  for (let n = 0; n < 14; n++) {
    const id = shift(today(), n), done = data.days[id]?.done || {};
    for (const t of tasksFor(id)) if (t.from && !t.done) add(id + "-" + t.key, new Date(id + "T" + t.from + ":00"), t.name, t.note || "Time to start");
    for (const r of routine()) if (r.type === "habit" && r.from && onDay(r, id) && !done[r.key]) add(id + "-" + r.key, new Date(id + "T" + r.from + ":00"), r.name, "Habit reminder");
    const count = allProblems().filter(p => p.next && p.next <= id).length;
    if (count) add(id + "-revise", new Date(id + "T20:00:00"), "Revision time 🔁", count + " problem(s) waiting");
  }
  const t = timer();
  if (t) add("focus", new Date(t.end), "Focus session done ⏱️", "Take a short break");
  return out;
}
async function sendPlan() {
  if (running || !window.sbc || !window.me || !ready) return;
  running = true;
  try {
    const { data: subs, error } = await window.sbc.from("items").select("id").eq("kind", "push").limit(1);
    if (error || !subs.length) return;
    const next = upcoming(), text = JSON.stringify(next);
    if (text === lastPlan) return;
    const old = await window.sbc.from("items").select("id,value").eq("kind", "remind").limit(1000);
    if (old.error) return;
    // only remove reminders that are still in the future, so a due one is not lost
    const stale = old.data.filter(r => !next[r.id] && Date.parse(r.value.at) > Date.now()).map(r => r.id);
    if (stale.length) await window.sbc.from("items").delete().eq("user_id", window.me).eq("kind", "remind").in("id", stale);
    const rows = Object.entries(next).map(([id, v]) => row("remind", id, v));
    if (rows.length) { const res = await window.sbc.from("items").upsert(rows); if (res.error) return; }
    lastPlan = text;
  } finally { running = false; }
}
function schedule() { clearTimeout(planTimer); planTimer = setTimeout(sendPlan, 2500); }

/* ---------- hook into the planner ---------- */
// A second tap right after Done/Dismiss must not tick whatever slid into that spot.
let settled = 0;
$("colR").addEventListener("click", e => {
  if (Date.now() < settled) { e.stopPropagation(); e.preventDefault(); return; }
  if (e.target.closest("#carryList button")) settled = Date.now() + 800;
}, true);
const baseRender = render;
render = function () {
  baseRender();
  renderTheme(); renderColors(); renderTotals(); renderHabits(); renderCarry(); renderRoutine(); renderDsa(); renderReport(); tick(); schedule();
  document.querySelectorAll(".app form button, #starts button").forEach(b => (b.disabled = !ready));
};
$("gear").onclick = () => show("settings");
$("toRoutine").onclick = () => show("routine");
$("toColours").onclick = () => show("cal");
$("dueHint").onclick = () => show("dsa");
$("toCollege").onclick = () => show("college");
render();
renderPush();
})();
