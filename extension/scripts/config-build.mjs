import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const API_BASE = process.env.API_BASE || "http://localhost:8000";

const js = `// Auto-generated. Do not edit.
window.__NOTE_CLEANER__ = window.__NOTE_CLEANER__ || {};
window.__NOTE_CLEANER__.API_BASE = ${JSON.stringify(API_BASE)};
`;

fs.writeFileSync("config.js", js, "utf8");
console.log("Wrote config.js with API_BASE =", API_BASE);