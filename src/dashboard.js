// Kaart "custom:next-heatpump-schema-card" en dashboard "custom:next-heatpump-schema".
// NextSchema (de tekening) komt uit src/next-homey-schema.js, zie tools/build.mjs.
const INTEGRATION = "next_heatpump_homey";
const DEFAULT_ENTITY = "sensor.next_homey_process_schema";
const CARD_TYPE = "next-heatpump-schema-card";
const DASHBOARD_TYPE = "next-heatpump-schema";
const DOCS = "https://github.com/B0bWa/next_heatpump_schema_dashboard";

// Zoek de schemasensor(en) van de integratie, ook als de entiteit-ID is hernoemd.
function findSchemaEntities(hass) {
  return Object.values(hass.entities || {})
    .filter((e) => e.platform === INTEGRATION && e.entity_id.startsWith("sensor."))
    .map((e) => e.entity_id)
    .filter((id) => {
      const values = hass.states[id]?.attributes?.values;
      return id.includes("process_schema") || (values && typeof values === "object" && "comp_hz" in values);
    })
    .sort();
}

class NextHeatpumpSchemaCard extends HTMLElement {
  setConfig(config) {
    this._config = { ...(config || {}) };
    if (this._hass) this.hass = this._hass;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    if (!this._body) {
      const card = document.createElement("ha-card");
      this._body = document.createElement("div");
      this._body.style.padding = "12px";
      card.appendChild(this._body);
      this.attachShadow({ mode: "open" }).appendChild(card);
    }
    if (!this._config.entity && (!this._found || !hass.states[this._found])) this._found = findSchemaEntities(hass)[0];
    const entity = this._config.entity || this._found || DEFAULT_ENTITY;
    const state = hass.states[entity];
    if (state) {
      NextSchema.render(this._body, state.attributes.values);
      return;
    }
    this._body.__nhKey = null;
    this._body.textContent = `Entiteit ${entity} niet gevonden. Installeer de integratie Next Heatpump (Homey-port), versie 0.12 of nieuwer, en controleer of de pomp is gekoppeld.`;
  }

  getCardSize() { return 16; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  static getStubConfig() { return {}; }
  static getConfigForm() {
    return {
      schema: [{ name: "entity", selector: { entity: { filter: { integration: INTEGRATION, domain: "sensor" } } } }],
      computeLabel: () => "Schemasensor (leeg = automatisch zoeken)",
    };
  }
}

class NextHeatpumpSchemaDashboard extends HTMLElement {
  static noEditor = true;
  static registryDependencies = ["entities", "devices"];
  static getCreateSuggestions() { return { title: "Next warmtepomp schema", icon: "mdi:sitemap-outline" }; }

  static async generate(config, hass) {
    const found = config.entity ? [config.entity] : findSchemaEntities(hass);
    // Niets gevonden (bijv. tijdens het opstarten): de kaart zoekt zelf verder en toont anders uitleg.
    const entities = found.length ? found : [null];
    return {
      title: config.title || "Next warmtepomp schema",
      views: entities.map((entity, i) => {
        const device = hass.devices?.[hass.entities?.[entity]?.device_id];
        const name = device?.name_by_user || device?.name || `Warmtepomp ${i + 1}`;
        return {
          title: entities.length > 1 ? name : "Schema",
          path: i ? `schema-${i + 1}` : "schema",
          icon: "mdi:sitemap-outline",
          type: "panel",
          cards: [{ type: `custom:${CARD_TYPE}`, ...(entity ? { entity } : {}) }],
        };
      }),
    };
  }
}

const strategyTag = `ll-strategy-dashboard-${DASHBOARD_TYPE}`;
if (!customElements.get(CARD_TYPE)) {
  customElements.define(CARD_TYPE, NextHeatpumpSchemaCard);
  (window.customCards ||= []).push({
    type: CARD_TYPE,
    name: "Next warmtepomp schema",
    description: "Koudemiddelkring, verwarmingscircuit, energiebalans en stooklijn van de Next R290-warmtepomp",
    documentationURL: DOCS,
  });
}
if (!customElements.get(strategyTag)) {
  customElements.define(strategyTag, NextHeatpumpSchemaDashboard);
  (window.customStrategies ||= []).push({
    type: DASHBOARD_TYPE,
    strategyType: "dashboard",
    name: "Next warmtepomp schema",
    description: "Processchema van je Next R290-warmtepomp, gekoppeld aan de integratie Next Heatpump (Homey-port)",
    documentationURL: DOCS,
  });
}
