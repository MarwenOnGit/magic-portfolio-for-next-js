import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { about, baseURL, blog, colors, gallery, home, person, work } from "@/resources";
import { pixelBadge } from "@/utils/badge";
import { firstTag, getNotes, getWriteups, letterOf, slideOf } from "@/utils/posts";
import { fitTitle, shortTitle } from "@/utils/titles";

// Link previews: every page and post gets its own slide, /og/blog/monitors.png for
// /blog/monitors. They are all drawn during the build and served as plain files.
export const dynamic = "force-static";
export const dynamicParams = false;

type Card = { title: string; line: string; badge?: string; letter?: string; drop?: number };

function allCards(): Record<string, Card> {
  const page = (title: string, line: string, badge?: string) => ({ title, line, badge });
  const cards: Record<string, Card> = {
    "home.png": page(person.name, person.role, person.avatar),
    "about.png": page(person.name, person.role, person.avatar),
    "blog.png": page(blog.label, blog.intro),
    "work.png": page(work.label, work.intro),
    "gallery.png": page(gallery.label, gallery.description),
  };
  for (const post of getWriteups()) {
    const { label, drop } = slideOf(post);
    const { rank, badge, title } = post.metadata;
    const line = [label, rank && `#${rank}`].filter(Boolean).join("  ");
    const letter = letterOf(post);
    cards[`blog/${post.slug}.png`] = { title: shortTitle(title), line, badge, letter, drop };
  }
  for (const post of getNotes()) {
    const { title, tag, badge } = post.metadata;
    const line = firstTag(tag) ?? work.label;
    cards[`work/${post.slug}.png`] = { title, line, badge, letter: letterOf(post) };
  }
  return cards;
}

export function generateStaticParams() {
  return Object.keys(allCards()).map((key) => ({ path: key.split("/") }));
}

const art = (name: string) => path.join(process.cwd(), "public/images/slides", `${name}.png`);

/** The slide on its table, at 3x: 1200 by 630. */
async function background(drop?: number) {
  const blood = drop && {
    input: await sharp(art("blood"))
      .extract({ left: 140 * (drop - 1), top: 0, width: 140, height: 134 })
      .toBuffer(),
    left: 252,
    top: 34,
  };
  const small = await sharp(art("share-card"))
    .composite(blood ? [blood] : [])
    .png()
    .toBuffer();
  return dataUri(sharp(small).resize(1200, 630, { kernel: "nearest" }));
}

async function dataUri(image: sharp.Sharp) {
  return `data:image/png;base64,${(await image.png().toBuffer()).toString("base64")}`;
}

let font: Promise<ArrayBuffer | null> | undefined;

/** The pixel font as a file. If Google can't be reached, the cards use a plain font. */
async function loadFont(): Promise<ArrayBuffer | null> {
  let problem: unknown;
  // every build worker asks at the same moment, and now and then one gets no answer
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const css = await fetch("https://fonts.googleapis.com/css2?family=Jersey+10");
      const url = (await css.text()).match(/url\((.+?)\) format\('truetype'\)/)?.[1];
      const file = await fetch(url as string);
      if (file.ok) return await file.arrayBuffer();
      problem = file.status;
    } catch (error) {
      problem = error;
    }
    await new Promise((wait) => setTimeout(wait, 400 * attempt));
  }
  console.warn("Share cards: couldn't load the pixel font, using a plain one.", problem);
  return null;
}

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const cards = allCards();
  const card = cards[(await params).path.join("/")];
  if (!card) return new Response("Not found", { status: 404 });
  try {
    return await draw(card);
  } catch (error) {
    // some scripts, such as Arabic, are too much for the library
    console.warn(`Share cards: can't draw "${card.title}", using the home page's.`, error);
    return draw(cards["home.png"]);
  }
}

async function draw(card: Card): Promise<Response> {
  font ??= loadFont();
  const [slide, badge, disc, pixelFont] = await Promise.all([
    background(card.drop),
    pixelBadge(card.badge, 84),
    dataUri(sharp(art("disc-84"))),
    font,
  ]);
  const room = card.drop ? 430 : 700;
  const lineRows = card.line.length > 50 ? 2 : 1;
  // the plain font is wider
  const size = fitTitle(card.title, room, 290 - 44 * lineRows) * (pixelFont ? 1 : 0.7);

  const image = new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        backgroundImage: `url(${slide})`,
        color: colors.always["slide-ink"],
        fontFamily: "Pixel",
      }}
    >
      <img
        src={badge ?? disc}
        alt=""
        width={252}
        height={252}
        style={{ position: "absolute", left: 81, top: 108, imageRendering: "pixelated" }}
      />
      {!badge && (
        <div
          style={{
            position: "absolute",
            left: 81,
            top: 108,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 252,
            height: 252,
            color: "#e4f1ed",
            fontSize: 160,
          }}
        >
          {card.letter ?? card.title.charAt(0)}
        </div>
      )}
      <div
        style={{
          position: "absolute",
          left: 400,
          top: 66,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 20,
          width: room,
          height: 336,
        }}
      >
        <div style={{ display: "flex", fontSize: size, lineHeight: 0.9 }}>{card.title}</div>
        <div style={{ display: "flex", fontSize: 44, lineHeight: 1, color: colors.day.red }}>
          {card.line}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 48,
          bottom: 44,
          display: "flex",
          fontSize: 60,
          lineHeight: 1,
          color: colors.night.ink,
        }}
      >
        {new URL(baseURL).host}
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: pixelFont ? [{ name: "Pixel", data: pixelFont, style: "normal" }] : undefined,
    },
  );
  // it is only drawn when somebody reads it, so read it here, where problems get caught
  return new Response(await image.arrayBuffer(), { headers: image.headers });
}
