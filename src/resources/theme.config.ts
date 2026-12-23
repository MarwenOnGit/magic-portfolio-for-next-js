/**
 * The look of the whole site in one place: pages, code blocks and share cards
 * all take their colours from here. What the site says is in content.tsx.
 */

/** Page colours by day and by night. Which one visitors get first: `style.theme` in once-ui.config.ts. */
export const colors = {
  day: {
    bg: "#edf2f0",
    ink: "#2a090d",
    muted: "#68393d",
    line: "#c6d2cf",
    red: "#b30f1b",
    code: "#132321",
  },
  night: {
    bg: "#170709",
    ink: "#f1e8e5",
    muted: "#c9a6a4",
    line: "#44191e",
    red: "#ff7468",
    code: "#0c1514",
  },
  /** These stay the same when the lights go out. */
  always: {
    blood: "#c4121f",
    "blood-dark": "#8f0c17",
    "code-ink": "#d7e6e2",
    paper: "#f3ead6",
    glass: "#cfe3de",
    frost: "#f4f1e9",
    "slide-ink": "#2a090d",
    "slide-muted": "#4a5f5b",
  },
};

type Difficulty = {
  /** ink on the slide's label */
  color: string;
  /** size of the blood drop, from 1 (a prick) to 5 (a mess) */
  drop: 1 | 2 | 3 | 4 | 5;
};

/**
 * What a slide's label can say, and how much blood that is worth.
 * New difficulty or platform? Add a line here, then use the same word as
 * `difficulty:` at the top of the writeup.
 */
export const difficulties: Record<string, Difficulty> = {
  Easy: { color: "#33690f", drop: 1 },
  Medium: { color: "#8f4700", drop: 2 },
  "Pro Lab": { color: "#5a4a3a", drop: 3 },
  Hard: { color: "#b30f1b", drop: 4 },
  Insane: { color: "#5b1a8c", drop: 5 },
};

/** Any word that isn't listed above, such as a platform's name. */
export const otherDifficulty: Difficulty = { color: "#5a4a3a", drop: 2 };
