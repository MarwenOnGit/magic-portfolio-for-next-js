// Getting titles to fit. Checked by scripts/check.mts, so no imports in here.

/** "Browsed Machine Writeup" -> "Browsed", "Puppet ProLab Writeup" -> "Puppet" */
export function shortTitle(title: string): string {
  return title.replace(/\s+(machine\s+|pro\s?lab\s+)?write-?up$/i, "").trim() || title;
}

// Letter widths of the pixel font (Jersey 10), counted in its own pixels: 3/56 em each.
const widths: [string, number][] = [
  ["!',.:;I`il|", 3],
  ["1j ", 4],
  ["()[]{}", 5],
  ['"*/L\\ft', 6],
  ["+-0457=?EFJKTkrsy", 7],
  ["<>NYZ", 9],
  ["&MWmw—", 11],
  ["#%@", 12],
];

/** Width of a piece of text in the pixel font, in em. */
export function textWidth(text: string): number {
  let em = 0;
  for (const letter of text) {
    // emoji and symbols aren't in the font, other fonts draw them up to three times as wide
    const other = letter < "\u2190" ? 8 : 24;
    const pixels = widths.find(([letters]) => letters.includes(letter))?.[1] ?? other;
    em += (pixels * 3) / 56 + 0.01; // 0.01 is the letter spacing in custom.css
  }
  return em;
}

/** Width in em of a title's longest word: the title can't get narrower than that. */
export function wordWidth(title: string): number {
  return Math.max(...title.split(/\s+/).map(textWidth));
}

/**
 * Width in em of a title's widest line: `100cqw / titleWidth` is the font size at
 * which it fills its box. Short names stay on one line, long titles take two or three.
 */
export function titleWidth(title: string): number {
  if (title.length <= 14) return textWidth(title);
  return Math.max(wordWidth(title), textWidth(title) / 2.4);
}

/** The largest font size, up to 150px, at which a title fits a box of this size. */
export function fitTitle(title: string, width: number, height: number): number {
  const words = title.split(/\s+/).map(textWidth);
  const space = textWidth(" ");

  for (let size = 150; size > 24; size -= 2) {
    const room = width / size;
    let lines = 1;
    let used = 0;
    for (const word of words) {
      if (used && used + space + word > room) {
        lines++;
        used = 0;
      }
      used += (used && space) + word;
    }
    if (Math.max(...words) <= room && lines * size * 0.9 <= height) return size;
  }
  return 24;
}
