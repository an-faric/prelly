// Build an offline edition of the same view. No server, CDN or file fetches.
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const result = await build({
  stdin: {
    contents: `
      import {createRoot} from "react-dom/client";
      import {Atlas} from "./src/ui/Atlas";
      import "./app/styles.css";
      import "./app/mvp.css";
      createRoot(document.querySelector("#root")).render(<Atlas />);
    `,
    resolveDir: process.cwd(), loader: "tsx",
  },
  define: { "process.env.NODE_ENV": '"production"' },
  loader: { ".woff2": "dataurl" },
  jsx: "automatic", bundle: true, minify: true,
  outdir: "dist", write: false,
});
const output = extension => result.outputFiles.find(file => file.path.endsWith(extension)).text;
const icon = await readFile("app/icon.svg", "utf8");
const packages = ["react", "react-dom", "scheduler", "lucide-react", "idb-keyval",
  "@fontsource-variable/source-serif-4", "@fontsource-variable/source-sans-3"];
const licenses = await Promise.all(packages.map(async name => {
  const file = name === "idb-keyval" ? "LICENCE" : "LICENSE";
  return name + "\n" + await readFile(`node_modules/${name}/${file}`, "utf8");
}));
licenses.push(await readFile("scripts/Apache-2.0.txt", "utf8"));
const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>118 · Think beyond the obvious.</title>
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(icon)}">
<style>${output(".css")}</style></head>
<body><div id="root"></div><script>${output(".js")}</script>
<template id="licenses">${licenses.join("\n\n").replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</template>
</body></html>`;
await mkdir("dist", { recursive: true });
await writeFile("dist/118.html", html);
