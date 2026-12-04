import assert from "node:assert/strict";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const pages = [
  "index.html",
  "about/index.html",
  ...["wondermom", "eduwordle", "yearbook", "read-more", "nucleosite"]
    .map(name => `articles/${name}/index.html`),
];
const documents = new Map();
const errors = [];
for (const page of pages) {
  const html = await readFile(path.join(root, page), "utf8");
  documents.set(page, html);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  if (duplicates.length) errors.push(`${page}: duplicate IDs: ${[...new Set(duplicates)].join(", ")}`);
  if (/<script[^>]+src="https?:|<img[^>]+src="https?:|<video[^>]+src="https?:/i.test(html)) {
    errors.push(`${page}: externally hosted runtime or media`);
  }
  if (/data-framer-hydrate|events\.framer\.com|__framer-badge/.test(html)) {
    errors.push(`${page}: Framer runtime/analytics markup remains`);
  }
}

for (const [page, html] of documents) {
  for (const srcset of html.matchAll(/\ssrcset="([^"]+)"/g)) {
    for (const candidate of srcset[1].split(",")) {
      const match = /^\s*(\S+)\s+\d+w\s*$/.exec(candidate);
      if (!match || /^[a-z]+:|^\//i.test(match[1])) {
        errors.push(`${page}: invalid/non-local responsive image: ${candidate}`);
        continue;
      }
      try {
        await stat(path.resolve(root, path.posix.dirname(page), match[1]));
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
        errors.push(`${page}: missing responsive image: ${match[1]}`);
      }
    }
  }
  for (const match of html.matchAll(/\s(?:src|href|poster)="([^"]+)"/g)) {
    const value = match[1].replaceAll("&amp;", "&");
    if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(value)) continue;
    if (value.startsWith("/")) {
      errors.push(`${page}: root-relative URL will break project Pages hosting: ${value}`);
      continue;
    }
    const [withoutQuery, fragment] = value.split("#");
    const pathname = withoutQuery.split("?")[0];
    const relative = pathname
      ? path.posix.normalize(path.posix.join(path.posix.dirname(page), decodeURIComponent(pathname)))
      : page;
    const resolved = path.resolve(root, relative);
    if (!resolved.startsWith(root)) {
      errors.push(`${page}: URL escapes site directory: ${value}`);
      continue;
    }
    try {
      assert((await stat(resolved)).isFile());
    } catch (error) {
      if (error.code !== "ENOENT" && error.code !== "ERR_ASSERTION") throw error;
      errors.push(`${page}: missing local file: ${value}`);
      continue;
    }
    if (fragment && relative.endsWith(".html")) {
      const target = documents.get(relative) || await readFile(resolved, "utf8");
      if (!target.includes(`id="${decodeURIComponent(fragment)}"`)) {
        errors.push(`${page}: missing fragment target: ${value}`);
      }
    }
  }
}

for (const file of await readdir(path.join(root, "assets", "css"))) {
  const css = await readFile(path.join(root, "assets", "css", file), "utf8");
  for (const match of css.matchAll(/url\((["']?)([^)'"]+)\1\)/g)) {
    const value = match[2];
    if (/^data:|^#/.test(value)) continue;
    if (/^https?:/.test(value)) {
      errors.push(`${file}: font/image still depends on external hosting: ${value}`);
      continue;
    }
    try {
      await stat(path.resolve(root, "assets", "css", value));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      errors.push(`${file}: missing CSS asset: ${value}`);
    }
  }
}

const home = documents.get("index.html");
for (const destination of [
  "https://hiomgupta.github.io/casestudy/harvesthub",
  "https://hiomgupta.github.io/casestudy/adobe",
  "mailto:om.gupta@iitgn.ac.in",
]) {
  if (!home.includes(`href="${destination}"`)) errors.push(`Missing required destination: ${destination}`);
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`PASS: ${pages.length} pages; local links, fragments, styles, fonts and media; GitHub Pages relative paths.`);
}
