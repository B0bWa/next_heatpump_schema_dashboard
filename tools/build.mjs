// node tools/build.mjs          maakt dist/next-heatpump-schema.js
// node tools/build.mjs --check  controleert of dist actueel is
import { readFileSync, writeFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const { version } = JSON.parse(read("package.json"));

// De tekening krijgt een eigen, leeg "window". Zo registreert zij haar eigen kaart niet
// en botst zij niet met de kopie die de integratie zelf laadt.
const out = `/* Next warmtepomp schema ${version} | gemaakt met tools/build.mjs, niet hier wijzigen */
(() => {
const NextSchema = ((window) => {
${read("src/next-homey-schema.js")}
return window.NextHomeySchema;
})({});

${read("src/dashboard.js")}
})();
`;

const target = "dist/next-heatpump-schema.js";
if (process.argv.includes("--check")) {
  if (read(target) !== out) {
    console.error(`${target} is niet actueel: draai "npm run build".`);
    process.exit(1);
  }
} else {
  writeFileSync(new URL(`../${target}`, import.meta.url), out);
}
