import { ImageResponse } from "next/og";
import { baseURL, person } from "@/resources";

export const runtime = "nodejs";

// Social share card in the dossier style: carbon paper, ruled red margin,
// typed metadata, the title set wide and heavy, and a rubber stamp.
export async function GET(request: Request) {
  let url = new URL(request.url);
  let title = url.searchParams.get("title") || "Portfolio";

  async function loadGoogleFont(font: string) {
    const url = `https://fonts.googleapis.com/css2?family=${font}`;
    const css = await (await fetch(url)).text();
    const resource = css.match(/src: url\((.+)\) format\('(opentype|truetype)'\)/);

    if (resource) {
      const response = await fetch(resource[1]);
      if (response.status == 200) {
        return await response.arrayBuffer();
      }
    }

    throw new Error("failed to load font data");
  }

  const ink = "#ebe5d6";
  const muted = "#8f897c";
  const signal = "#ff4a33";
  const host = baseURL.replace(/^https?:\/\//, "");
  const titleSize = title.length > 28 ? 84 : title.length > 16 ? 110 : 150;

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        position: "relative",
        width: "100%",
        height: "100%",
        padding: "64px 72px 56px 120px",
        background: "#12110f",
        color: ink,
        fontFamily: "Courier Prime",
      }}
    >
      {/* double red margin rule */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 64,
          width: 6,
          borderLeft: `2px solid ${signal}`,
          borderRight: `2px solid ${signal}`,
          opacity: 0.5,
        }}
      />
      <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 26,
            letterSpacing: 4,
            color: muted,
          }}
        >
          <span>FILE Nº 0x6D / SUBJECT: {person.name.toUpperCase()}</span>
          <span style={{ color: "#12110f", background: signal, padding: "0 10px" }}>PUBLIC</span>
        </div>
        <div
          style={{
            display: "flex",
            height: 5,
            marginTop: 20,
            borderTop: `1px solid ${muted}`,
            borderBottom: `1px solid ${muted}`,
          }}
        />

        <div
          style={{
            display: "flex",
            flex: 1,
            alignItems: "center",
            fontFamily: "Archivo",
            fontSize: titleSize,
            lineHeight: 0.95,
            letterSpacing: -2,
            textTransform: "uppercase",
          }}
        >
          {title}
        </div>

        <div
          style={{
            display: "flex",
            height: 5,
            borderTop: `1px solid ${muted}`,
            borderBottom: `1px solid ${muted}`,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 28,
            marginTop: 28,
          }}
        >
          <img
            src={baseURL + person.avatar}
            width={96}
            height={96}
            style={{ objectFit: "cover", border: `4px solid ${ink}` }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: 3 }}>
              {person.name.toUpperCase()}
            </span>
            <span style={{ fontSize: 24, letterSpacing: 3, color: muted }}>
              {person.role.toUpperCase()} · {host}
            </span>
          </div>
        </div>
      </div>

      {/* rubber stamp */}
      <div
        style={{
          position: "absolute",
          right: 72,
          bottom: 150,
          display: "flex",
          padding: "10px 22px",
          border: `5px solid ${signal}`,
          color: signal,
          fontFamily: "Archivo",
          fontSize: 34,
          letterSpacing: 4,
          transform: "rotate(-9deg)",
          opacity: 0.9,
        }}
      >
        CASE FILE
      </div>
    </div>,
    {
      width: 1280,
      height: 720,
      fonts: [
        {
          name: "Archivo",
          data: await loadGoogleFont("Archivo:wdth,wght@125,800"),
          style: "normal",
          weight: 800,
        },
        {
          name: "Courier Prime",
          data: await loadGoogleFont("Courier+Prime:wght@400"),
          style: "normal",
          weight: 400,
        },
        {
          name: "Courier Prime",
          data: await loadGoogleFont("Courier+Prime:wght@700"),
          style: "normal",
          weight: 700,
        },
      ],
    },
  );
}
