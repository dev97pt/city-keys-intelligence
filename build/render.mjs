// Started by publicPages.ts in its own process: node render.mjs <server bundle> <result file>.
// Reads a list of page requests as JSON and writes the rendered pages.
import fs from "node:fs";
import { pathToFileURL } from "node:url";

const { render } = await import(pathToFileURL(process.argv[2]).href);
const pages = [];
for (const request of JSON.parse(fs.readFileSync(0, "utf8"))) pages.push(await render(request));
fs.writeFileSync(process.argv[3], JSON.stringify(pages));
process.exit(0);
