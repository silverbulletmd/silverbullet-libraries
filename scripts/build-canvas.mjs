import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const librariesDir = path.resolve(scriptDir, "..");
const entryPoint = path.join(librariesDir, "src/canvas/editor.ts");
const outFile = path.join(
  librariesDir,
  "Library/silverbulletmd/Canvas/canvas-editor.js",
);

fs.mkdirSync(path.dirname(outFile), { recursive: true });

await esbuild.build({
  entryPoints: [entryPoint],
  outfile: outFile,
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  sourcemap: false,
  platform: "browser",
  banner: {
    js: "// biome-ignore-all lint: generated bundle\n// biome-ignore-all format: generated bundle\n// biome-ignore-all assist: generated bundle",
  },
});

const stat = fs.statSync(outFile);
console.log(
  `Built ${path.relative(process.cwd(), outFile)} (${stat.size} bytes)`,
);
