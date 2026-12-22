import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
const js = await build({ entryPoints: ["src/main.tsx"], bundle: true, minify: true, write: false, format: "iife", target: ["safari15", "chrome100"], jsx: "automatic", jsxImportSource: "preact", alias: { react: "preact/compat", "react-dom": "preact/compat" } });
const css = await build({ stdin: { contents: readFileSync("src/styles.css", "utf8"), loader: "css" }, minify: true, write: false });
const out = readFileSync("page.html", "utf8").replace("/*CSS*/", () => css.outputFiles[0].text.trim()).replace("/*JS*/", () => js.outputFiles[0].text.replace(/<\/script/g, "<\\/script").trim());
writeFileSync(process.env.FAM_OUT || "index.html", out);
console.log("built", out.length);
