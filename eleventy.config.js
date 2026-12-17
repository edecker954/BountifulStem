import { HtmlBasePlugin } from "@11ty/eleventy";

export default function (eleventyConfig) {
  // Rewrites absolute URLs (/about-us/, /images/...) when the site is served
  // from a subfolder, e.g. https://<user>.github.io/BountifulStem/ before the
  // custom domain is connected. PATH_PREFIX is set by the deploy workflow.
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.addPassthroughCopy({ "src/images": "images", "src/assets": "assets"});

  const byDateDesc = (a, b) => b.date - a.date;
  eleventyConfig.addCollection("news", (api) => api.getFilteredByGlob("src/news/*.md").sort(byDateDesc));
  eleventyConfig.addCollection("programs", (api) => api.getFilteredByGlob("src/programs/*.md"));
  eleventyConfig.addCollection("leadership", (api) =>
    api.getFilteredByGlob("src/leadership/*.md").sort((a, b) => a.data.order - b.data.order));
  eleventyConfig.addCollection("events", (api) =>
    api.getFilteredByGlob("src/event/*.md").sort((a, b) => b.data.start.localeCompare(a.data.start)));

  const fmt = (d, opts) => new Date(typeof d === "string" ? d.replace(" ", "T") + (d.length <= 10 ? "T00:00:00Z" : "Z") : d)
    .toLocaleString("en-US", { timeZone: "UTC", ...opts });
  eleventyConfig.addFilter("navActive", (item, url) => item.url === url || (item.children || []).some((c) => c.url === url));
  eleventyConfig.addFilter("head", (arr, n) => (arr || []).slice(0, n));
  eleventyConfig.addFilter("readableDate", (d) => fmt(d, { year: "numeric", month: "long", day: "numeric" }));
  eleventyConfig.addFilter("eventTime", (d) => fmt(d, { hour: "numeric", minute: "2-digit" }));
  eleventyConfig.addFilter("isoDate", (d) => fmt(d, { year: "numeric", month: "2-digit", day: "2-digit" }).replace(/(\d+)\/(\d+)\/(\d+)/, "$3-$1-$2"));
  eleventyConfig.addFilter("isUpcoming", (d) => new Date(d.replace(" ", "T") + "Z") >= new Date());
  eleventyConfig.addFilter("youtubeId", (u) => (u.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/) || [])[1]);
  eleventyConfig.addFilter("readingTime", (html) => Math.max(1, Math.round(String(html).replace(/<[^>]+>/g, " ").split(/\s+/).length / 220)));

  // Lazy-load images in Markdown content.
  eleventyConfig.amendLibrary("md", (md) => {
    const img = md.renderer.rules.image;
    md.renderer.rules.image = (tokens, idx, opts, env, self) => {
      tokens[idx].attrSet("loading", "lazy");
      tokens[idx].attrSet("decoding", "async");
      return img(tokens, idx, opts, env, self);
    };
  });

  // Turn runs of 2+ image-only paragraphs in article bodies into a photo grid.
  eleventyConfig.addTransform("photo-grids", function (content) {
    if (!(this.page.outputPath || "").endsWith(".html")) return content;
    return content.replace(/(?:<p>\s*<img [^>]*>\s*<\/p>\s*){2,}/g, (run) =>
      `<div class="photo-grid">${run.replace(/<\/?p>/g, "")}</div>\n`);
  });

  return {
    dir: { input: "src", includes: "_includes", layouts: "_includes/layouts", data: "_data", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    pathPrefix: process.env.PATH_PREFIX || "/",
  };
}
