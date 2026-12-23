'use strict';

const KEY = 'gym-app-v1';
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']; // index 0 = Monday
const $ = (id) => document.getElementById(id);

let state = load();
let tab = 'today';
let current = 0;        // index of the exercise shown during a workout
let chartExercise = null;
const KINDS = { full: 'Full body', upper: 'Upper body', lower: 'Lower body' };
let pickedKind = null;  // full, upper or lower, when chosen by hand on the Today screen
let summary = null;     // the workout just finished
let rest = null;        // { end, total }
let audio = null;

/* ---------- Saved data ---------- */

function num(v, max = 9999) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(Math.max(n, 0), max) : 0;
}

// Rebuilds saved or imported data from known fields only.
function clean(raw) {
  raw = raw && typeof raw === 'object' ? raw : {};
  const s = raw.settings || {};
  const cleanLog = (log) => {
    const out = {};
    for (const id of Object.keys(EXERCISES)) {
      if (log && Array.isArray(log[id])) {
        out[id] = log[id].slice(0, 20).map((x) => ({ w: num(x && x.w), r: num(x && x.r), done: !!(x && x.done) }));
      }
    }
    return out;
  };
  const isWorkout = (id) => WORKOUTS.some((w) => w.id === id);
  const days = Array.isArray(s.days) ? [...new Set(s.days)].filter((d) => Number.isInteger(d) && d >= 0 && d < 7) : [];
  const a = raw.active;
  let active = null;
  if (a && isWorkout(a.workout) && num(a.start, Infinity)) {
    active = { workout: a.workout, start: num(a.start, Infinity), log: cleanLog(a.log) };
    if (!workoutOf(active.workout).items.every((id) => active.log[id] && active.log[id].length)) active = null;
  }
  return {
    settings: { goal: Object.hasOwn(GOALS, s.goal) ? s.goal : 'muscle', days: days.length ? days.sort() : [0, 2, 4] },
    history: (Array.isArray(raw.history) ? raw.history : [])
      .filter((h) => h && isWorkout(h.workout) && num(h.date, Infinity))
      .map((h) => ({ date: num(h.date, 8e15), workout: h.workout, minutes: num(h.minutes), log: cleanLog(h.log) }))
      .sort((x, y) => x.date - y.date),
    active
  };
}

function load() {
  try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return clean(null); }
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch { toast('Could not save. Browser storage is full or blocked.'); }
}

/* ---------- Training logic ---------- */

function workoutOf(id) { return WORKOUTS.find((w) => w.id === id); }
function goal() { return GOALS[state.settings.goal]; }

// After upper body comes lower body and the other way round. Full body follows full body.
function suggestedKind() {
  const last = state.history[state.history.length - 1];
  if (!last) return 'full';
  return { upper: 'lower', lower: 'upper' }[workoutOf(last.workout).kind] || 'full';
}

function nextWorkout(kind = pickedKind || suggestedKind()) {
  const list = WORKOUTS.filter((w) => w.kind === kind);
  if (!list.length) return WORKOUTS[0];
  const done = state.history.filter((h) => list.some((w) => w.id === h.workout));
  if (!done.length) return list[0];
  return list[(list.findIndex((w) => w.id === done[done.length - 1].workout) + 1) % list.length];
}

function range(ex) { return ex.type === 'time' ? TIME_RANGE : goal(); }

function lastSets(id) {
  for (let i = state.history.length - 1; i >= 0; i--) {
    const sets = state.history[i].log[id];
    if (sets && sets.length) return sets;
  }
  return null;
}

// Reach the top of the rep range in every set, and next time the weight goes up.
function suggest(id) {
  const ex = EXERCISES[id];
  const { low, high } = range(ex);
  const last = lastSets(id);
  if (!last) return { w: 0, r: low, up: false, first: true };
  const w = Math.max(...last.map((s) => s.w));
  const reps = Math.min(...last.map((s) => s.r));
  const full = last.length >= goal().sets && last.every((s) => s.w === w && s.r >= high);
  if (ex.type === 'weight' && full) return { w: w + ex.step, r: low, up: true };
  const step = ex.type === 'time' ? 5 : 1;
  return { w, r: Math.max(low, Math.min(high, reps + step)), up: false };
}

function target(id) {
  const ex = EXERCISES[id];
  const { low, high } = range(ex);
  return `${goal().sets} × ${low}–${high}${ex.type === 'time' ? ' s' : ''}`;
}

function startWorkout(id) {
  const log = {};
  for (const exId of workoutOf(id).items) {
    const s = suggest(exId);
    log[exId] = Array.from({ length: goal().sets }, () => ({ w: s.w, r: s.r, done: false }));
  }
  state.active = { workout: id, start: Date.now(), log };
  current = 0;
  save();
}

function counts(active) {
  const sets = Object.values(active.log).flat();
  return { total: sets.length, done: sets.filter((s) => s.done).length };
}

function finishWorkout() {
  const a = state.active;
  const { total, done } = counts(a);
  if (!done) return toast('Tick off at least one set first.');
  if (done < total && !confirm(`${total - done} sets are not ticked off. Finish anyway?`)) return;

  const log = {};
  const records = [];
  for (const [id, sets] of Object.entries(a.log)) {
    const kept = sets.filter((s) => s.done);
    if (!kept.length) continue;
    log[id] = kept;
    const before = series(id);
    if (before.length && best(id, kept) > Math.max(...before.map((p) => p.v))) records.push(id);
  }
  const entry = { date: Date.now(), workout: a.workout, minutes: Math.max(1, Math.round((Date.now() - a.start) / 60000)), log };
  state.history.push(entry);
  state.active = null;
  summary = { entry, records };
  stopRest();
  save();
  render(true);
}

function volume(entry) {
  return Object.values(entry.log).flat().reduce((sum, s) => sum + s.w * s.r, 0);
}

function best(id, sets) {
  return Math.max(...sets.map((s) => EXERCISES[id].type === 'weight' ? s.w : s.r));
}

function series(id) {
  return state.history.filter((h) => h.log[id] && h.log[id].length).map((h) => ({ date: h.date, v: best(id, h.log[id]) }));
}

/* ---------- Dates ---------- */

function dayIndex(d) { return (d.getDay() + 6) % 7; }
function monday(time) {
  const d = new Date(time);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - dayIndex(d));
}
function sameDay(a, b) { return new Date(a).toDateString() === new Date(b).toDateString(); }
function fmtDate(t) { return new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }

// Weeks in a row with at least one workout. The current week never breaks it.
function streak() {
  const weeks = new Set(state.history.map((h) => monday(h.date).getTime()));
  const w = monday(Date.now());
  let n = 0;
  if (weeks.has(w.getTime())) n++;
  w.setDate(w.getDate() - 7);
  while (weeks.has(w.getTime())) { n++; w.setDate(w.getDate() - 7); }
  return n;
}

/* ---------- Views ---------- */

// Pictures live in figures.js. If it did not load, the app still works without them.
function picture(id) { return typeof figure === 'function' && FIGURES[id] ? figure(id, EXERCISES[id].name) : ''; }
function thumb(id) { return typeof poseFrame === 'function' && FIGURES[id] ? poseFrame(id, 'b') : ''; }

function ring(total, done, middle, nowFrom = -1, nowTo = -1) {
  let segments = '';
  for (let i = 0; i < total; i++) {
    const cls = i < done ? 'on' : i >= nowFrom && i < nowTo ? 'now' : '';
    segments += `<circle class="${cls}" cx="100" cy="100" r="92" pathLength="${total}" stroke-dasharray="0.8 ${total - 0.8}" stroke-dashoffset="${-(i + 0.1)}"/>`;
  }
  return `<div class="ring"><svg viewBox="0 0 200 200" aria-hidden="true">${segments}</svg><div class="ring-mid">${middle}</div></div>`;
}

function weekStrip() {
  const start = monday(Date.now());
  return `<div class="week">${DAYS.map((name, i) => {
    const d = new Date(start); d.setDate(d.getDate() + i);
    const done = state.history.some((h) => sameDay(h.date, d));
    const planned = state.settings.days.includes(i);
    const label = done ? 'Workout done' : planned ? 'Workout planned' : 'Rest day';
    return `<div class="day ${planned ? 'planned' : ''} ${done ? 'done' : ''} ${sameDay(d, Date.now()) ? 'is-today' : ''}" title="${label}">${name}<b>${d.getDate()}</b><i role="img" aria-label="${label}"></i></div>`;
  }).join('')}</div>`;
}

function whenText() {
  const today = dayIndex(new Date());
  if (state.history.some((h) => sameDay(h.date, Date.now()))) return 'Today’s workout is done. This one is next.';
  if (state.settings.days.includes(today)) return 'Planned for today';
  for (let i = 1; i < 7; i++) {
    if (state.settings.days.includes((today + i) % 7)) return i === 1 ? 'Rest today. Next workout is tomorrow.' : `Rest today. Next workout is ${DAYS[(today + i) % 7]}.`;
  }
  return 'Rest today. Next workout is in a week.';
}

function viewToday() {
  const w = nextWorkout();
  const sets = w.items.length * goal().sets;
  return `<div class="today">
    ${weekStrip()}
    ${ring(sets, 0, `<strong>${sets}</strong><span class="muted">sets</span>`)}
    <section class="stack">
      <div class="kinds" role="group" aria-label="Workout type">${Object.entries(KINDS).map(([id, name]) => `<button class="pick" data-act="kind" data-id="${id}" aria-pressed="${id === w.kind}">${name}</button>`).join('')}</div>
      <div><p class="muted">${whenText()}</p><h1>${w.name}</h1><p>${w.focus}. ${goal().note}.</p></div>
      <ul class="list">${w.items.map((id) => {
        const s = suggest(id);
        const ex = EXERCISES[id];
        const hint = ex.type !== 'weight' ? target(id) : s.first ? target(id) : `<span class="${s.up ? 'up' : ''}">${s.up ? '↑ ' : ''}${s.w} kg</span> · ${target(id)}`;
        return `<li class="ex-line"><span>${ex.name}</span><span class="num muted">${hint}</span></li>`;
      }).join('')}</ul>
      <button class="btn primary" data-act="start" data-id="${w.id}">Start workout</button>
    </section>
  </div>`;
}

function stepper(field, i, value, step, label) {
  return `<div class="stepper">
    <button data-act="step" data-field="${field}" data-i="${i}" data-by="${-step}" aria-label="Less ${label}, set ${i + 1}">−</button>
    <input type="number" inputmode="decimal" min="0" step="any" value="${value}" data-field="${field}" data-i="${i}" aria-label="${label}, set ${i + 1}">
    <button data-act="step" data-field="${field}" data-i="${i}" data-by="${step}" aria-label="More ${label}, set ${i + 1}">+</button>
  </div>`;
}

function viewWorkout() {
  const a = state.active;
  const w = workoutOf(a.workout);
  current = Math.min(current, w.items.length - 1);
  const id = w.items[current];
  const ex = EXERCISES[id];
  const sets = a.log[id];
  const { total, done } = counts(a);
  const weighted = ex.type === 'weight';
  const unit = ex.type === 'time' ? 'Seconds' : 'Reps';
  const s = suggest(id);
  const last = lastSets(id);
  const left = sets.filter((x) => !x.done).length;
  const tip = s.up ? `You hit every rep last time. Try ${s.w} kg today.`
    : s.first && weighted ? 'First time: pick a light weight. You should finish each set feeling you could do 2–3 more reps.'
    : last ? `Last time: ${last.map((x) => weighted ? `${x.w} kg × ${x.r}` : x.r + (ex.type === 'time' ? ' s' : '')).join(', ')}`
    : 'Stop each set when your form starts to slip.';

  return `<div class="stack">
    <div class="row between"><h2>${w.name}</h2><button class="btn quiet" data-act="discard">Cancel workout</button></div>
    ${done ? '' : '<p class="muted">Warm up first: 5 minutes of easy cardio, then one very light set of each exercise.</p>'}
    <div class="chips">${w.items.map((x, i) => `<button class="chip ${i === current ? 'active' : ''} ${a.log[x].every((q) => q.done) ? 'full' : ''}" data-act="goto" data-i="${i}" ${i === current ? 'aria-current="true"' : ''}>${EXERCISES[x].name}</button>`).join('')}</div>
    <div class="lift">
      <div class="side">${ring(total, done, `<strong>${done}/${total}</strong><span class="muted small">sets done</span>`, done, done + left)}${picture(id)}</div>
      <section class="panel stack">
        <div><h1>${ex.name}</h1><p class="muted">${ex.muscle} · ${target(id)}${ex.per ? ` · kg ${ex.per}` : ''}</p></div>
        <p>${tip}</p>
        <div class="sets">
          <div class="set set-head ${weighted ? '' : 'single'}"><span></span>${weighted ? '<span>kg</span>' : ''}<span>${unit}</span><span>Done</span></div>
          ${sets.map((x, i) => `<div class="set ${weighted ? '' : 'single'} ${x.done ? 'done' : ''}">
            <span class="num muted">${i + 1}</span>
            ${weighted ? stepper('w', i, x.w, ex.step, 'kg') : ''}
            ${stepper('r', i, x.r, ex.type === 'time' ? 5 : 1, unit.toLowerCase())}
            <button class="check" data-act="check" data-i="${i}" aria-pressed="${x.done}" aria-label="Set ${i + 1} done">✓</button>
          </div>`).join('')}
        </div>
        <details><summary>How to do it</summary><p>${ex.how}</p><p class="muted">${ex.avoid}</p></details>
        <div class="row wrap">
          ${current < w.items.length - 1 ? `<button class="btn ${left ? '' : 'primary'}" data-act="goto" data-i="${current + 1}">Next exercise</button>` : ''}
          <button class="btn ${done === total ? 'primary' : ''}" data-act="finish">Finish workout</button>
        </div>
      </section>
    </div>
  </div>`;
}

function viewSummary() {
  const { entry, records } = summary;
  const sets = Object.values(entry.log).flat().length;
  return `<div class="today">
    ${ring(sets, sets, `<strong>${sets}</strong><span class="muted">sets done</span>`)}
    <section class="stack">
      <div><h1>Workout complete</h1><p class="muted">${workoutOf(entry.workout).name}, ${entry.minutes} min, ${Math.round(volume(entry)).toLocaleString('en-GB')} kg lifted in total</p></div>
      ${records.length ? `<div class="panel"><h3>New personal bests</h3><ul class="list">${records.map((id) => `<li class="ex-line"><span>${EXERCISES[id].name}</span><span class="num up">${best(id, entry.log[id])} ${unitOf(id)}</span></li>`).join('')}</ul></div>` : ''}
      <p>Eat, sleep, and give your muscles about a day before the next one.</p>
      <button class="btn primary" data-act="close-summary">Done</button>
    </section>
  </div>`;
}

function unitOf(id) { return { weight: 'kg', body: 'reps', time: 's' }[EXERCISES[id].type]; }

function viewPlan() {
  const next = Object.keys(KINDS).map((k) => nextWorkout(k).id);
  return `<div class="stack">
    <div><h1>Your plan</h1><p class="muted">Choose full, upper or lower body on the Today screen. Workouts of the same type take turns. ${goal().note}, resting ${goal().rest} seconds between sets.</p></div>
    <div class="stack plan-grid">
      ${WORKOUTS.map((w) => `<section class="panel stack">
        <div><h2>${w.name}</h2><p class="muted">${w.focus}${next.includes(w.id) ? ' · up next' : ''}</p></div>
        <ul class="list">${w.items.map((id) => {
          const ex = EXERCISES[id];
          return `<li><details class="move"><summary>${thumb(id)}<span>${ex.name}<br><span class="muted small">${ex.muscle}</span></span></summary>${picture(id)}<p>${ex.how}</p><p class="muted">${ex.avoid}</p></details></li>`;
        }).join('')}</ul>
        ${state.active ? '' : `<button class="btn" data-act="start" data-id="${w.id}">Start this one</button>`}
      </section>`).join('')}
      <section class="panel stack">
        <h2>When to add weight</h2>
        <p>Stay at one weight until you reach ${goal().high} reps in every set. The app then suggests a little more next time, and you start again from ${goal().low} reps.</p>
        <p class="muted">Sharp pain, dizziness or chest pain means stop. If you have an injury or a health condition, check with a doctor before you begin.</p>
      </section>
    </div>
  </div>`;
}

function chart(id) {
  const all = series(id);
  const pts = all.slice(-12);
  if (!pts.length) return '';
  // Drawn at screen size so the labels stay readable on a phone.
  const W = Math.max(280, Math.min(900, innerWidth - 72)), H = 220, L = 16, R = 60, T = 24, B = 34;
  const vals = pts.map((p) => p.v);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (lo === hi) { lo = Math.max(0, lo - 5); hi += 5; }
  const x = (i) => pts.length === 1 ? (L + W - R) / 2 : L + i * (W - L - R) / (pts.length - 1);
  const y = (v) => T + (hi - v) * (H - T - B) / (hi - lo);
  const end = pts.length - 1;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${EXERCISES[id].name}: from ${vals[0]} to ${vals[end]} ${unitOf(id)}">
    <line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/>
    <path d="${pts.map((p, i) => `${i ? 'L' : 'M'}${x(i)} ${y(p.v)}`).join('')}"/>
    ${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="5"><title>${fmtDate(p.date)}: ${p.v} ${unitOf(id)}</title></circle>`).join('')}
    ${pts.length > 1 ? `<text class="val" x="${x(0)}" y="${y(vals[0]) - 11}">${vals[0]}</text><text x="${x(0)}" y="${H - 10}">${fmtDate(pts[0].date)}</text>` : ''}
    <text class="val" x="${x(end) + 11}" y="${y(vals[end]) + 4}">${vals[end]} ${unitOf(id)}</text>
    <text x="${x(end)}" y="${H - 10}" text-anchor="${pts.length > 1 ? 'end' : 'middle'}">${fmtDate(pts[end].date)}</text>
  </svg>`;
}

function viewProgress() {
  if (!state.history.length) {
    return `<div class="stack"><h1>Progress</h1><p class="muted">Finish your first workout and your weights, streak and history will show up here.</p>
      <div><button class="btn primary" data-act="tab" data-tab="today">Go to today’s workout</button></div></div>`;
  }
  const trained = Object.keys(EXERCISES).filter((id) => series(id).length);
  if (!trained.includes(chartExercise)) chartExercise = trained[0];
  const week = state.history.filter((h) => monday(h.date).getTime() === monday(Date.now()).getTime()).length;
  return `<div class="stack">
    <h1>Progress</h1>
    <div class="stats">
      <div><strong>${week}/${state.settings.days.length}</strong><span class="muted small">this week</span></div>
      <div><strong>${streak()}</strong><span class="muted small">weeks in a row</span></div>
      <div><strong>${state.history.length}</strong><span class="muted small">workouts total</span></div>
    </div>
    <section class="panel stack">
      <h2>Best set per workout</h2>
      <select id="chart-pick" aria-label="Exercise">${trained.map((id) => `<option value="${id}" ${id === chartExercise ? 'selected' : ''}>${EXERCISES[id].name}</option>`).join('')}</select>
      ${chart(chartExercise)}
    </section>
    <section class="panel">
      <h2>History</h2>
      <ul class="list">${state.history.map((h, i) => ({ h, i })).reverse().map(({ h, i }) => `<li>
        <details><summary>${fmtDate(h.date)} · ${workoutOf(h.workout).name} <span class="muted small">${h.minutes} min</span></summary>
          ${Object.entries(h.log).map(([id, sets]) => `<p class="small"><b>${EXERCISES[id].name}</b> <span class="muted">${sets.map((s) => EXERCISES[id].type === 'weight' ? `${s.w} kg × ${s.r}` : `${s.r} ${unitOf(id)}`).join(', ')}</span></p>`).join('')}
          <button class="btn quiet" data-act="delete" data-i="${i}">Delete this workout</button>
        </details></li>`).join('')}</ul>
    </section>
  </div>`;
}

function viewSettings() {
  const { goal: g, days } = state.settings;
  return `<div class="stack">
    <h1>Settings</h1>
    <section class="panel stack"><h2>Your goal</h2>
      <div class="options three">${Object.entries(GOALS).map(([id, x]) => `<button class="option" data-act="goal" data-id="${id}" aria-pressed="${id === g}"><b>${x.name}</b><br><span class="muted small">${x.note}</span></button>`).join('')}</div>
      ${state.active ? '<p class="muted small">A change applies from your next workout.</p>' : ''}
    </section>
    <section class="panel stack"><h2>Training days</h2>
      <div class="picks">${DAYS.map((d, i) => `<button class="pick" data-act="day" data-i="${i}" aria-pressed="${days.includes(i)}">${d}</button>`).join('')}</div>
      <p class="muted small">Three days with a rest day between them is a good start.</p>
    </section>
    <section class="panel stack"><h2>Backup</h2>
      <p class="muted">Your workouts are saved only in this browser. Clearing its data deletes them, so save a backup now and then.</p>
      <div class="row wrap"><button class="btn" data-act="export">Save backup</button>
      <label class="btn file">Restore backup<input type="file" id="import" accept=".json,application/json"></label></div>
    </section>
  </div>`;
}

function render(top = false) {
  const views = { today: viewToday, plan: viewPlan, progress: viewProgress, settings: viewSettings };
  const chips = document.querySelector('.chips');
  const scroll = chips ? chips.scrollLeft : 0;
  $('view').innerHTML = tab === 'today' && summary ? viewSummary() : tab === 'today' && state.active ? viewWorkout() : views[tab]();
  for (const b of $('tabs').children) {
    if (b.dataset.tab === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    if (b.dataset.tab === 'today') b.textContent = state.active ? 'Workout' : 'Today';
  }
  const newChips = document.querySelector('.chips');
  if (newChips) {
    newChips.scrollLeft = scroll;
    const c = newChips.children[current];
    if (c.offsetLeft < newChips.scrollLeft || c.offsetLeft + c.offsetWidth > newChips.scrollLeft + newChips.clientWidth) newChips.scrollLeft = c.offsetLeft - 16;
  }
  if (top) { window.scrollTo(0, 0); $('view').focus({ preventScroll: true }); }
}

let toastTimer;
function toast(text) {
  $('toast').textContent = text;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 3200);
}

/* ---------- Rest timer ---------- */

function startRest(seconds) {
  rest = { end: Date.now() + seconds * 1000, total: seconds };
  tickRest();
}
function stopRest() { rest = null; $('rest').hidden = true; }

function tickRest() {
  if (!rest) return;
  const left = (rest.end - Date.now()) / 1000;
  if (left <= 0) {
    stopRest();
    beep();
    toast('Rest is over. Next set.');
    return;
  }
  const s = Math.ceil(left);
  $('rest').hidden = false;
  $('rest-time').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  $('rest-fill').style.transform = `scaleX(${Math.min(1, left / rest.total)})`;
}
setInterval(tickRest, 250);

function unlockAudio() {
  // Browsers only allow sound after a tap, so this runs when a set is ticked.
  try { audio = audio || new AudioContext(); audio.resume(); } catch { /* sound is optional */ }
}
function beep() {
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  if (!audio) return;
  for (const at of [0, 0.25]) {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at;
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.connect(g).connect(audio.destination);
    o.start(t); o.stop(t + 0.2);
  }
}

/* ---------- Actions ---------- */

function activeSets() { return state.active.log[workoutOf(state.active.workout).items[current]]; }

// Changing a set also changes the sets after it that are not done yet.
function setValue(i, field, value) {
  const sets = activeSets();
  const v = Math.round(num(value) * 100) / 100;
  sets.forEach((s, j) => {
    if (j !== i && (j < i || s.done)) return;
    s[field] = v;
    const input = document.querySelector(`input[data-field="${field}"][data-i="${j}"]`);
    if (input && !(j === i && input === document.activeElement)) input.value = v;
  });
  save();
}

const actions = {
  tab(d) { tab = d.tab; summary = null; render(true); },
  kind(d) {
    pickedKind = d.id; render();
    document.querySelector(`[data-act=kind][data-id=${d.id}]`).focus({ preventScroll: true });
  },
  start(d) { startWorkout(d.id); pickedKind = null; summary = null; tab = 'today'; render(true); },
  goto(d) { current = Number(d.i); render(true); },
  step(d) { const i = Number(d.i); setValue(i, d.field, activeSets()[i][d.field] + Number(d.by)); },
  check(d) {
    const i = Number(d.i);
    const s = activeSets()[i];
    const id = workoutOf(state.active.workout).items[current];
    if (!s.done && EXERCISES[id].type === 'weight' && !s.w) return toast('Enter the weight you lifted first.');
    if (!s.done && !s.r) return toast('Enter how many you did first.');
    s.done = !s.done;
    save();
    unlockAudio();
    const { total, done } = counts(state.active);
    if (s.done && done < total) startRest(goal().rest); else stopRest();
    render();
    document.querySelector(`.check[data-i="${i}"]`).focus({ preventScroll: true });
  },
  finish: finishWorkout,
  discard() {
    if (!confirm('Cancel this workout? The sets you ticked off will be lost.')) return;
    state.active = null; stopRest(); save(); render(true);
  },
  'close-summary'() { summary = null; render(true); },
  'rest-add'() { if (rest) { rest.end += 15000; rest.total += 15; tickRest(); } },
  'rest-skip': stopRest,
  goal(d) { state.settings.goal = d.id; save(); render(); },
  day(d) {
    const i = Number(d.i), days = state.settings.days;
    if (days.includes(i) && days.length === 1) return toast('Keep at least one training day.');
    state.settings.days = days.includes(i) ? days.filter((x) => x !== i) : [...days, i].sort();
    save(); render();
  },
  delete(d) {
    if (!confirm('Delete this workout from your history?')) return;
    state.history.splice(Number(d.i), 1); save(); render();
  },
  export() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'gym-backup.json' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
};

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (b && !b.disabled) actions[b.dataset.act](b.dataset);
});

document.addEventListener('input', (e) => {
  if (e.target.matches('.stepper input')) setValue(Number(e.target.dataset.i), e.target.dataset.field, e.target.value);
});

document.addEventListener('change', async (e) => {
  if (e.target.id === 'chart-pick') { chartExercise = e.target.value; render(); }
  if (e.target.id === 'import' && e.target.files[0]) {
    try {
      const data = JSON.parse(await e.target.files[0].text());
      if (!data || !Array.isArray(data.history)) throw new Error('not a backup');
      if (!confirm('Replace everything in the app with this backup?')) return render();
      state = clean(data); current = 0; stopRest(); save(); render(); toast('Backup restored.');
    } catch { render(); toast('That file is not a gym backup.'); }
  }
});

render();

/* ---------- Phone ---------- */

// Keeps the screen on during a workout, so the rest timer can be seen and heard.
let wakeLock = null;
async function keepAwake() {
  const want = !!state.active && document.visibilityState === 'visible';
  try {
    if (want && !wakeLock && navigator.wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!want && wakeLock) await wakeLock.release();
  } catch { /* not supported or battery saver is on */ }
}
document.addEventListener('visibilitychange', keepAwake);
document.addEventListener('click', keepAwake);

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
