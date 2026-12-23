// Small fixes applied to every post while it is turned into HTML, so posts can be
// written in plain Markdown and still come out right. Checked by scripts/check.mts.
import { slugify as transliterate } from "transliteration";

type Node = {
  type: string;
  /** elements made from Markdown */
  tagName?: string;
  /** tags typed by hand in the .mdx file */
  name?: string | null;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
  align?: (string | null)[];
};

export type Heading = { id: string; label: string; sub: boolean };

function walk(node: Node, visit: (node: Node, parent: Node, index: number) => void) {
  node.children?.forEach((child, i) => {
    walk(child, visit);
    visit(child, node, i);
  });
}

const textOf = (node: Node): string => node.value ?? node.children?.map(textOf).join("") ?? "";
const text = (value: string): Node => ({ type: "text", value });

function slugify(str: string): string {
  return transliterate(str.replace(/&/g, " and "), { lowercase: true, separator: "-" }).replace(
    /--+/g,
    "-",
  );
}

/**
 * Pipe tables: `| a | b |` over `| --- | --- |`. MDX has no tables of its own and
 * would print the pipes.
 * shortcut: tables only, install remark-gfm for task lists, footnotes or ~~strikethrough~~
 */
export function remarkTables() {
  return (tree: Node) =>
    walk(tree, (node, parent, index) => {
      if (node.type !== "paragraph") return;

      // rows > cells > whatever Markdown is in the cell
      const rows: Node[][][] = [[[]]];
      for (const child of node.children ?? []) {
        for (const part of child.type === "text" ? (child.value ?? "").split(/([|\n])/) : [child]) {
          const row = rows[rows.length - 1];
          if (part === "\n") rows.push([[]]);
          else if (part === "|") row.push([]);
          else if (part) row[row.length - 1].push(typeof part === "string" ? text(part) : part);
        }
      }

      const isRuler = (row: Node[][]) => {
        const cells = trimRow(row).map((cell) => cell.map(textOf).join("").trim());
        return row.length > 1 && cells.length > 0 && cells.every((cell) => /^:?-+:?$/.test(cell));
      };
      const ruler = rows.findIndex(isRuler);
      if (ruler < 1) return;

      const align = trimRow(rows[ruler]).map((cell) => {
        const dashes = cell.map(textOf).join("").trim();
        const [left, right] = [dashes.startsWith(":"), dashes.endsWith(":")];
        return left && right ? "center" : right ? "right" : left ? "left" : null;
      });
      const lines = [rows[ruler - 1], ...rows.slice(ruler + 1)].map(trimRow);
      const table: Node = {
        type: "table",
        align,
        children: lines.map((row) => ({
          type: "tableRow",
          children: align.map((_, i) => ({ type: "tableCell", children: trimCell(row[i] ?? []) })),
        })),
      };

      // a line of text right above the table stays a paragraph
      const before = rows
        .slice(0, ruler - 1)
        .flatMap((row) => [
          ...row.flatMap((cell, i) => (i ? [text("|"), ...cell] : cell)),
          text("\n"),
        ]);
      const replacement = before.length
        ? [{ type: "paragraph", children: before.slice(0, -1) }, table]
        : [table];
      parent.children?.splice(index, 1, ...replacement);
    });
}

const isBlank = (cell?: Node[]) => !cell?.some((node) => textOf(node).trim());

/** The outer pipes leave an empty cell at both ends. */
function trimRow(row: Node[][]): Node[][] {
  const from = isBlank(row[0]) ? 1 : 0;
  const to = row.length > 1 && isBlank(row[row.length - 1]) ? -1 : undefined;
  return row.slice(from, to);
}

function trimCell(cell: Node[]): Node[] {
  return cell
    .map((node, i) => {
      if (node.type !== "text") return node;
      let value = node.value ?? "";
      if (i === 0) value = value.trimStart();
      if (i === cell.length - 1) value = value.trimEnd();
      return text(value);
    })
    .filter((node) => node.value !== "");
}

/**
 * Headings, tables and pictures.
 * - The page title is the h1, so a post's headings start at h2 whatever it used.
 * - Every heading gets a unique id and a # link, and is collected for the contents list.
 * - A heading that is really one long command becomes a code block.
 */
export function rehypeArticle(contents: Heading[]) {
  return (tree: Node) => {
    const headings: Node[] = [];

    walk(tree, (node, parent, index) => {
      const only = node.children?.length === 1 ? node.children[0] : undefined;

      if (/^h[1-6]$/.test(node.tagName ?? "")) {
        if (only?.tagName === "code" && textOf(only).length > 40) {
          node.tagName = "pre";
          only.properties = { className: ["language-bash"] };
        } else {
          headings.push(node);
        }
      }

      // <figure> is not allowed inside <p>, the browser would break the paragraph up
      if (node.tagName === "p" && node.children?.some((child) => child.tagName === "img")) {
        node.tagName = "div";
        node.properties = { className: ["pictures"] };
      }

      // wide tables scroll on their own instead of stretching the page
      if ((node.tagName ?? node.name) === "table" && parent.children) {
        parent.children[index] = {
          type: "element",
          tagName: "div",
          properties: { className: ["table"], tabIndex: 0, role: "region", ariaLabel: "Table" },
          children: [node],
        };
      }
    });

    const levels = [...new Set(headings.map((h) => h.tagName as string))].sort();
    const used = new Map<string, number>();
    const all = headings.map((node) => {
      const depth = Math.min(levels.indexOf(node.tagName as string) + 2, 6);
      const label = textOf(node).trim();
      const slug = slugify(label) || "section";
      const count = (used.get(slug) ?? 0) + 1;
      used.set(slug, count);
      const id = count > 1 ? `${slug}-${count}` : slug;

      node.tagName = `h${depth}`;
      node.properties = { ...node.properties, id };
      node.children?.push(text(" "), {
        type: "element",
        tagName: "a",
        properties: { href: `#${id}`, className: ["anchor"], ariaLabel: "Link to this section" },
        children: [text("#")],
      });
      return { id, label, depth };
    });

    // the second level joins in while the list still fits next to the text
    const top = all.filter((h) => h.label && h.depth === 2);
    const topTwo = all.filter((h) => h.label && h.depth <= 3);
    for (const { id, label, depth } of topTwo.length <= 24 ? topTwo : top) {
      contents.push({ id, label, sub: depth > 2 });
    }
  };
}
