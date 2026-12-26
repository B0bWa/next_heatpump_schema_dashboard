import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const dist = readFileSync(new URL("../dist/next-heatpump-schema.js", import.meta.url), "utf8");
const registered = new Map();
const window = {};
const element = () => ({ style: {}, children: [], appendChild(c) { this.children.push(c); } });
runInNewContext(dist, {
  window,
  document: { createElement: element },
  HTMLElement: class { attachShadow() { return (this.shadowRoot = element()); } },
  customElements: { get: (n) => registered.get(n), define: (n, c) => registered.set(n, c) },
});
const Card = registered.get("next-heatpump-schema-card");
const Dashboard = registered.get("ll-strategy-dashboard-next-heatpump-schema");
const plain = (x) => JSON.parse(JSON.stringify(x));

const hassWith = (...ids) => ({
  states: Object.fromEntries(ids.map((id) => [id, { attributes: { values: { comp_hz: 42, t7: 35 } } }])),
  entities: Object.fromEntries(ids.map((id, i) => [id, { entity_id: id, platform: "next_heatpump_homey", device_id: `d${i}` }])),
  devices: Object.fromEntries(ids.map((id, i) => [`d${i}`, { name: `Pomp ${i}` }])),
});

test("registreert kaart en dashboard, en laat de kaart van de integratie met rust", () => {
  assert.deepEqual([...registered.keys()].sort(), ["ll-strategy-dashboard-next-heatpump-schema", "next-heatpump-schema-card"]);
  assert.equal(window.customStrategies[0].type, "next-heatpump-schema");
  assert.equal(window.NextHomeySchema, undefined);
});

test("dashboard vindt een hernoemde sensor en negeert andere entiteiten", async () => {
  const hass = hassWith("sensor.mijn_schema");
  hass.entities["sensor.ander"] = { entity_id: "sensor.ander", platform: "mqtt" };
  hass.states["sensor.ander"] = { attributes: { values: { comp_hz: 1 } } };
  const { views } = await Dashboard.generate({}, hass);
  assert.deepEqual(plain(views.map((v) => v.cards[0])), [{ type: "custom:next-heatpump-schema-card", entity: "sensor.mijn_schema" }]);
});

test("twee pompen krijgen elk een tabblad", async () => {
  const { views } = await Dashboard.generate({}, hassWith("sensor.a_process_schema", "sensor.b_process_schema"));
  assert.deepEqual(plain(views.map((v) => [v.title, v.path])), [["Pomp 0", "schema"], ["Pomp 1", "schema-2"]]);
});

test("kaart toont uitleg zonder sensor en herstelt zodra die er is", () => {
  const card = new Card();
  card.setConfig({});
  card.hass = { states: {}, entities: {} };
  assert.match(card._body.textContent, /niet gevonden/);
  card.hass = hassWith("sensor.next_homey_process_schema");
  assert.match(card._body.innerHTML, /42/);
});

test("ventilator staat in Hz met het toerental erbij, en leeg zonder meting", () => {
  const draw = (fan) => {
    const hass = hassWith("sensor.next_homey_process_schema");
    hass.states["sensor.next_homey_process_schema"].attributes.values.fan = fan;
    const card = new Card();
    card.setConfig({});
    card.hass = hass;
    return card._body.innerHTML;
  };
  assert.match(draw(34), /ventilator 34 Hz/);
  assert.match(draw(34), />510 rpm</);
  assert.match(draw(0), />0 rpm</);
  assert.doesNotMatch(draw(null), /rpm/);
});
