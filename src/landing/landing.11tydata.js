// A landing page is published only when its tool was loaded (it has a release, or a local checkout).
export default {
  layout: "landing.njk",
  eleventyComputed: {
    permalink: (data) => (data.tools.some((t) => t.slug === data.toolSlug) ? `/${data.toolSlug}/` : false),
  },
};
