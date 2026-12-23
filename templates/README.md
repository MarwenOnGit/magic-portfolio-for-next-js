# Adding a post

```bash
npm run new:writeup "Machine name"   # a slide in the box, listed under Writeups
npm run new:note "Title"             # listed under Notes
```

1. The command creates the post from a template in this folder and tells you where it is.
   Fill in the lines at the top and write below them.
2. For a writeup, save the machine's logo as `badge.png` in the folder it names (any size,
   square is best). It gets cut round and turned into pixel art for you. A note already has a
   logo, picked at random from the ones no other note uses.
3. `npm run dev` shows the result at http://localhost:3000.

That's all. The slide, its label, the blood, the header, the lists, the contents, the share
card, the sitemap and the RSS feed are made from those lines. The home page shows the newest
11 slides, the Writeups page shows them all.

## What you can use in a post

- Plain Markdown: headings, lists, links, tables, quotes, pictures.
- Code blocks with a language (` ```bash `, ` ```python `, ` ```powershell `...) get colours,
  without one they stay plain. Every block has a copy button and scrolls when it's too wide.
- Numbered lists look like steps.
- Payloads and placeholders: `<target-ip>`, `{{7*7}}` and `<script>` show up the way you typed
  them. Nothing in a post ever runs.
- A few tags keep their meaning, as long as they have no attributes: `<br>`, `<kbd>`, `<sub>`,
  `<sup>`, `<details>` with `<summary>`, `<table>` (colspan and rowspan are fine) and `<aside>`,
  a box for side remarks.
- `<!-- comments -->` and `{/* comments */}` stay private. Put one in backticks if readers should
  see it.
- Pictures in any size, saved in the folder the command names. Don't link to pictures on other
  sites: they disappear one day, and some in the older notes already have.

## Before you push

`npm run build` builds the site the way Vercel does. If a post has a mistake, it stops and tells
you where:

    src/app/blog/posts/lame.mdx
      difficulty is "Meduim", it has to be one of Easy, Medium, Pro Lab, Hard, Insane

A missing picture stops it too. If you push without trying it, Vercel runs into the same message
and visitors keep seeing the old version until it's fixed.

## Logos for notes

They are in `public/images/logos/`. To give a note another one, change its `badge:` line, for
example to `"/images/logos/donut.svg"`. Any square picture you add to that folder joins the draw.

To draw one yourself, copy an .svg from there. They are 84 by 84, and lists show them at a third
of that size, so lines thinner than 3 can disappear.

## Changing the site

| What | Where |
| ---- | ----- |
| Texts: intro, Harry's code, about page, links, footer | `src/resources/content.tsx` |
| Colours by day and by night, difficulties and how much blood they get | `src/resources/theme.config.ts` |
| Pages on or off, password-protected pages, fonts, day or night first | `src/resources/once-ui.config.ts` |
| What a new post starts with | `templates/writeup.mdx`, `templates/note.mdx` |
| The pixel art | `scripts/art/make_art.py` (Python with numpy, scipy and pillow) |

`npm run check` tests the parts that turn a post into a page (needs Node 22.18 or newer).
