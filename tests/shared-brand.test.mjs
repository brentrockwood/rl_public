import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cp, mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const normalize = (svg) => svg.replace(/<(path|rect)\b([^>]*?)\s*\/>/g, "<$1$2></$1>").replace(/>\s+</g, "><").trim();

test("landing build consumes canonical tokens and preserves inline SVG geometry and accessibility", async () => {
  const svg = await read("../brand/rl.svg");
  assert.equal(await read("app/brand-tokens.css"), await read("../brand/tokens.css"));
  assert.match(await read("app/globals.css"), /^@import "\.\/brand-tokens.css";/);
  const component = await read("components/LogoMark.jsx");
  assert.ok(component.includes(svg.trim().replaceAll("fill-rule=", "fillRule=").replaceAll("shape-rendering=", "shapeRendering=")));
  assert.ok(!component.includes("use client"));
  for (const [page, count] of [["out/index.html", 1], ["out/schedule/index.html", 2]]) {
    const marks = [...(await read(page)).matchAll(/<svg\b[^>]*viewBox="0 0 6 4"[^>]*>[\s\S]*?<\/svg>/g)];
    assert.equal(marks.length, count);
    for (const [mark] of marks) assert.equal(normalize(mark), normalize(svg));
  }
  assert.match(svg, /aria-hidden="true"/);
  assert.match(svg, /fill="currentColor"/);
  assert.match(await read("components/ThemeToggle.jsx"), /"rl-theme"/);
});

test("generation is deterministic, cwd-independent, and requires the sibling source", async () => {
  const temp = await mkdtemp(join(tmpdir(), "rl-brand-landing-"));
  try {
    const landing = join(temp, "landing_page");
    for (const dir of ["scripts", "app", "components"]) await mkdir(join(landing, dir), { recursive: true });
    await cp(new URL("scripts/build-brand.mjs", root), join(landing, "scripts/build-brand.mjs"));
    await cp(new URL("../brand", root), join(temp, "brand"), { recursive: true });
    const build = () => execFileSync(process.execPath, [join(landing, "scripts/build-brand.mjs")], { cwd: tmpdir(), stdio: "pipe" });
    await writeFile(join(landing, "components/LogoMark.jsx"), "stale copy");
    for (let pass = 0; pass < 2; pass++) {
      build();
      for (const path of ["app/brand-tokens.css", "components/LogoMark.jsx"]) {
        assert.equal(await readFile(join(landing, path), "utf8"), await read(path));
      }
    }
    await rm(join(temp, "brand"), { recursive: true });
    assert.throws(build, /ENOENT/);
    assert.equal(await readFile(join(landing, "components/LogoMark.jsx"), "utf8"), await read("components/LogoMark.jsx"));
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

// Recorded before extracting the homepage shell; content must remain byte-identical.
test("shell extraction preserves homepage content, links and accessible theme control", async () => {
  const home = await read("out/index.html");
  const main = home.match(/<main\b[\s\S]*?<\/main>/)[0];
  assert.equal(createHash("sha256").update(main).digest("hex"), "5c8c9cc3414afd7c32742dc6971886e343ef217a036fca77a85feaa723f1419e");
  const header = home.match(/<header\b[\s\S]*?<\/header>/)[0];
  assert.match(header, /class="site-header home-header"/);
  assert.ok(header.includes('href="#top"'));
  const nav = header.match(/<nav\b[\s\S]*?<\/nav>/)[0];
  assert.deepEqual([...nav.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(([, href, label]) => [label, href]), [
    ["Research", "#research"], ["Practice", "#practice"], ["About", "#about"],
    ["Resume", "/resume/"], ["Schedule", "/schedule/"],
  ]);
  assert.match(header, /aria-label="Rockwood Lab, home"/);
  assert.match(header, /aria-label="Primary navigation"/);
  assert.match(header, /aria-pressed="true" aria-label="Switch to light mode"/);
  assert.equal(home.match(/<footer\b[\s\S]*?<\/footer>/)[0], '<footer class="home-footer"><span>Rockwood Lab</span><span>Georgia, USA</span><span>© 2026</span></footer>');
});
