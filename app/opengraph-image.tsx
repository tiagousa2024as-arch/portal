import { ImageResponse } from "next/og";

export const alt = "Primeira Geração — cada pagamento vira patrimônio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  const barras = [90, 150, 220, 300];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#1F4D3A", color: "#F4F1EA", padding: 80, flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: -0.5 }}>Primeira Geração</div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.02, maxWidth: 720, letterSpacing: -2 }}>Cada pagamento vira patrimônio.</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 14 }}>
            {barras.map((h) => (
              <div key={h} style={{ width: 54, height: h, borderRadius: 10, background: "#F4F1EA", opacity: 0.35 + h / 500 }} />
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
