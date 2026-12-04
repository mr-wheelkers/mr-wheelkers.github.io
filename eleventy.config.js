import markdownIt from "markdown-it";
import anchor from "markdown-it-anchor";
import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import { slugify } from "./lib/slug.js";

// Heading ids: a docs page passes its precomputed headings (GitHub slugs counted over the whole
// source file), so ids match the anchors that rewritten links point at.
function precomputedIds(md) {
  md.core.ruler.push("precomputed_ids", (state) => {
    const list = state.env?.headings;
    const seen = new Map();
    let i = 0;
    state.tokens.forEach((tok, n) => {
      if (tok.type !== "heading_open") return;
      const text = state.tokens[n + 1].content;
      const pre = list?.[i];
      i += 1;
      tok.attrSet("id", pre && pre.text === text ? pre.slug : slugify(text, seen));
    });
  });
}

export default function (eleventyConfig) {
  const md = markdownIt({ html: true, linkify: false, typographer: false })
    .use(precomputedIds)
    .use(anchor, {
      tabIndex: false,
      permalink: anchor.permalink.linkAfterHeader({ style: "visually-hidden", assistiveText: (t) => `Link to “${t}”`, visuallyHiddenClass: "sr-only", class: "h-anchor", wrapper: ["<div class=\"h-wrap\">", "</div>"] }),
    });
  eleventyConfig.setLibrary("md", md);
  eleventyConfig.addPlugin(syntaxHighlight);
  // Nunjucks' selectattr takes no test ("equalto" is ignored), so look items up with this.
  eleventyConfig.addFilter("findBy", (items, key, value) => (items ?? []).find((x) => x?.[key] === value));
  eleventyConfig.addFilter("md", (body, headings) => md.render(body ?? "", { headings: headings ?? [] }));
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets", "src/.nojekyll": ".nojekyll" });
  eleventyConfig.addWatchTarget("./lib/");
  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    templateFormats: ["njk", "md", "11ty.js"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
