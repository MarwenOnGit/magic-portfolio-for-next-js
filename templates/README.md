# Adding a post

```bash
npm run new:writeup "Machine name"   # a slide in the box, listed under Writeups
npm run new:note "Title"             # listed under Notes
```

1. The command creates the post from a template in this folder and tells you where it is.
   Fill in the lines at the top and write below them.
2. Save the machine's logo as `badge.png` in the folder it names (any size, square is best).
   It gets cut round and turned into pixel art for you.
3. `npm run dev` shows the result at http://localhost:3000.

That's all. The slide, its label, the blood, the header, the lists, the contents, the share
card, the sitemap and the RSS feed are made from those lines. The home page shows the newest
11 slides, the Writeups page shows them all.

## What you can use in a post

- Plain Markdown: headings, lists, links, tables, quotes, pictures.
- Code blocks with a language (` ```bash `, ` ```python `, ` ```powershell `...) get colours,
  without one they stay plain. Every block has a copy button and scrolls when it's too wide.
- Numbered lists look like steps.
- `<` and `{` mean something in .mdx files. Inside code they're fine, in normal text write
  `\<` and `\{`.

## Changing the site

| What | Where |
| ---- | ----- |
| Texts: intro, Harry's code, about page, links, footer | `src/resources/content.tsx` |
| Colours by day and by night, difficulties and how much blood they get | `src/resources/theme.config.ts` |
| Pages on or off, password-protected pages, fonts, day or night first | `src/resources/once-ui.config.ts` |
| What a new post starts with | `templates/writeup.mdx`, `templates/note.mdx` |
| The pixel art | `scripts/art/make_art.py` (Python with numpy, scipy and pillow) |

`npm run check` tests the parts that turn a post into a page (needs Node 22.18 or newer).
