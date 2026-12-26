// .prettierrc.mjs
/** @type {import("prettier").Config} */
export default {
  plugins: ["prettier-plugin-astro"],
  overrides: [
    {
      // pure JS/JSX data file; the mdx parser skips export blocks
      files: "src/puzzles.mdx",
      options: { parser: "babel" },
    },
    {
      files: "*.astro",
      options: {
        parser: "astro",
      },
    },
  ],
};
