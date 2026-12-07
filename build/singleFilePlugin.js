/**
 * Vite plugin: inlines the built JS and CSS into the HTML so dist/find-it.html
 * is one self-contained file that works when opened straight from disk (file://),
 * where browsers refuse to load separate module scripts.
 */
export function singleFilePlugin() {
  return {
    name: "find-it-single-file",
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      const htmlFiles = Object.values(bundle).filter((f) => f.type === "asset" && f.fileName.endsWith(".html"));
      const inlined = new Set();

      const fileFor = (url) => {
        const name = url.replace(/^\.?\//, "");
        const file = bundle[name];
        if (file) inlined.add(name);
        return file;
      };

      for (const html of htmlFiles) {
        let source = String(html.source);

        source = source.replace(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/g, (tag, url) => {
          const chunk = fileFor(url);
          if (!chunk || chunk.type !== "chunk") return tag;
          // "</script" inside the code would end the tag early.
          return '<script type="module">\n' + chunk.code.replace(/<\/script/gi, "<\\/script") + "</script>";
        });

        source = source.replace(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>/g, (tag, url) => {
          const asset = fileFor(url);
          if (!asset || asset.type !== "asset") return tag;
          return "<style>\n" + String(asset.source).replace(/<\/style/gi, "<\\/style") + "</style>";
        });

        html.source = source;
      }

      for (const name of inlined) delete bundle[name];
    },
  };
}
