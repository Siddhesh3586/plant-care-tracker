"use strict";
/* PlantPulse — plant care tracker. All data in localStorage. */
var LS_KEY = "plantpulse-v1";
var DAY = 86400000;

var PRESETS = [
  { name: "Tulsi", emoji: "🌿", interval: 2, light: "Full sun", accent: "#3e7d46" },
  { name: "Money Plant", emoji: "🪴", interval: 5, light: "Bright indirect", accent: "#5aa15a" },
  { name: "Snake Plant", emoji: "🐍", interval: 14, light: "Low light", accent: "#2f6b4f" },
  { name: "Monstera", emoji: "🍃", interval: 7, light: "Bright indirect", accent: "#2e8b57" },
  { name: "Aloe Vera", emoji: "🌵", interval: 12, light: "Full sun", accent: "#7a9e43" },
  { name: "Rose", emoji: "🌹", interval: 3, light: "Full sun", accent: "#c2504a" },
  { name: "Mint / Pudina", emoji: "🌱", interval: 2, light: "Medium light", accent: "#4caf7d" },
  { name: "Peace Lily", emoji: "🤍", interval: 6, light: "Medium light", accent: "#8a9a5b" }
];

var SYMPTOMS = [
  { id: "yellow", label: "🟡 Yellow leaves", title: "Yellow leaves — usually zyada paani",
    body: "Sabse common wajah over-watering hai: roots saans nahi le paate.",
    steps: ["Mitti 2 inch andar tak sookhi ho tabhi paani do", "Pot ke drainage holes check karo — paani rukna nahi chahiye", "Peeli pattiyan hata do taaki energy nayi growth pe lage"] },
  { id: "brown-tips", label: "🟤 Brown leaf tips", title: "Brown tips — hawa sookhi hai ya paani mein namak",
    body: "AC/fan ki seedhi hawa aur tap-water ke salts tips jala dete hain.",
    steps: ["Plant ko direct AC/fan hawa se hatao", "Kabhi-kabhi filtered ya baarish ke paani se flush karo", "Paas mein paani ka bowl rakho — humidity badhegi"] },
  { id: "droopy", label: "🥀 Droopy / murjhaya", title: "Droopy plant — pyaas ya root stress",
    body: "Pehle mitti check karo: sookhi hai to pyaas, geeli hai to roots pareshan hain.",
    steps: ["Sookhi mitti: dheere-dheere gehra paani do, 1 ghante mein uthna chahiye", "Geeli mitti + droopy: paani roko, roshni badhao", "2-3 din mein na uthe to roots check karo (kaale = sad rahe hain)"] },
  { id: "spots", label: "⚫ Black / brown spots", title: "Spots — fungal ya bacterial issue ho sakta hai",
    body: "Pattiyon par paani rukna aur hawa na milna fungus ko bulata hai.",
    steps: ["Daag wali pattiyan kaat ke dustbin mein phenko (compost nahi)", "Paani mitti pe do, pattiyon pe nahi", "Plants ke beech hawa ka gap rakho"] },
  { id: "leggy", label: "📏 Lamba, patla growth", title: "Leggy growth — roshni kam pad rahi hai",
    body: "Plant roshni ki taraf bhaag raha hai, isliye stem lamba aur kamzor hai.",
    steps: ["Khirkhi ke paas ya balcony ki bright jagah pe rakho", "Har hafte pot ghumao taaki sab taraf barabar badhe", "Upar ki tip pinch karo — side branches niklengi"] },
  { id: "bugs", label: "🐜 Chhote keede", title: "Keede — pehle neem, phir sabr",
    body: "Safed cotton-jaisi cheez = mealybug; chhote hare = aphids. Dono neem se jaate hain.",
    steps: ["1 litre paani + 5ml neem oil + 2 boond dish soap spray karo", "Pattiyon ke neeche bhi spray — keede wahin chhupte hain", "7 din baad dobara; bimaar plant ko baaki se alag rakho"] }
];

function todayISO(offsetDays) {
  var d = new Date(); d.setHours(0, 0, 0, 0);
  d = new Date(d.getTime() + (offsetDays || 0) * DAY);
  var m = String(d.getMonth() + 1).padStart(2, "0"), day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + m + "-" + day;
}
function parseISO(iso) { var p = iso.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
function diffDays(fromISO, toISO) { return Math.round((parseISO(toISO) - parseISO(fromISO)) / DAY); }
function addDaysISO(iso, n) {
  var d = parseISO(iso); d = new Date(d.getTime() + n * DAY);
  var m = String(d.getMonth() + 1).padStart(2, "0"), day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + m + "-" + day;
}
function fmtDate(iso) {
  return parseISO(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
function uid() { return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function sampleState() {
  return {
    plants: [
      { id: uid(), name: "Balcony Tulsi", species: "Tulsi", emoji: "🌿", interval: 2, lastWatered: todayISO(-3), location: "Balcony", light: "Full sun", accent: "#3e7d46", sample: true, feeds: 0 },
      { id: uid(), name: "Desk Money Plant", species: "Money Plant", emoji: "🪴", interval: 5, lastWatered: todayISO(-5), location: "Desk", light: "Bright indirect", accent: "#5aa15a", sample: true, feeds: 0 },
      { id: uid(), name: "Corner Snake Plant", species: "Snake Plant", emoji: "🐍", interval: 14, lastWatered: todayISO(-4), location: "Living room", light: "Low light", accent: "#2f6b4f", sample: true, feeds: 0 },
      { id: uid(), name: "Window Monstera", species: "Monstera", emoji: "🍃", interval: 7, lastWatered: todayISO(-2), location: "Windowsill", light: "Bright indirect", accent: "#2e8b57", sample: true, feeds: 0 },
      { id: uid(), name: "Kitchen Pudina", species: "Mint / Pudina", emoji: "🌱", interval: 2, lastWatered: todayISO(-1), location: "Kitchen", light: "Medium light", accent: "#4caf7d", sample: true, feeds: 0 },
      { id: uid(), name: "Terrace Rose", species: "Rose", emoji: "🌹", interval: 3, lastWatered: todayISO(-6), location: "Terrace", light: "Full sun", accent: "#c2504a", sample: true, feeds: 0 }
    ],
    log: []
  };
}

var state;
try {
  var raw = localStorage.getItem(LS_KEY);
  state = raw ? JSON.parse(raw) : sampleState();
  if (!state || !Array.isArray(state.plants) || !Array.isArray(state.log)) state = sampleState();
} catch (e) { state = sampleState(); }

var filter = "all";
var query = "";
var activePreset = null;

function save() { try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) {} }

/* ---- care maths ---- */
function daysSince(p) { return diffDays(p.lastWatered, todayISO(0)); }
function dueIn(p) { return p.interval - daysSince(p); } /* <=0 means due/overdue */
function health(p) {
  var ratio = daysSince(p) / Math.max(1, p.interval);
  var score = ratio <= 1 ? 100 - ratio * 25 : 75 - (ratio - 1) * 45;
  return Math.max(8, Math.min(100, Math.round(score)));
}
function statusOf(p) {
  var d = dueIn(p);
  if (d < 0) return { key: "over", label: Math.abs(d) + (Math.abs(d) === 1 ? " din" : " din") + " late!", color: "#b3402e" };
  if (d === 0) return { key: "due", label: "Aaj paani do", color: "#d97742" };
  if (d === 1) return { key: "soon", label: "Kal due hai", color: "#e3a72f" };
  return { key: "happy", label: d + " din baad", color: "#3e7d46" };
}
function wateredThisWeek() {
  var cutoff = todayISO(-6);
  return state.log.filter(function (e) { return e.type === "water" && e.date >= cutoff; }).length;
}

/* ---- toast + count-up ---- */
var toastTimer = null;
function toast(msg) {
  var t = document.getElementById("toast");
  t.textContent = msg; t.hidden = false;
  requestAnimationFrame(function () { t.classList.add("show"); });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    t.classList.remove("show");
    setTimeout(function () { t.hidden = true; }, 450);
  }, 2600);
}
function countUp(el, target) {
  var start = null, dur = 900;
  function step(ts) {
    if (!start) start = ts;
    var k = Math.min(1, (ts - start) / dur);
    el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/* ---- render ---- */
function renderStats() {
  var due = state.plants.filter(function (p) { return dueIn(p) <= 0; }).length;
  var avg = state.plants.length
    ? Math.round(state.plants.reduce(function (s, p) { return s + health(p); }, 0) / state.plants.length) : 0;
  countUp(document.getElementById("statPlants"), state.plants.length);
  countUp(document.getElementById("statDue"), due);
  countUp(document.getElementById("statHappy"), avg);
  countUp(document.getElementById("statWeek"), wateredThisWeek());
}

function renderQueue() {
  var due = state.plants.filter(function (p) { return dueIn(p) <= 0; })
    .sort(function (a, b) { return dueIn(a) - dueIn(b); });
  var list = document.getElementById("queueList");
  document.getElementById("queueEmpty").hidden = due.length > 0;
  document.getElementById("waterAllBtn").disabled = due.length === 0;
  document.getElementById("waterAllBtn").style.opacity = due.length ? "1" : ".45";
  document.getElementById("queueNote").textContent = due.length
    ? due.length + (due.length === 1 ? " plant" : " plants") + " pyaase hain — sabse late wala pehle."
    : "Aaj koi pyaasa nahi hai. 🎉";
  list.innerHTML = due.map(function (p, i) {
    var st = statusOf(p);
    return '<div class="queue-item" style="animation-delay:' + (i * 70) + 'ms">' +
      '<span class="q-emoji" aria-hidden="true">' + esc(p.emoji) + "</span>" +
      '<div class="q-main"><b>' + esc(p.name) + "</b><small>" + esc(p.species) + " · " + esc(p.location) +
      " · last paani " + fmtDate(p.lastWatered) + "</small></div>" +
      '<span class="badge' + (st.key === "over" ? " over" : "") + '">' + esc(st.label) + "</span>" +
      '<button type="button" class="btn primary small" data-water="' + p.id + '">💧 Paani diya</button></div>';
  }).join("");
}

function renderWeek() {
  var names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var counts = [];
  for (var i = 0; i < 7; i++) {
    var iso = todayISO(i);
    counts.push(state.plants.filter(function (p) {
      var d = dueIn(p);
      return i === 0 ? d <= 0 : d === i;
    }).length);
  }
  var max = Math.max(1, Math.max.apply(null, counts));
  document.getElementById("weekStrip").innerHTML = counts.map(function (c, i) {
    var d = parseISO(todayISO(i));
    return '<div class="day' + (i === 0 ? " today" : "") + '" role="listitem">' +
      '<div class="d-name">' + (i === 0 ? "Aaj" : names[d.getDay()]) + "</div>" +
      '<div class="d-num">' + d.getDate() + "</div>" +
      '<div class="d-bar"><div class="d-fill" style="width:' + Math.round(c / max * 100) + '%"></div></div>' +
      '<div class="d-count">' + c + (c === 1 ? " plant" : " plants") + "</div></div>";
  }).join("");
}

function renderGarden() {
  var plants = state.plants.filter(function (p) {
    if (filter === "due" && dueIn(p) > 0) return false;
    if (filter === "happy" && dueIn(p) <= 0) return false;
    if (query && (p.name + " " + p.species + " " + p.location).toLowerCase().indexOf(query) === -1) return false;
    return true;
  }).sort(function (a, b) { return dueIn(a) - dueIn(b); });

  document.getElementById("gardenNote").textContent = state.plants.length
    ? state.plants.length + " plants · sabse pyaasa pehle dikhta hai."
    : "Garden khaali hai — pehla plant add karo.";
  document.getElementById("gardenEmpty").hidden = plants.length > 0;

  document.getElementById("plantGrid").innerHTML = plants.map(function (p, i) {
    var st = statusOf(p), h = health(p);
    return '<article class="plant" style="--accent:' + esc(p.accent || "#3e7d46") + ";animation-delay:" + (i * 60) + 'ms">' +
      '<div class="plant-top"><div class="plant-emoji" aria-hidden="true">' + esc(p.emoji) + "</div>" +
      "<div><h3>" + esc(p.name) + (p.sample ? ' <span class="sample-tag">sample</span>' : "") + "</h3>" +
      '<div class="species">' + esc(p.species) + " · " + esc(p.location) + "</div></div></div>" +
      '<div class="health"><div class="health-row"><span>Health</span><b style="color:' + st.color + '">' + h + "% · " + esc(st.label) + "</b></div>" +
      '<div class="meter" role="progressbar" aria-valuenow="' + h + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(p.name) + ' health">' +
      '<div class="meter-fill" style="width:' + h + "%;background:" + st.color + '"></div></div></div>' +
      '<div class="meta"><span>Paani har <b>' + p.interval + " din</b></span><span>Roshni <b>" + esc(p.light) + "</b></span>" +
      "<span>Last paani <b>" + fmtDate(p.lastWatered) + "</b></span><span>Next due <b>" + fmtDate(addDaysISO(p.lastWatered, p.interval)) + "</b></span></div>" +
      '<div class="plant-actions">' +
      '<button type="button" class="btn primary small" data-water="' + p.id + '">💧 Paani</button>' +
      '<button type="button" class="btn small" data-feed="' + p.id + '">🧪 Khaad</button>' +
      '<button type="button" class="btn small" data-snooze="' + p.id + '" title="Ek din aur ruk sakta hai">😴 +1 din</button>' +
      '<button type="button" class="btn small icon-btn" data-delete="' + p.id + '" aria-label="Delete ' + esc(p.name) + '">🗑️</button>' +
      "</div></article>";
  }).join("");
}

function renderLog() {
  var items = state.log.slice(-8).reverse();
  document.getElementById("logEmpty").hidden = items.length > 0;
  document.getElementById("logList").innerHTML = items.map(function (e) {
    return "<li><span aria-hidden=\"true\">" + (e.type === "water" ? "💧" : "🧪") + "</span><span>" +
      esc(e.text) + "</span><time>" + fmtDate(e.date) + "</time></li>";
  }).join("");
}

function render() { renderStats(); renderQueue(); renderWeek(); renderGarden(); renderLog(); save(); }

/* ---- actions ---- */
function waterPlant(id, silent) {
  var p = state.plants.find(function (x) { return x.id === id; });
  if (!p) return;
  p.lastWatered = todayISO(0); p.sample = false;
  state.log.push({ type: "water", date: todayISO(0), text: p.name + " ko paani diya" });
  if (!silent) { render(); toast("💧 " + p.name + " khush! Next paani " + fmtDate(addDaysISO(p.lastWatered, p.interval)) + " ko."); }
}
document.addEventListener("click", function (ev) {
  var w = ev.target.closest("[data-water]");
  if (w) { waterPlant(w.getAttribute("data-water")); return; }
  var f = ev.target.closest("[data-feed]");
  if (f) {
    var p = state.plants.find(function (x) { return x.id === f.getAttribute("data-feed"); });
    if (p) {
      p.feeds = (p.feeds || 0) + 1; p.sample = false;
      state.log.push({ type: "feed", date: todayISO(0), text: p.name + " ko khaad di (total " + p.feeds + " baar)" });
      render(); toast("🧪 " + p.name + " ko khaad mil gayi.");
    }
    return;
  }
  var s = ev.target.closest("[data-snooze]");
  if (s) {
    var sp = state.plants.find(function (x) { return x.id === s.getAttribute("data-snooze"); });
    if (sp) { sp.interval += 1; render(); toast("😴 " + sp.name + " — ab har " + sp.interval + " din paani."); }
    return;
  }
  var d = ev.target.closest("[data-delete]");
  if (d) {
    var dp = state.plants.find(function (x) { return x.id === d.getAttribute("data-delete"); });
    if (dp && confirm(dp.name + " ko garden se hata dein?")) {
      state.plants = state.plants.filter(function (x) { return x.id !== dp.id; });
      render(); toast("🗑️ " + dp.name + " hata diya.");
    }
  }
});

document.getElementById("waterAllBtn").addEventListener("click", function () {
  var due = state.plants.filter(function (p) { return dueIn(p) <= 0; });
  due.forEach(function (p) { waterPlant(p.id, true); });
  render();
  toast(due.length ? "💧 " + due.length + " plants ko paani mil gaya. Garden khush!" : "Koi plant due nahi tha.");
});

/* presets */
var presetBox = document.getElementById("presetChips");
presetBox.innerHTML = PRESETS.map(function (p, i) {
  return '<button type="button" class="chip" data-preset="' + i + '" aria-pressed="false">' + p.emoji + " " + esc(p.name) + "</button>";
}).join("");
presetBox.addEventListener("click", function (ev) {
  var btn = ev.target.closest("[data-preset]");
  if (!btn) return;
  var p = PRESETS[+btn.getAttribute("data-preset")];
  activePreset = p;
  presetBox.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c === btn ? "true" : "false"); });
  document.getElementById("fSpecies").value = p.name;
  document.getElementById("fInterval").value = p.interval;
  document.getElementById("fLight").value = p.light;
  var nameInput = document.getElementById("fName");
  if (!nameInput.value.trim()) nameInput.value = "Mera " + p.name;
  nameInput.focus(); nameInput.select();
});

/* add form */
document.getElementById("fLast").value = todayISO(0);
document.getElementById("fLast").max = todayISO(0);
document.getElementById("addForm").addEventListener("submit", function (ev) {
  ev.preventDefault();
  var name = document.getElementById("fName").value.trim();
  var species = document.getElementById("fSpecies").value.trim() || "Plant";
  var interval = Math.max(1, Math.min(60, parseInt(document.getElementById("fInterval").value, 10) || 3));
  var last = document.getElementById("fLast").value || todayISO(0);
  if (last > todayISO(0)) last = todayISO(0);
  if (!name) { toast("Plant ka naam to likho 🌱"); return; }
  var preset = activePreset && activePreset.name === species ? activePreset
    : PRESETS.find(function (p) { return p.name.toLowerCase() === species.toLowerCase(); });
  state.plants.push({
    id: uid(), name: name, species: species,
    emoji: preset ? preset.emoji : "🪴", interval: interval, lastWatered: last,
    location: document.getElementById("fLocation").value,
    light: document.getElementById("fLight").value,
    accent: preset ? preset.accent : "#3e7d46", sample: false, feeds: 0
  });
  ev.target.reset();
  document.getElementById("fLast").value = todayISO(0);
  document.getElementById("fInterval").value = 3;
  activePreset = null;
  presetBox.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
  filter = "all"; query = "";
  document.getElementById("searchInput").value = "";
  document.querySelectorAll(".filter-btn").forEach(function (b) {
    b.setAttribute("aria-pressed", b.getAttribute("data-filter") === "all" ? "true" : "false");
  });
  render();
  toast("🌱 " + name + " garden mein aa gaya!");
});

/* search + filters */
document.getElementById("searchInput").addEventListener("input", function (ev) {
  query = ev.target.value.trim().toLowerCase(); renderGarden();
});
document.querySelectorAll(".filter-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    filter = btn.getAttribute("data-filter");
    document.querySelectorAll(".filter-btn").forEach(function (b) {
      b.setAttribute("aria-pressed", b === btn ? "true" : "false");
    });
    renderGarden();
  });
});

/* leaf doctor */
var symptomBox = document.getElementById("symptomChips");
symptomBox.innerHTML = SYMPTOMS.map(function (s, i) {
  return '<button type="button" class="chip" data-symptom="' + i + '" aria-pressed="' + (i === 0) + '">' + esc(s.label) + "</button>";
}).join("");
function showDiagnosis(i) {
  var s = SYMPTOMS[i];
  symptomBox.querySelectorAll(".chip").forEach(function (c, j) {
    c.setAttribute("aria-pressed", j === i ? "true" : "false");
  });
  document.getElementById("diagnosis").innerHTML = "<b>" + esc(s.title) + "</b><p>" + esc(s.body) + "</p><ul>" +
    s.steps.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
}
symptomBox.addEventListener("click", function (ev) {
  var btn = ev.target.closest("[data-symptom]");
  if (btn) showDiagnosis(+btn.getAttribute("data-symptom"));
});
showDiagnosis(0);

/* copy + reset */
document.getElementById("copyBtn").addEventListener("click", function () {
  var due = state.plants.filter(function (p) { return dueIn(p) <= 0; });
  var lines = ["🌿 PlantPulse — " + fmtDate(todayISO(0)),
    state.plants.length + " plants, " + due.length + " ko aaj paani chahiye."];
  state.plants.slice().sort(function (a, b) { return dueIn(a) - dueIn(b); }).forEach(function (p) {
    lines.push(p.emoji + " " + p.name + " — " + statusOf(p).label + " (next " + fmtDate(addDaysISO(p.lastWatered, p.interval)) + ")");
  });
  var text = lines.join("\n");
  function done() { toast("📋 Summary copy ho gayi — WhatsApp pe chipka do."); }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, function () { toast(text); });
  } else { toast("Copy nahi hua — browser permission check karo."); }
});
document.getElementById("resetBtn").addEventListener("click", function () {
  if (confirm("Sample garden wapas laayein? Tumhara data hat jayega.")) {
    state = sampleState(); render(); toast("🌱 Sample garden wapas aa gaya.");
  }
});

document.getElementById("todayLine").textContent =
  new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

render();
