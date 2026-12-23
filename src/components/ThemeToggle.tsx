"use client";

import { useTheme } from "@once-ui-system/core";
import { useEffect, useState } from "react";
import styles from "./ThemeToggle.module.scss";

const modes = [
  { theme: "light", label: "Day" },
  { theme: "dark", label: "Night" },
] as const;

export const ThemeToggle: React.FC = () => {
  const { resolvedTheme, setTheme } = useTheme();
  // the server can't know the visitor's choice; until then CSS marks it (see .scss)
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div role="group" aria-label="Theme" className={styles.toggle}>
      {modes.map(({ theme, label }) => (
        <button
          key={theme}
          type="button"
          data-mode={theme}
          aria-pressed={mounted ? resolvedTheme === theme : undefined}
          onClick={() => setTheme(theme)}
        >
          {label}
        </button>
      ))}
    </div>
  );
};
