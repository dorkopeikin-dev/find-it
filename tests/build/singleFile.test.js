import { describe, it, expect, beforeAll } from "vitest";
import { build } from "vite";
import { singleFilePlugin } from "../../build/singleFilePlugin.js";

describe("production build", () => {
  let output;

  beforeAll(async () => {
    const result = await build({
      root: process.env.FIND_IT_ROOT,
      logLevel: "silent",
      build: { write: false },
    });
    output = (Array.isArray(result) ? result[0] : result).output;
  }, 60_000);

  it("emits a single HTML file and nothing else", () => {
    expect(output.map((f) => f.fileName)).toEqual(["find-it.html"]);
  });

  it("inlines the game code and styles so it works from file://", () => {
    const html = String(output[0].source);
    expect(html).not.toMatch(/<script[^>]*\bsrc=/);
    expect(html).not.toMatch(/<link[^>]*rel="stylesheet"/);
    expect(html).toContain('<script type="module">');
    expect(html).toContain("<style>");
    expect(html).toContain("__findItStarted");
    expect(html).toContain(".scene-area");
  });
});

describe("singleFilePlugin", () => {
  const run = (bundle) => {
    singleFilePlugin().generateBundle({}, bundle);
    return bundle;
  };

  it("escapes closing script tags inside inlined code", () => {
    const bundle = run({
      "index.html": { type: "asset", fileName: "index.html", source: '<script type="module" crossorigin src="./assets/a.js"></script>' },
      "assets/a.js": { type: "chunk", fileName: "assets/a.js", code: 'console.log("</script>")' },
    });
    expect(bundle["index.html"].source).toContain('console.log("<\\/script>")');
    expect(bundle["assets/a.js"]).toBeUndefined();
  });

  it("leaves external URLs it can't find in the bundle untouched", () => {
    const tag = '<script src="https://cdn.example.test/x.js"></script>';
    const bundle = run({ "index.html": { type: "asset", fileName: "index.html", source: tag } });
    expect(bundle["index.html"].source).toBe(tag);
  });
});
