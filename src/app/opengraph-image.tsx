import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Washing Machine Repair in Kakinada — Inti Tarun Services";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const logoBuffer = await readFile(join(process.cwd(), "public", "my logo.png"));
  const logoBase64 = `data:image/png;base64,${logoBuffer.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #0F172A 0%, #1E293B 65%, #0C4A6E 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <img
              src={logoBase64}
              alt="Inti Tarun Services"
              width={96}
              height={64}
              style={{
                borderRadius: 12,
                objectFit: "contain",
                backgroundColor: "#000000",
                border: "1px solid rgba(148, 163, 184, 0.35)",
              }}
            />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  color: "#FFFFFF",
                  letterSpacing: "-0.01em",
                }}
              >
                Inti Tarun Services
              </span>
              <span style={{ fontSize: 18, color: "#7DD3FC", fontWeight: 600 }}>
                All Over Kakinada • Andhra Pradesh
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 20px",
              borderRadius: 999,
              backgroundColor: "rgba(21, 128, 61, 0.9)",
              fontSize: 20,
              fontWeight: 700,
              color: "#FFFFFF",
            }}
          >
            WhatsApp Enquiry Only
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 980 }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.025em",
              color: "#FFFFFF",
            }}
          >
            Washing Machine Repair in Kakinada
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.35,
              color: "#CBD5E1",
              fontWeight: 500,
            }}
          >
            Connect with independent local technicians for Top Load, Front Load,
            Semi-Automatic, Washer Dryer Combo, Installation &amp; Maintenance.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(148, 163, 184, 0.3)",
            paddingTop: 24,
            width: "100%",
            fontSize: 22,
            color: "#E2E8F0",
          }}
        >
          <span>No physical shop • Confirm availability &amp; charges before work begins</span>
          <span style={{ color: "#38BDF8", fontWeight: 700 }}>+91 98481 51735</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
