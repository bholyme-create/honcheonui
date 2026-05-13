import { ImageResponse } from "@vercel/og";

export const runtime = "edge";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200",
          height: "630",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0a0a0a 0%, #1a0505 50%, #0a0a0a 100%)",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "radial-gradient(circle at 50% 40%, rgba(127,29,29,0.3) 0%, transparent 60%)",
            display: "flex",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div style={{ fontSize: "72px", display: "flex" }}>🔮</div>
          <div
            style={{
              fontSize: "64px",
              fontWeight: "bold",
              color: "white",
              display: "flex",
            }}
          >
            혼천의
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "rgba(252,165,165,0.7)",
              letterSpacing: "0.3em",
              display: "flex",
            }}
          >
            渾 天 儀
          </div>
          <div
            style={{
              fontSize: "24px",
              color: "rgba(255,255,255,0.7)",
              marginTop: "16px",
              display: "flex",
            }}
          >
            사주 · 자미두수 · 점성술 통합 운명 분석
          </div>
          <div
            style={{
              display: "flex",
              gap: "12px",
              marginTop: "24px",
            }}
          >
            {["사주팔자", "자미두수", "서양점성술"].map((label) => (
              <div
                key={label}
                style={{
                  fontSize: "18px",
                  color: "rgba(255,255,255,0.6)",
                  border: "1px solid rgba(127,29,29,0.4)",
                  borderRadius: "9999px",
                  padding: "8px 20px",
                  background: "rgba(0,0,0,0.4)",
                  display: "flex",
                }}
              >
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
