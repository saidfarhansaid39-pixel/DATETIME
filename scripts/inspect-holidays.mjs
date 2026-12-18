import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

// Get Nager.Date covered countries
const raw = JSON.parse(fs.readFileSync(path.join(root, "src/data/holidays-raw.json"), "utf8"));
const nagerCodes = [...new Set(raw.map(h => h.countryCode))].sort();
console.log("Nager.Date covers", nagerCodes.length, "countries");

// Get all countries from countries.ts (just extract codes via regex)
const countriesSrc = fs.readFileSync(path.join(root, "src/data/countries.ts"), "utf8");
const codeMatches = countriesSrc.matchAll(/code:\s*"([A-Z]{2})"/g);
const allCodes = [...codeMatches].map(m => m[1]).sort();
console.log("Total countries:", allCodes.length);

// Find missing
const nagerSet = new Set(nagerCodes);
const missing = allCodes.filter(c => !nagerSet.has(c));
console.log("Missing countries:", missing.length);
console.log("Missing codes:", JSON.stringify(missing));

fs.writeFileSync(path.join(root, "tmp-missing-codes.json"), JSON.stringify(missing));
