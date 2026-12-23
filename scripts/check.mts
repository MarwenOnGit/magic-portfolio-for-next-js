// Quick checks for the logic behind the posts. Run with: npm run check
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import matter from "gray-matter";
import { type Heading, rehypeArticle, remarkTables } from "../src/utils/mdxPlugins.ts";
import { fitTitle, shortTitle, textWidth, titleWidth } from "../src/utils/titles.ts";

const text = (value: string) => ({ type: "text", value });
const code = (value: string) => ({ type: "element", tagName: "code", children: [text(value)] });
const el = (tagName: string, ...children: object[]) => ({ type: "element", tagName, children });
const root = (...children: object[]): any => ({ type: "root", children });
const words = (node: any): string => node.value ?? node.children?.map(words).join("") ?? "";
const table = (node: any): string[][] => node.children.map((row: any) => row.children.map(words));

// ---- tables ----
const md = (...children: object[]) => {
  const tree = root({ type: "paragraph", children });
  remarkTables()(tree);
  return tree.children;
};

const strong = { type: "strong", children: [text("Role")] };
const [simple] = md(text("| "), strong, text(" | What |\n| :--- | ---: |\n| a | b |\n|  | d |"));
assert.equal(simple.type, "table");
assert.deepEqual(simple.align, ["left", "right"]);
assert.deepEqual(table(simple), [
  ["Role", "What"],
  ["a", "b"],
  ["", "d"],
]);
assert.equal(simple.children[0].children[0].children.length, 1, "formatting in cells survives");

const pipes = { type: "inlineCode", value: "a | b" };
assert.deepEqual(table(md(text("| x |\n|---|\n| "), pipes, text(" |"))[0]), [["x"], ["a | b"]]);

const [intro, below] = md(text("Read a | b first:\n| x | y |\n| - | - |\n| 1 | 2 | 3 |\n| 4 |"));
assert.equal(words(intro), "Read a | b first:");
assert.deepEqual(
  table(below),
  [
    ["x", "y"],
    ["1", "2"],
    ["4", ""],
  ],
  "short and long rows fit",
);

assert.equal(md(text("cat file | grep root\nthen this"))[0].type, "paragraph");
assert.equal(md(text("| --- |"))[0].type, "paragraph", "a ruler alone is not a table");

// ---- headings ----
const html = (...children: object[]) => {
  const tree = root(...children);
  const contents: Heading[] = [];
  rehypeArticle(contents)(tree);
  return { tree, contents };
};

const long = "ffuf -w /usr/share/wordlists/big.txt:FUZZ -u http://target/FUZZ";
const { tree, contents } = html(
  el("h1", text("Intro & scope")),
  el("h3", text("Using "), code("nmap")),
  el("h1", text("Intro & scope")),
  el("h2", code(long)),
  el("p", el("img")),
  el("table"),
  { type: "mdxJsxFlowElement", name: "table", children: [] },
);
assert.deepEqual(
  contents,
  [
    { id: "intro-and-scope", label: "Intro & scope", sub: false },
    { id: "using-nmap", label: "Using nmap", sub: true },
    { id: "intro-and-scope-2", label: "Intro & scope", sub: false },
  ],
  "ids are unique and headings with code get one too",
);
assert.deepEqual(
  tree.children.map((node: any) => node.tagName),
  ["h2", "h3", "h2", "pre", "div", "div", "div"],
  "levels start at h2 without gaps; a long command is code; pictures leave the paragraph",
);

const many = Array.from({ length: 30 }, (_, i) => el(i % 3 ? "h3" : "h2", text(`Part ${i}`)));
assert.equal(html(...many).contents.length, 10, "long posts list their main headings only");
assert.deepEqual(html(el("p", text("no headings"))).contents, []);

// ---- titles ----
assert.equal(shortTitle("Browsed Machine Writeup"), "Browsed");
assert.equal(shortTitle("Puppet ProLab Writeup"), "Puppet");
assert.equal(shortTitle("VulnNet Write-up"), "VulnNet");
assert.equal(shortTitle("Writeup"), "Writeup", "a title is never empty");
assert.ok(Math.abs(textWidth("m0rgxn") - 2.685) < 0.001, "same width as in the browser");
assert.equal(titleWidth("Attacktive Directory"), textWidth("Attacktive"), "one word per line");
assert.equal(fitTitle("Snoopy", 700, 246), 150);
assert.ok(fitTitle("Administrator", 430, 246) * textWidth("Administrator") <= 430);
assert.ok(
  fitTitle("Bash Scripting Mastery", 700, 246) * 2 * 0.9 <= 246,
  "two lines fit the height",
);

// ---- npm run new:writeup and new:note, in an empty folder ----
const folder = mkdtempSync(join(tmpdir(), "new-post-"));
const create = (...args: string[]) =>
  spawnSync("node", [resolve("scripts/new-post.mjs"), ...args], { cwd: folder }).status;
const logos = readdirSync("public/images/logos");
const logoOf = (post: string) => logos.find((logo) => post.includes(`"/images/logos/${logo}"`));
for (const [kind, posts] of [
  ["writeup", "blog/posts"],
  ["note", "work/projects"],
]) {
  assert.equal(create(kind, 'The "Two" & Million: $& box'), 0);
  const post = readFileSync(join(folder, "src/app", posts, "the-two-million-box.mdx"), "utf8");
  const { data } = matter(post);
  assert.ok(data.title.startsWith('The "Two" & Million: $& box'), "odd characters survive");
  const logo =
    kind === "writeup" ? "projects/the-two-million-box/badge.png" : `logos/${logoOf(post)}`;
  assert.equal(data.badge, `/images/${logo}`);
  assert.match(data.publishedAt, /^\d{4}-\d\d-\d\d$/);
  assert.ok(!post.includes("{{"), "every blank is filled in");
  assert.equal(create(kind, 'The "Two" & Million: $& box'), 1, "a post is never overwritten");
}
assert.equal(create("writeup"), 1, "a post needs a name");

// a note gets a logo no other note has, and when they run out it still gets one
const notes = join(folder, "src/app/work/projects");
const [free, ...taken] = logos;
rmSync(join(notes, "the-two-million-box.mdx"));
writeFileSync(join(notes, "others.mdx"), taken.map((logo) => `/images/logos/${logo}`).join("\n"));
for (const [title, unused] of [
  ["First", free],
  ["Second", ""],
]) {
  assert.equal(create("note", title), 0);
  const logo = logoOf(readFileSync(join(notes, `${title.toLowerCase()}.mdx`), "utf8"));
  assert.ok(unused ? logo === unused : logo, `${title}: ${logo}`);
}
rmSync(folder, { recursive: true });

console.log("check: ok");
