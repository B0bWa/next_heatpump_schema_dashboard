# Next Heatpump Schema Dashboard

Processchema van de Next/SolarEast R290-warmtepomp als kant-en-klaar dashboard en als losse kaart voor Home Assistant. Hoort bij de integratie [Next Heatpump (Homey-port)](https://github.com/B0bWa/next_heatpump_homey).

![Processchema met voorbeeldwaarden](images/schema.png)

Je ziet de koudemiddelkring, het verwarmingscircuit, de kerncijfers, de energiebalans, de stooklijn met het werkpunt en de bedrijfsstatus. Het schema is alleen om te lezen en stuurt niets naar de pomp.

## Nodig

- De integratie [next_heatpump_homey](https://github.com/B0bWa/next_heatpump_homey) versie 0.12 of nieuwer. Het schema leest de sensor *Process Schema* van die integratie. Met de oudere integratie `next_heatpump` werkt het niet.
- Home Assistant 2024.7 of nieuwer. Het dashboard kiezen uit de lijst *Community-dashboards* kan vanaf 2026.5.

## Installatie

### Via HACS

1. Open HACS, kies de drie puntjes en dan **Aangepaste repositories**.
2. Voeg `https://github.com/B0bWa/next_heatpump_schema_dashboard` toe met type **Dashboard**.
3. Zoek *Next Heatpump Schema Dashboard* en download het.
4. Ververs de browser met Ctrl+F5. In de app: sluit de app helemaal en open hem opnieuw.

Vanaf Home Assistant 2026.11 gaat dit op dezelfde manier via **Instellingen → Marketplace**.

### Handmatig

1. Zet `dist/next-heatpump-schema.js` in `/config/www/`.
2. Voeg onder **Instellingen → Dashboards → Bronnen** de URL `/local/next-heatpump-schema.js` toe als **JavaScript-module** en ververs de browser.

## Dashboard toevoegen

Kies **Instellingen → Dashboards → Dashboard toevoegen → Community-dashboards → Next warmtepomp schema**. Het dashboard zoekt de schemasensor zelf op, ook als je de entiteit-ID hebt gewijzigd. Bij meerdere pompen krijgt elke pomp een tabblad.

Staat het niet in de lijst, maak dan een leeg dashboard, open de **Ruwe configuratie-editor** en vervang alles door:

```yaml
strategy:
  type: custom:next-heatpump-schema
```

## Losse kaart

Op een eigen dashboard: **Kaart toevoegen → Next warmtepomp schema**, of in YAML:

```yaml
type: custom:next-heatpump-schema-card
```

| Optie | Betekenis | Standaard |
|---|---|---|
| `entity` | De schemasensor van de integratie | wordt automatisch gezocht |

De integratie levert zelf ook een kaart mee, `custom:next-homey-schema-card`. Die blijft gewoon werken; de twee zitten elkaar niet in de weg.

## Ontwikkelen

De tekening in `src/next-homey-schema.js` is een ongewijzigde kopie van `custom_components/next_heatpump_homey/frontend/next-homey-schema.js`. Pas haar in de integratie aan en kopieer het bestand hierheen. Verhoog daarna de versie in `package.json` en draai:

```bash
npm run build
npm test
```

## Dank

De integratie bouwt voort op het werk van [HHI](https://github.com/hhi). De opzet als installeerbaar dashboard volgt het voorbeeld van [org.hhi.ha-adlar-heatpump-card](https://github.com/hhi/org.hhi.ha-adlar-heatpump-card). Dit project is niet van HHI en wordt niet door HHI ondersteund.

## Licentie

MIT, zie [LICENSE](LICENSE).
