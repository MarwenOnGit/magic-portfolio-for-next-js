import Prism from "prismjs";
import loadLanguages from "prismjs/components/index";
import { CopyButton } from "./CopyButton";
import styles from "./CodeBlock.module.scss";

loadLanguages.silent = true;

// Names Prism doesn't know but posts use.
const aliases: Record<string, string> = { zsh: "bash", console: "bash", ps1: "powershell" };

// A block of code or tool output, coloured while the page is built. Any language
// Prism has works; without one (or with an unknown one) it's plain text.
export function CodeBlock({ code, language = "" }: { code: string; language?: string }) {
  const name = aliases[language] ?? language;
  if (name) loadLanguages(name);
  const grammar = Prism.languages[name];

  return (
    <div className={styles.block}>
      {/* focusable, so long lines can be scrolled with the keyboard */}
      <pre tabIndex={0}>
        {grammar ? (
          // Prism escapes the code, and it comes from our own .mdx files
          <code dangerouslySetInnerHTML={{ __html: Prism.highlight(code, grammar, name) }} />
        ) : (
          <code>{code}</code>
        )}
      </pre>
      <CopyButton text={code} />
    </div>
  );
}
