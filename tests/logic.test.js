const { test } = require("node:test");
const assert = require("node:assert/strict");
const L = require("../logic.js");

test("destinations dataset is sane", () => {
  assert.ok(L.DESTINATIONS.length >= 8);
  const ids = new Set(L.DESTINATIONS.map(d => d.id));
  assert.equal(ids.size, L.DESTINATIONS.length);
  for (const d of L.DESTINATIONS) {
    assert.ok(d.auroraProb >= 0 && d.auroraProb <= 100, d.id);
    assert.ok(d.costPerDay > 0 && d.idealDays > 0, d.id);
    assert.ok(d.bestMonths.every(m => m >= 1 && m <= 12), d.id);
  }
});

test("filter by region, budget, season and search", () => {
  assert.ok(L.filterDestinations(L.DESTINATIONS, { region: "Europe" }).every(d => d.region === "Europe"));
  assert.ok(L.filterDestinations(L.DESTINATIONS, { budget: "Budget" }).every(d => d.budget === "Budget"));
  assert.ok(L.filterDestinations(L.DESTINATIONS, { season: "Winter" }).every(d => d.seasons.includes("Winter")));
  const hit = L.filterDestinations(L.DESTINATIONS, { query: "igloo" });
  assert.deepEqual(hit.map(d => d.id), ["rovaniemi"]);
  assert.equal(L.filterDestinations(L.DESTINATIONS, { query: "zzzz" }).length, 0);
});

test("sorting: probability desc, cost asc", () => {
  const p = L.filterDestinations(L.DESTINATIONS, { sort: "probability" });
  assert.ok(p[0].auroraProb >= p[p.length - 1].auroraProb);
  const c = L.filterDestinations(L.DESTINATIONS, { sort: "costAsc" });
  assert.ok(c[0].costPerDay <= c[c.length - 1].costPerDay);
});

test("probability: Arctic winter clear >> tropics summer cloudy", () => {
  const great = L.auroraProbability({ month: 1, latitude: 69, cloudCover: 5 });
  const poor = L.auroraProbability({ month: 6, latitude: 13, cloudCover: 90 });
  assert.ok(great.score >= 75, "great=" + great.score);
  assert.ok(poor.score <= 20, "poor=" + poor.score);
  assert.ok(great.score > poor.score);
  assert.equal(great.factors.length, 3);
  assert.match(great.label, /Excellent|Good/);
});

test("probability: southern hemisphere peaks in June/July", () => {
  const winter = L.auroraProbability({ month: 7, latitude: -47, cloudCover: 10 });
  const summer = L.auroraProbability({ month: 1, latitude: -47, cloudCover: 10 });
  assert.ok(winter.score > summer.score);
});

test("probability: more cloud never helps; score clamped 0..100", () => {
  const clear = L.auroraProbability({ month: 12, latitude: 67, cloudCover: 0 });
  const cloudy = L.auroraProbability({ month: 12, latitude: 67, cloudCover: 100 });
  assert.ok(clear.score > cloudy.score);
  for (const lat of [-90, -47, 0, 67, 90])
    for (let m = 1; m <= 12; m++) {
      const s = L.auroraProbability({ month: m, latitude: lat, cloudCover: 50 }).score;
      assert.ok(s >= 0 && s <= 100);
    }
});

test("itinerary add/remove/move are pure and deduped", () => {
  let s = [];
  s = L.addStop(s, "tromso"); s = L.addStop(s, "tromso"); s = L.addStop(s, "abisko");
  assert.deepEqual(s, ["tromso", "abisko"]);
  assert.deepEqual(L.moveStop(s, "abisko", -1), ["abisko", "tromso"]);
  assert.deepEqual(L.moveStop(s, "tromso", -1), ["tromso", "abisko"]); // edge: no-op
  assert.deepEqual(L.removeStop(s, "tromso"), ["abisko"]);
  assert.deepEqual(s, ["tromso", "abisko"]); // original untouched
});

test("itinerary totals: days, cost, at-least-one probability", () => {
  const t = L.itineraryTotals(["tromso", "abisko", "not-a-place"]);
  assert.equal(t.count, 2);
  assert.equal(t.days, 4 + 3);
  assert.equal(t.cost, 4 * 210 + 3 * 110);
  assert.ok(t.atLeastOne > 92 && t.atLeastOne <= 100);
  assert.deepEqual(L.itineraryTotals([]), { count: 0, days: 0, cost: 0, avgProb: 0, atLeastOne: 0 });
});

test("packing progress", () => {
  assert.equal(L.packingProgress(["a", "b", "c", "d"], ["a", "c"]), 50);
  assert.equal(L.packingProgress([], []), 0);
  assert.equal(L.packingProgress(["a"], ["a", "ghost"]), 100);
});
