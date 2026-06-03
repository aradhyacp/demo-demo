#!/usr/bin/env node
import { Resvg } from "@resvg/resvg-js";
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const svg = readFileSync(join(here, "logo.svg"), "utf8");

function renderPng(svgStr, size) {
  const resvg = new Resvg(svgStr, {
    fitTo: { mode: "width", value: size },
    // No background => transparent canvas.
  });
  return resvg.render().asPng();
}

// Color icon (192x192): the full-color Raison logo as designed.
writeFileSync(join(here, "color.png"), renderPng(svg, 192));

// Outline icon (32x32): Teams renders this monochrome in the app rail, so it
// must be a single flat color (white) on a transparent background. Drop the
// cream background rect and recolor the mark to white.
const outlineSvg = svg
  .replace(/<rect class="cls-2"[^>]*\/>/g, "")
  .replace(/fill:\s*#000526;/gi, "fill: #ffffff;");
writeFileSync(join(here, "outline.png"), renderPng(outlineSvg, 32));

console.log("Generated color.png (192x192) and outline.png (32x32) from logo.svg");

execSync(
  `cd "${here}" && rm -f demo-teams-app.zip && zip -j demo-teams-app.zip manifest.json color.png outline.png`,
  { stdio: "inherit" },
);

console.log("\nSideload: Teams → Apps → Manage your apps → Upload a custom app → demo-teams-app.zip");
