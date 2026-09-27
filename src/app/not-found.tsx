import Link from "next/link";
import { Column } from "@once-ui-system/core";
import { Redact } from "@/components/Redact";

export default function NotFound() {
  return (
    <Column as="section" fill center gap="24" paddingY="80" style={{ textAlign: "center" }}>
      <span className="dossier-label">
        Error <strong className="dossier-signal">404</strong> — file not found
      </span>
      <h1 className="dossier-title" style={{ fontSize: "clamp(3rem, 12vw, 8rem)" }}>
        <Redact>Missing</Redact>
      </h1>
      <p className="dossier-label">
        This record was never filed, or it has been <strong>destroyed</strong>.
      </p>
      <span className="stamp" style={{ fontSize: "1.5rem" }}>
        Not on record
      </span>
      <Link href="/" className="dossier-label dossier-signal">
        ← Back to the index
      </Link>
    </Column>
  );
}
