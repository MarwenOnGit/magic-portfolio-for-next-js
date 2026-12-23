// Quick checks for the logic behind the posts. Run with: npm run check
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import matter from "gray-matter";
import { compileMDX } from "next-mdx-remote/rsc";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import {
  type Heading,
  plainMarkdown,
  rehypeArticle,
  remarkTables,
} from "../src/utils/mdxPlugins.ts";
import { fitTitle, shortTitle, textWidth, titleWidth, wordWidth } from "../src/utils/titles.ts";

// lets Node find the files behind "@/..." and "./utils", like Next.js does
registerHooks({
  resolve(name, context, next) {
    if (name.startsWith("@/")) name = new URL(`../src/${name.slice(2)}`, import.meta.url).href;
    const ours = /^(\.\/|file:.*\/src\/)/.test(name) && context.parentURL?.includes("/src/");
    return next(ours ? `${name}.ts` : name, context);
  },
});
const { pixelBadge } = await import("../src/utils/badge.ts");
const { getImageSize, publicPath } = await import("../src/utils/imageSize.ts");
const { getNotes, getWriteups, letterOf } = await import("../src/utils/posts.ts");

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
    ["x", "y", ""],
    ["1", "2", "3"],
    ["4", "", ""],
  ],
  "short rows are filled up, long ones lose nothing",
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

// ---- text: everything shows up as typed, except code, comments and a few tags ----
const page = async (typed: string) => {
  const { content } = await compileMDX({
    source: plainMarkdown(typed, ["Button"]),
    components: { Button: "button" } as never,
    options: {
      mdxOptions: { remarkPlugins: [remarkTables], rehypePlugins: [[rehypeArticle, []]] },
    },
  });
  return renderToStaticMarkup(content).replace(/<link [^>]*>/g, ""); // React's preload hints
};
const same = (typed: string) =>
  `<p>${typed.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")}</p>`;

for (const typed of [
  "Scan <target-ip> first; a < b, x <= y and I <3 it",
  "{{7*7}} gave 49, {id} and ${jndi:ldap://x/a} too, a lone { did nothing",
  "<script>alert(1)</script>",
  "<img src=x onerror=alert(*1*)>, <details open ontoggle=alert(1)> and <a href={x}>",
  '<?xml version="1.0"?> <!DOCTYPE a> <soap:Envelope> <user@host> <Button',
  "[click](<script>{x})",
  "press <kbd>q",
  "nothing opened </aside> here",
  "prints <td>x</td>, <tr>, <tbody></tbody> and <summary>y</summary>",
  "export KRB5CCNAME=admin.ccache",
  "import the module first",
  "export",
]) {
  assert.equal(await page(`${typed} \n`), same(typed));
}

for (const [typed, html] of [
  ["`<b>{x}</b>` \\<a> &lt;b>", "<p><code>&lt;b&gt;{x}&lt;/b&gt;</code> &lt;a&gt; &lt;b&gt;</p>"],
  ["> ```\n> <a>{b}\n> ```", "<blockquote>\n<pre><code>&lt;a&gt;{b}\n</code></pre>\n</blockquote>"],
  ["x <sub><sup>2</sub>", "<p>x <sub>&lt;sup&gt;2</sub></p>"],
  ["> `a\n> <b>\n> {c}`", "<blockquote>\n<p><code>a &lt;b&gt; {c}</code></p>\n</blockquote>"],
  ["one<br>two<br/>three", "<p>one<br/>two<br/>three</p>"],
  ["<aside>\n**Note** {x}\n\n</aside>", "<aside><p><strong>Note</strong> {x}</p></aside>"],
  ["<aside>\nexport A=1\nimport b\n</aside>", "<aside><p>export A=1\nimport b</p></aside>"],
  [
    "<details><summary>More</summary>\n\nText\n\n</details>",
    "<details><summary>More</summary><p>Text</p></details>",
  ],
  [
    "- a <aside>b\n\n  c</aside>",
    "<ul>\n<li>\n<p>a</p>\n<aside><p>b</p><p>c</p></aside>\n</li>\n</ul>",
  ],
  ["<aside>\nText</aside>", "<aside><p>Text</p></aside>"],
  ["<aside>\n- a\nb</aside>", "<aside><ul>\n<li>a\nb</li>\n</ul></aside>"],
  ["<aside>a\n\n- b</aside> c", "<aside><p>a</p><ul>\n<li>b</li>\n</ul></aside>\n<p>c</p>"],
  [
    "<details><summary>a\n</summary>\n- b\n</details> c",
    "<details><summary><p>a</p></summary><ul>\n<li>b</li>\n</ul></details>\n<p>c</p>",
  ],
  ["a <strong>b\nc</strong> d", "<p>a <strong>b\nc</strong> d</p>"],
  ["a**export b**", "<p>a<strong>export b</strong></p>"],
  [
    "<details>\n<summary>More</summary>\nText\n</details>",
    "<details><summary>More</summary><p>\nText</p></details>",
  ],
  ["> <aside>b\n>\n> c</aside>", "<blockquote>\n<aside><p>b</p><p>c</p></aside>\n</blockquote>"],
  ["a <aside>b</aside>", '<div class="pictures">a <aside>b</aside></div>'],
  [
    "<table>\n<tr><th>a</th></tr>\n<tbody><tr><td>\n1</td><td>\n2</td></tr></tbody>\n</table>",
    '<div class="table" tabindex="0" role="region" aria-label="Table"><table><tbody><tr><th>a</th></tr></tbody><tbody><tr><td><p>1</p></td><td><p>2</p></td></tr></tbody></table></div>',
  ],
  [
    "[![a](/b.png)](/c)",
    '<div class="pictures"><a href="/c"><img src="/b.png" alt="a"/></a></div>',
  ],
  ['<Button id="a">Go</Button>', '<button id="a">Go</button>'],
  ["<!-- one\n\n`two` -->seen{/* **three** */}", "<p>seen</p>"],
  [
    "`<!--` opens it, `-->` ends it",
    "<p><code>&lt;!--</code> opens it, <code>--&gt;</code> ends it</p>",
  ],
  [
    "<https://a.io/b_c?d={1}&copy=2>",
    '<p><a href="https://a.io/b_c?d=%7B1%7D&amp;copy=2">https://a.io/b_c?d={1}&amp;copy=2</a></p>',
  ],
  [
    "![a `<b>` in {x}](/images/Screenshot (1) from today.png)",
    '<div class="pictures"><img src="/images/Screenshot%20(1)%20from%20today.png" alt="a &lt;b&gt; in {x}"/></div>',
  ],
  [
    "[see <this>](/a) and ![b](/b.png)",
    '<div class="pictures"><a href="/a">see &lt;this&gt;</a> and <img src="/b.png" alt="b"/></div>',
  ],
]) {
  assert.equal(await page(typed), html);
}

// ---- titles ----
assert.equal(shortTitle("Browsed Machine Writeup"), "Browsed");
assert.equal(shortTitle("Puppet ProLab Writeup"), "Puppet");
assert.equal(shortTitle("VulnNet Write-up"), "VulnNet");
assert.equal(shortTitle("Writeup"), "Writeup", "a title is never empty");
assert.ok(Math.abs(textWidth("m0rgxn") - 2.685) < 0.001, "same width as in the browser");
assert.ok(textWidth("🩸") >= 1.26 && textWidth("→") >= 1, "what the font doesn't have is wider");
assert.equal(titleWidth("Attacktive Directory"), textWidth("Attacktive"), "one word per line");
assert.equal(wordWidth("Bash Scripting Mastery"), textWidth("Scripting"), "the longest word");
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

// ---- the lines at the top: harmless slips are fixed, the rest stops the build and is named ----
assert.ok(getWriteups().length && getNotes().length, "the posts on the site are fine");

const home = process.cwd();
process.chdir(folder);
for (const [post] of [getWriteups(), getNotes()]) {
  const body = await page(post.content); // straight from the template
  assert.ok(!body.includes("Comments like this one"), "comments stay private");
}

const posts = join(folder, "src/app/blog/posts");
const read = (lines: string, name = "box") => {
  const file = join(posts, `${name}.mdx`);
  writeFileSync(file, `---\n${lines}\n---\n\nText`);
  try {
    return getWriteups()[0];
  } finally {
    rmSync(file);
  }
};
rmSync(join(posts, "the-two-million-box.mdx"));
const fine = 'title: "Box"\npublishedAt: "2026-12-31"';

const loose = read('title: 2048\npublishedAt: 2026-12-31\nrank: "#161"\ntag: 7\ndifficulty: ""');
const { title, publishedAt, rank, tag, difficulty } = loose.metadata;
assert.deepEqual([title, publishedAt, rank, tag], ["2048", "2026-12-31", "161", ["7"]]);
assert.equal(difficulty, undefined, "empty is the same as left out");
assert.equal(loose.content.split("\n").indexOf("Text"), 8, "line numbers match the file");

for (const [lines, problem] of [
  ['title: Box: one\npublishedAt: "2026-12-31"', /blog\/posts\/box\.mdx.*line 2.*title: Box: one/s],
  ["", /title.*publishedAt/s],
  [`${fine}\ndifficulty: "Hrad"`, /"Hrad".*Easy, Medium/],
  [`${fine}\ndificulty: "Hard"`, /"dificulty"/],
  [`${fine}\nrooted: "yesterday"`, /rooted.*"yesterday"/],
  ['title: "Box"\npublishedAt: "31/12/2026"', /publishedAt.*"31\/12\/2026"/],
] as const) {
  assert.throws(() => read(lines), { message: problem });
  assert.throws(() => read(lines), { message: problem }, "also the second time");
}
assert.throws(() => read(fine, "My Box"), { message: /My Box\.mdx/ });
assert.equal(letterOf(read('title: "🩸 blood"\npublishedAt: "2026-12-31"')), "B");

// ---- pictures ----
for (const typed of [
  "/images/a.png",
  "images/a.png",
  "public/images/a.png",
  "../../images/a.png",
]) {
  assert.equal(publicPath(typed), "/images/a.png");
}
assert.equal(
  await getImageSize("https://a.io/b.png"),
  null,
  "pictures of other sites are left alone",
);

const red = { width: 12, height: 5, channels: 3, background: "#c00" } as const;
const photo = sharp({ create: { ...red, height: 8, background: "#00c" } });
photo.composite([{ input: { create: red }, top: 0, left: 0 }]).withMetadata({ orientation: 6 });
await photo.jpeg().toFile("public/my photo.jpg");
await sharp("public/my photo.jpg").rotate().png().toFile("public/upright.png");
const upright = { width: 8, height: 12 };
assert.deepEqual(await getImageSize("/my%20photo.jpg"), upright, "phones store photos sideways");
assert.equal(await pixelBadge("/my photo.jpg", 9), await pixelBadge("upright.png", 9));

writeFileSync("public/page.png", "<html>");
process.env.NEXT_PHASE = "phase-production-build";
for (const name of ["page.png", "my gone.png"]) {
  await assert.rejects(async () => getImageSize(`/${encodeURI(name)}`), {
    message: new RegExp(`public/${name}`),
  });
}
process.chdir(home);

// a note gets a logo no other note has, and when they run out it still gets one
const notes = join(folder, "src/app/work/projects");
mkdirSync(join(notes, "drafts")); // not a post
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
