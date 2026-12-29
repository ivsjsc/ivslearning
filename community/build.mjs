import { build } from "esbuild";
import fs from "node:fs";
import data from "./content.json" with { type: "json" };
import review from "./review.json" with { type: "json" };
const lessons = data.lessons.filter(([id]) => review[id]?.status === "preview");
const dates = Object.fromEntries(lessons.map(([id]) => [id, review[id].date]));
if (
  !lessons.length ||
  lessons.some(
    (l) =>
      l.length !== 11 ||
      !dates[l[0]] ||
      !data.sources[l[3]]?.startsWith("https://"),
  )
)
  throw Error("Check lessons");
const js = await build({
  entryPoints: ["main.tsx"],
  bundle: true,
  write: false,
  minify: true,
  define: { CATALOG: JSON.stringify({ ...data, lessons, dates }) },
  loader: { ".webm": "dataurl", ".svg": "dataurl" },
});
fs.writeFileSync(
  "preview.html",
  '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>IVS Learning · Kỹ năng số</title><style>' +
    fs.readFileSync("style.css") +
    '</style><div id="root"></div><script>' +
    js.outputFiles[0].text +
    "</script></html>",
);
