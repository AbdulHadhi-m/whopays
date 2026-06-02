import { ImageResponse } from "next/og"

export const runtime = "edge"

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #1a0a3e 0%, #3b1a8e 30%, #7c3aed 60%, #ec4899 100%)",
          fontFamily: '"Nunito"',
          color: "white",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-120px",
            right: "-80px",
            width: "400px",
            height: "400px",
            borderRadius: "50%",
            background: "rgba(236,72,153,0.15)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-100px",
            left: "-60px",
            width: "350px",
            height: "350px",
            borderRadius: "50%",
            background: "rgba(124,58,237,0.2)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%,-50%)",
            width: "600px",
            height: "600px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(236,72,153,0.08) 0%, transparent 70%)",
          }}
        />
        <div style={{ fontSize: "80px", marginBottom: "10px", lineHeight: 1 }}>🎡</div>
        <h1
          style={{
            fontSize: "72px",
            fontWeight: 900,
            background: "linear-gradient(90deg, #facc15, #ec4899, #7c3aed)",
            backgroundClip: "text",
            color: "transparent",
            margin: 0,
            letterSpacing: "-1px",
          }}
        >
          WhoPay
        </h1>
        <p
          style={{
            fontSize: "28px",
            fontWeight: 700,
            color: "rgba(255,255,255,0.85)",
            margin: "12px 0 0",
            letterSpacing: "0.5px",
          }}
        >
          Spin it. Roll it. You pay it.
        </p>
        <div style={{ fontSize: "48px", marginTop: "16px", lineHeight: 1, display: "flex", gap: "16px" }}>
          <span>🎲</span>
          <span>🎲</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  )
}
