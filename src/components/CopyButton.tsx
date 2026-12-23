"use client";

import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState("Copy");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setLabel("Copied");
    } catch {
      setLabel("Can't copy");
    }
    setTimeout(() => setLabel("Copy"), 1500);
  };

  return (
    <button type="button" className="pixel" onClick={copy}>
      <span aria-live="polite">{label}</span>
    </button>
  );
}
