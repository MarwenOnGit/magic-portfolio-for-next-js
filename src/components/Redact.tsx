"use client";

import { ReactNode, useState } from "react";

// Ink bar over a few words; hover/focus (desktop) or tap (touch) declassifies
// them. Styling lives in resources/custom.css (.redact).
export function Redact({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="redact"
      tabIndex={0}
      data-open={open}
      onClick={() => setOpen((o) => !o)}
    >
      {children}
    </span>
  );
}
