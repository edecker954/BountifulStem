export default {
  layout: "bio.njk",
  eleventyComputed: { title: (data) => data.name },
};
