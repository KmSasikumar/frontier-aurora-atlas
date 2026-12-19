/* Aurora Atlas — pure logic. Works in browser (window.AuroraLogic) and Node (module.exports). */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.AuroraLogic = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const DESTINATIONS = [
    { id:"tromso", name:"Tromsø", country:"Norway", region:"Europe", lat:69.6, budget:"Premium", costPerDay:210, auroraProb:92, idealDays:4, bestMonths:[9,10,11,12,1,2,3], seasons:["Autumn","Winter","Spring"], gradient:["#0f766e","#7c3aed"], tagline:"The Arctic capital under the oval", description:"I put Tromsø first because it sits right under the auroral oval — on a clear winter night the lights are not a maybe, they are the plan. Fjord cruises, husky sleds and a walkable old town fill the daylight hours.", highlights:["Auroral oval overhead","Fjord & whale cruises","Arctic Cathedral","Husky sledding"] },
    { id:"reykjavik", name:"Reykjavík & South Coast", country:"Iceland", region:"Europe", lat:64.1, budget:"Premium", costPerDay:230, auroraProb:84, idealDays:5, bestMonths:[9,10,11,12,1,2,3,4], seasons:["Autumn","Winter","Spring"], gradient:["#0369a1","#14b8a6"], tagline:"Waterfalls by day, aurora by night", description:"Iceland pairs the northern lights with black beaches, glacier lagoons and geothermal lagoons. I would base in Reykjavík and chase clear skies along the South Coast.", highlights:["Golden Circle","Glacier lagoon","Geothermal lagoons","Black-sand beaches"] },
    { id:"fairbanks", name:"Fairbanks", country:"Alaska, USA", region:"North America", lat:64.8, budget:"Mid", costPerDay:160, auroraProb:90, idealDays:4, bestMonths:[8,9,10,11,12,1,2,3,4], seasons:["Autumn","Winter","Spring"], gradient:["#1d4ed8","#06b6d4"], tagline:"Clear interior skies, long season", description:"Fairbanks is dry, inland and famously clear — exactly what aurora hunting wants. The season runs from late August to April, the longest window on this list.", highlights:["Longest viewing season","Chena Hot Springs","Dry, clear skies","Aurora forecast centre"] },
    { id:"yellowknife", name:"Yellowknife", country:"Canada", region:"North America", lat:62.5, budget:"Mid", costPerDay:175, auroraProb:93, idealDays:3, bestMonths:[11,12,1,2,3,4], seasons:["Winter","Spring"], gradient:["#065f46","#84cc16"], tagline:"Statistically one of the best bets on Earth", description:"Yellowknife's flat terrain and low cloud cover give it one of the highest clear-night rates anywhere. Three nights here is a genuinely strong bet.", highlights:["Very low cloud cover","Aurora Village teepees","Great Slave Lake","Ice-road season"] },
    { id:"rovaniemi", name:"Rovaniemi, Lapland", country:"Finland", region:"Europe", lat:66.5, budget:"Mid", costPerDay:150, auroraProb:82, idealDays:4, bestMonths:[9,10,11,12,1,2,3], seasons:["Autumn","Winter","Spring"], gradient:["#7c2d12","#db2777"], tagline:"Glass igloos on the Arctic Circle", description:"Lapland is where I would send anyone who wants comfort with their cold: glass-roof cabins, saunas, reindeer farms and the Arctic Circle line itself.", highlights:["Glass-roof cabins","Arctic Circle line","Sauna culture","Reindeer & husky farms"] },
    { id:"abisko", name:"Abisko", country:"Sweden", region:"Europe", lat:68.3, budget:"Budget", costPerDay:110, auroraProb:89, idealDays:3, bestMonths:[9,10,11,12,1,2,3], seasons:["Autumn","Winter","Spring"], gradient:["#0e7490","#6366f1"], tagline:"The famous 'blue hole' of clear sky", description:"Abisko sits in a rain shadow locals call the blue hole — clear sky when everywhere around is clouded. The Aurora Sky Station chairlift is the classic viewpoint.", highlights:["'Blue hole' clear skies","Aurora Sky Station","National park trails","Budget-friendly"] },
    { id:"svalbard", name:"Longyearbyen, Svalbard", country:"Norway", region:"Arctic", lat:78.2, budget:"Premium", costPerDay:260, auroraProb:78, idealDays:4, bestMonths:[11,12,1,2], seasons:["Winter"], gradient:["#312e81","#0ea5e9"], tagline:"Polar night: aurora at lunchtime", description:"In polar night the sun never rises, so aurora can appear at midday — daytime aurora is a Svalbard speciality. Remote, stark and unforgettable.", highlights:["Daytime aurora","Polar night","Glacier valleys","Northernmost town"] },
    { id:"tasmania", name:"Cradle Mountain, Tasmania", country:"Australia", region:"Oceania", lat:-41.7, budget:"Budget", costPerDay:120, auroraProb:55, idealDays:3, bestMonths:[3,4,5,6,7,8,9], seasons:["Autumn","Winter","Spring"], gradient:["#831843","#f59e0b"], tagline:"Aurora australis over alpine lakes", description:"The southern lights are rarer and moodier — deep reds over Dove Lake when a geomagnetic storm rolls in. Best during southern winter, March to September.", highlights:["Aurora australis","Dove Lake reflections","Dark-sky reserve","Alpine hiking"] },
    { id:"stewart", name:"Stewart Island / Rakiura", country:"New Zealand", region:"Oceania", lat:-46.9, budget:"Mid", costPerDay:140, auroraProb:62, idealDays:3, bestMonths:[3,4,5,6,7,8,9,10], seasons:["Autumn","Winter","Spring"], gradient:["#134e4a","#a3e635"], tagline:"An island that is an official dark-sky sanctuary", description:"Rakiura means 'glowing skies' — the whole island is an International Dark Sky Sanctuary. Kiwi spotting by torchlight, aurora overhead after.", highlights:["Dark Sky Sanctuary","Wild kiwi spotting","Southernmost NZ","Pristine beaches"] },
  ];

  const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  function filterDestinations(list, opts) {
    const o = Object.assign({ query:"", region:"All", season:"All", budget:"All", sort:"probability" }, opts || {});
    const q = String(o.query).trim().toLowerCase();
    let out = list.filter(d =>
      (o.region === "All" || d.region === o.region) &&
      (o.season === "All" || d.seasons.includes(o.season)) &&
      (o.budget === "All" || d.budget === o.budget) &&
      (!q || (d.name + " " + d.country + " " + d.tagline + " " + d.highlights.join(" ")).toLowerCase().includes(q))
    );
    const by = {
      probability: (a,b) => b.auroraProb - a.auroraProb,
      costAsc: (a,b) => a.costPerDay - b.costPerDay,
      costDesc: (a,b) => b.costPerDay - a.costPerDay,
      name: (a,b) => a.name.localeCompare(b.name),
      latitude: (a,b) => Math.abs(b.lat) - Math.abs(a.lat),
    };
    return out.sort(by[o.sort] || by.probability);
  }

  /* Deterministic, explainable aurora score 0..100.
     month 1-12, latitude -90..90, cloudCover 0..100 (%). */
  function auroraProbability(input) {
    const month = Math.min(12, Math.max(1, Math.round(input.month)));
    const lat = Math.min(90, Math.max(-90, Number(input.latitude) || 0));
    const cloud = Math.min(100, Math.max(0, Number(input.cloudCover) || 0));
    const absLat = Math.abs(lat);
    // Auroral oval peaks near |lat| ~ 67; falls off either side.
    const oval = Math.max(0, 55 - Math.abs(absLat - 67) * 2.4);
    // Darkness: northern winter peaks Dec-Jan, southern peaks Jun-Jul.
    const peak = lat >= 0 ? 0 : 6; // month offset of darkest month (Jan=0 / Jul=6)
    const distFromPeak = Math.min(Math.abs((month - 1) - peak), 12 - Math.abs((month - 1) - peak));
    const darkness = Math.max(0, 30 - distFromPeak * 7.5);
    const clear = (100 - cloud) * 0.15;
    const score = Math.round(Math.min(100, Math.max(0, oval + darkness + clear)));
    const label = score >= 75 ? "Excellent — book the trip" : score >= 55 ? "Good — strong chance" :
                  score >= 35 ? "Fair — possible on active nights" : score >= 15 ? "Low — needs a geomagnetic storm" : "Very low — wrong place or season";
    const factors = [
      { name:"Latitude vs auroral oval", points:Math.round(oval), max:55, note: absLat >= 60 && absLat <= 72 ? "You are under/near the auroral oval (~67°)." : absLat > 72 ? "Poleward of the oval — aurora is often to your south." : "Equatorward of the oval — aurora needs strong solar activity." },
      { name:"Seasonal darkness", points:Math.round(darkness), max:30, note: darkness >= 22 ? "Deep-night season at this latitude." : darkness >= 8 ? "Shoulder season — usable dark hours." : "Too much daylight/twilight this month." },
      { name:"Clear sky", points:Math.round(clear), max:15, note: cloud <= 20 ? "Mostly clear — ideal." : cloud <= 60 ? "Broken cloud — gaps may be enough." : "Heavy cloud hides even strong aurora." },
    ];
    return { score, label, factors, monthName: MONTHS[month - 1] };
  }

  function addStop(stops, id) { return stops.includes(id) ? stops.slice() : stops.concat(id); }
  function removeStop(stops, id) { return stops.filter(s => s !== id); }
  function moveStop(stops, id, dir) {
    const i = stops.indexOf(id), j = i + dir;
    if (i < 0 || j < 0 || j >= stops.length) return stops.slice();
    const out = stops.slice(); [out[i], out[j]] = [out[j], out[i]]; return out;
  }

  function itineraryTotals(stops, list) {
    const byId = Object.fromEntries((list || DESTINATIONS).map(d => [d.id, d]));
    const valid = stops.filter(id => byId[id]);
    const days = valid.reduce((s, id) => s + byId[id].idealDays, 0);
    const cost = valid.reduce((s, id) => s + byId[id].idealDays * byId[id].costPerDay, 0);
    const avgProb = valid.length ? Math.round(valid.reduce((s, id) => s + byId[id].auroraProb, 0) / valid.length) : 0;
    // Chance of at least one clear aurora night, treating stops as independent.
    const atLeastOne = valid.length ? Math.round((1 - valid.reduce((p, id) => p * (1 - byId[id].auroraProb / 100), 1)) * 100) : 0;
    return { count: valid.length, days, cost, avgProb, atLeastOne };
  }

  function packingProgress(items, checked) {
    if (!items.length) return 0;
    const done = items.filter(i => checked.includes(i)).length;
    return Math.round((done / items.length) * 100);
  }

  return { DESTINATIONS, MONTHS, filterDestinations, auroraProbability, addStop, removeStop, moveStop, itineraryTotals, packingProgress };
});
