export default class {
  data() {
    return {
      pagination: {
        data: "tools",
        size: 1,
        alias: "item",
        before: (tools) => tools.flatMap((tool) => tool.pages.map((page) => ({ tool, page }))),
      },
      layout: "docs.njk",
      permalink: (data) => data.item.page.url,
      eleventyComputed: {
        title: (data) => (data.item.page.slug ? `${data.item.page.title} · ${data.item.tool.name} docs` : `${data.item.tool.name} docs`),
      },
    };
  }
  render({ item }) {
    return this.md(item.page.body, item.page.headings);
  }
}
