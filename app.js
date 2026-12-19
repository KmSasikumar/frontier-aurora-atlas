"use strict";
const L = window.AuroraLogic;
const $ = (s) => document.querySelector(s);
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k, fallback) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fallback; } catch { return fallback; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};
let stops = store.get("aurora-atlas-itinerary-v1", []).filter(id => L.DESTINATIONS.some(d => d.id === id));
let modalId = null;

/* ---------- generative card art (SVG aurora over mountains) ---------- */
function artSVG(d, seed) {
  const stars = Array.from({ length: 26 }, (_, i) => {
    const x = (i * 137 + seed * 61) % 400, y = (i * 53 + seed * 29) % 90, r = (i % 3) * 0.7 + 0.8;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${0.35 + (i % 5) * 0.13}"/>`;
  }).join("");
  return `<svg viewBox="0 0 400 180" preserveAspectRatio="none" role="img" aria-label="Aurora over mountains at ${d.name}">
    <defs><linearGradient id="g-${d.id}-${seed}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#060b1e"/><stop offset="1" stop-color="${d.gradient[1]}"/></linearGradient>
    <linearGradient id="a-${d.id}-${seed}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${d.gradient[0]}" stop-opacity="0"/>
      <stop offset=".5" stop-color="${d.gradient[0]}" stop-opacity=".85"/>
      <stop offset="1" stop-color="${d.gradient[1]}" stop-opacity="0"/></linearGradient></defs>
    <rect width="400" height="180" fill="url(#g-${d.id}-${seed})"/>${stars}
    <path d="M0,${70 + seed % 20} C90,${20 + seed % 30} 200,${95} 400,${35 + seed % 25} L400,${75 + seed % 20} C220,${125} 100,${60} 0,${105} Z" fill="url(#a-${d.id}-${seed})"/>
    <path d="M0,180 L70,${118 + seed % 18} L150,160 L235,${105 + seed % 22} L320,155 L400,${120 + seed % 15} L400,180 Z" fill="#04081a"/>
    <path d="M0,180 L110,150 L230,172 L400,145 L400,180 Z" fill="#0a1430" opacity=".85"/></svg>`;
}

/* ---------- explorer ---------- */
function currentFilters() {
  return { query: $("#q").value, region: $("#region").value, season: $("#season").value, budget: $("#budget").value, sort: $("#sort").value };
}
function renderCards() {
  const list = L.filterDestinations(L.DESTINATIONS, currentFilters());
  $("#resultCount").textContent = list.length + (list.length === 1 ? " destination" : " destinations") + " match your filters.";
  $("#empty").hidden = list.length > 0;
  $("#cards").innerHTML = list.map((d, i) => `
    <article class="card">
      <div class="card-art">${artSVG(d, i + 3)}<span class="prob" title="Estimated clear-night aurora probability">${d.auroraProb}% aurora</span></div>
      <div class="card-body">
        <h3>${d.name}</h3>
        <p class="where">${d.country} · ${Math.abs(d.lat).toFixed(1)}°${d.lat >= 0 ? "N" : "S"}</p>
        <p class="tagline">${d.tagline}</p>
        <div class="meta"><span class="pill">${d.region}</span><span class="pill">${d.budget}</span>
        <span class="pill">$${d.costPerDay}/day</span><span class="pill">${d.idealDays} ideal days</span></div>
        <div class="card-actions">
          <button type="button" class="btn ghost" data-detail="${d.id}">Details</button>
          <button type="button" class="btn primary" data-add="${d.id}" ${stops.includes(d.id) ? "disabled" : ""}>${stops.includes(d.id) ? "✓ In itinerary" : "＋ Add to itinerary"}</button>
        </div>
      </div>
    </article>`).join("");
}
["q", "region", "season", "budget", "sort"].forEach(id => {
  $("#" + id).addEventListener("input", renderCards);
  $("#" + id).addEventListener("change", renderCards);
});
$("#filters").addEventListener("submit", e => e.preventDefault());
$("#cards").addEventListener("click", e => {
  const add = e.target.closest("[data-add]"), det = e.target.closest("[data-detail]");
  if (add) addToItinerary(add.dataset.add);
  if (det) openModal(det.dataset.detail);
});

/* ---------- modal ---------- */
function openModal(id) {
  const d = L.DESTINATIONS.find(x => x.id === id); if (!d) return;
  modalId = id;
  $("#modalArt").innerHTML = artSVG(d, 7);
  $("#modalTitle").textContent = d.name + ", " + d.country;
  $("#modalTag").textContent = d.tagline;
  $("#modalDesc").textContent = d.description;
  $("#modalProb").textContent = d.auroraProb + "%";
  $("#modalMeter").style.width = d.auroraProb + "%";
  $("#modalMonths").textContent = d.bestMonths.map(m => L.MONTHS[m - 1].slice(0, 3)).join(", ");
  $("#modalLat").textContent = Math.abs(d.lat).toFixed(1) + "°" + (d.lat >= 0 ? "N" : "S");
  $("#modalCost").textContent = "$" + d.costPerDay;
  $("#modalDays").textContent = d.idealDays;
  $("#modalHighlights").innerHTML = d.highlights.map(h => `<li>${h}</li>`).join("");
  const btn = $("#modalAdd");
  btn.disabled = stops.includes(id);
  btn.textContent = stops.includes(id) ? "✓ Already in your itinerary" : "＋ Add to itinerary";
  $("#modal").hidden = false;
  $("#modalClose").focus();
}
function closeModal() { $("#modal").hidden = true; modalId = null; }
$("#modalClose").addEventListener("click", closeModal);
$("#modal").addEventListener("click", e => { if (e.target.id === "modal") closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#modal").hidden) closeModal(); });
$("#modalAdd").addEventListener("click", () => { if (modalId) { addToItinerary(modalId); openModal(modalId); } });

/* ---------- itinerary (persisted) ---------- */
function addToItinerary(id) { stops = L.addStop(stops, id); saveStops(); }
function saveStops() { store.set("aurora-atlas-itinerary-v1", stops); renderStops(); renderCards(); }
function renderStops() {
  const byId = Object.fromEntries(L.DESTINATIONS.map(d => [d.id, d]));
  $("#navCount").textContent = stops.length;
  $("#itinEmpty").hidden = stops.length > 0;
  $("#stops").innerHTML = stops.map(id => { const d = byId[id]; return `
    <li class="stop"><div class="grow"><h3>${d.name}, ${d.country}</h3>
      <p>${d.idealDays} days · $${d.idealDays * d.costPerDay} est. · ${d.auroraProb}% aurora odds</p></div>
      <button type="button" class="icon-btn" data-move="-1" data-id="${id}" aria-label="Move ${d.name} up">↑</button>
      <button type="button" class="icon-btn" data-move="1" data-id="${id}" aria-label="Move ${d.name} down">↓</button>
      <button type="button" class="icon-btn" data-remove="${id}" aria-label="Remove ${d.name}">✕</button></li>`; }).join("");
  const t = L.itineraryTotals(stops);
  $("#tCount").textContent = t.count;
  $("#tDays").textContent = t.days;
  $("#tCost").textContent = "$" + t.cost.toLocaleString("en-US");
  $("#tChance").textContent = t.atLeastOne + "%";
}
$("#stops").addEventListener("click", e => {
  const mv = e.target.closest("[data-move]"), rm = e.target.closest("[data-remove]");
  if (mv) { stops = L.moveStop(stops, mv.dataset.id, Number(mv.dataset.move)); saveStops(); }
  if (rm) { stops = L.removeStop(stops, rm.dataset.remove); saveStops(); }
});
$("#clearStops").addEventListener("click", () => { stops = []; saveStops(); });

/* ---------- calculator ---------- */
function renderCalc() {
  const month = Number($("#month").value), lat = Number($("#lat").value), cloud = Number($("#cloud").value);
  const r = L.auroraProbability({ month, latitude: lat, cloudCover: cloud });
  $("#monthOut").textContent = r.monthName;
  $("#latOut").textContent = Math.abs(lat) + "°" + (lat >= 0 ? "N" : "S");
  $("#cloudOut").textContent = cloud + "%";
  $("#scoreNum").textContent = r.score;
  $("#ring").style.setProperty("--p", r.score);
  $("#ring").setAttribute("aria-label", "Aurora probability score " + r.score + " out of 100");
  $("#scoreLabel").textContent = r.label;
  $("#factors").innerHTML = r.factors.map(f => `
    <li><div class="f-head"><span>${f.name}</span><span>${f.points} / ${f.max}</span></div>
    <div class="f-bar"><i style="width:${Math.round(f.points / f.max * 100)}%"></i></div>
    <div class="f-note">${f.note}</div></li>`).join("");
}
["month", "lat", "cloud"].forEach(id => $("#" + id).addEventListener("input", renderCalc));
document.querySelectorAll("[data-preset]").forEach(b => b.addEventListener("click", () => {
  const [m, la, c] = b.dataset.preset.split(",").map(Number);
  $("#month").value = m; $("#lat").value = la; $("#cloud").value = c; renderCalc();
}));

/* ---------- packing (persisted) ---------- */
const PACKING = [
  "Merino base layers (top + bottom)", "Insulated down / synthetic parka",
  "Waterproof insulated boots, rated −30 °C", "Balaclava + warm hat + neck gaiter",
  "Liner gloves + expedition mittens", "Hand & toe warmers (several pairs)",
  "Headlamp with red-light mode", "Tripod + spare camera batteries (kept warm)",
  "Thermos for hot drinks", "Power bank (cold drains batteries fast)",
  "Lip balm, moisturiser & sunscreen", "Offline maps + aurora forecast app",
];
let packed = store.get("aurora-atlas-packing-v1", []);
function renderPacking() {
  $("#packList").innerHTML = PACKING.map((item, i) => `
    <li class="${packed.includes(item) ? "done" : ""}">
      <label><input type="checkbox" data-pack="${i}" ${packed.includes(item) ? "checked" : ""}><span>${item}</span></label></li>`).join("");
  const pct = L.packingProgress(PACKING, packed);
  $("#packBar").style.width = pct + "%";
  $("#packPct").textContent = pct + "% packed" + (pct === 100 ? " — see you under the lights ✦" : "");
  $("#packBarWrap").setAttribute("aria-valuenow", pct);
}
$("#packList").addEventListener("change", e => {
  const item = PACKING[Number(e.target.dataset.pack)];
  packed = e.target.checked ? packed.concat(item) : packed.filter(p => p !== item);
  store.set("aurora-atlas-packing-v1", packed); renderPacking();
});

/* ---------- counters + reveal ---------- */
function animateCounters() {
  document.querySelectorAll(".counter").forEach(el => {
    const target = Number(el.dataset.target);
    if (reduced) { el.textContent = target; return; }
    const t0 = performance.now();
    (function tick(t) {
      const p = Math.min(1, (t - t0) / 1400);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  });
}
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

/* ---------- hero canvas: stars + aurora ribbons ---------- */
(function sky() {
  const cv = $("#sky"), ctx = cv.getContext("2d");
  let W, H, stars = [], t = 0;
  function resize() {
    W = cv.width = cv.offsetWidth * devicePixelRatio;
    H = cv.height = cv.offsetHeight * devicePixelRatio;
    stars = Array.from({ length: 220 }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.85, r: Math.random() * 1.6 + 0.3, p: Math.random() * Math.PI * 2 }));
  }
  function ribbon(baseY, amp, hue, alpha, speed) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 14) {
      const y = baseY + Math.sin(x / (W * 0.22) + t * speed) * amp + Math.sin(x / (W * 0.07) - t * speed * 1.7) * amp * 0.35;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    for (let x = W; x >= 0; x -= 14) {
      const y = baseY + H * 0.16 + Math.sin(x / (W * 0.22) + t * speed) * amp;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    const g = ctx.createLinearGradient(0, baseY - amp, 0, baseY + H * 0.18);
    g.addColorStop(0, `hsla(${hue},90%,65%,${alpha})`);
    g.addColorStop(1, `hsla(${hue + 60},90%,60%,0)`);
    ctx.fillStyle = g; ctx.fill();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#030612"); bg.addColorStop(0.6, "#081230"); bg.addColorStop(1, "#0a1128");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    for (const s of stars) {
      ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.8 + s.p));
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * devicePixelRatio, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ribbon(H * 0.20, H * 0.05, 160, 0.5, 0.35);
    ribbon(H * 0.30, H * 0.07, 190, 0.35, 0.22);
    ribbon(H * 0.13, H * 0.04, 275, 0.3, 0.28);
    // mountain silhouette
    ctx.fillStyle = "#04081a"; ctx.beginPath(); ctx.moveTo(0, H);
    const peaks = [0.86, 0.74, 0.84, 0.70, 0.82, 0.76, 0.88];
    peaks.forEach((p, i) => ctx.lineTo(W * i / (peaks.length - 1), H * p));
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  }
  resize(); draw();
  if (!reduced) (function loop() { t += 0.016; draw(); requestAnimationFrame(loop); })();
  addEventListener("resize", () => { resize(); draw(); });
})();

renderCards(); renderStops(); renderCalc(); renderPacking(); animateCounters();
