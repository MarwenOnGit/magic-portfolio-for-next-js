// Starts a new post from templates/. Used by `npm run new:writeup` and `npm run new:note`.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { slugify } from "transliteration";

const folders = { writeup: "src/app/blog/posts", note: "src/app/work/projects" };
const [kind, ...words] = process.argv.slice(2);
const title = words.join(" ").trim();
const slug = slugify(title);

if (!folders[kind] || !slug) {
  console.error(
    'Use it like this:\n  npm run new:writeup "Machine name"\n  npm run new:note "Title"',
  );
  process.exit(1);
}

const file = `${folders[kind]}/${slug}.mdx`;
const pictures = `public/images/projects/${slug}`;
const values = {
  title: JSON.stringify(title).slice(1, -1), // it goes between quotes
  slug,
  today: new Date().toLocaleDateString("en-CA"), // 2026-12-31
};
const template = readFileSync(new URL(`../templates/${kind}.mdx`, import.meta.url), "utf8");
const post = template.replace(/\{\{(\w+)\}\}/g, (_, key) => values[key]);

try {
  mkdirSync(folders[kind], { recursive: true });
  writeFileSync(file, post, { flag: "wx" }); // x: fail if it exists
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.error(`${file} already exists, so nothing was changed.`);
  process.exit(1);
}
mkdirSync(pictures, { recursive: true });

console.log(`
Your ${kind}:  ${file}
Pictures:      ${pictures}/   (save the logo there as badge.png)

Fill in the lines at the top, write below them, and look at it with: npm run dev
http://localhost:3000/${kind === "writeup" ? "blog" : "work"}/${slug}
`);
