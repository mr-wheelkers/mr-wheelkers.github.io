// A why page is published only when its tool was loaded (it has a release, or a local checkout).
export default {
  layout: "base.njk",
  bodyClass: "is-why",
  eleventyComputed: {
    permalink: (data) => (data.tools.some((t) => t.slug === data.toolSlug) ? `/${data.toolSlug}/why/` : false),
  },
};
