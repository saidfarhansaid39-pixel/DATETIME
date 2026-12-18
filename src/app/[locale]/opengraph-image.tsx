import { ImageResponse } from "next/og";

export const alt = "datetimefrom.com — World clock, timezone converter, date calculators & more";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #18181b 0%, #27272a 55%, #3f3f46 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "relative",
            width: 150,
            height: 150,
            marginBottom: 34,
            display: "flex",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 10,
              top: 10,
              width: 130,
              height: 130,
              borderRadius: 9999,
              border: "8px solid #ffffff",
              opacity: 0.95,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 71,
              top: 26,
              width: 8,
              height: 52,
              borderRadius: 8,
              background: "#ffffff",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 71,
              top: 70,
              width: 8,
              height: 44,
              borderRadius: 8,
              background: "#ffffff",
              transformOrigin: "50% 0%",
              transform: "rotate(120deg)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 66,
              top: 66,
              width: 18,
              height: 18,
              borderRadius: 9999,
              background: "#ffffff",
            }}
          />
        </div>

        <div style={{ display: "flex", fontSize: 92, fontWeight: 700, letterSpacing: -3 }}>
          <span>datetimefrom</span>
          <span style={{ color: "#a1a1aa" }}>.com</span>
        </div>

        <div style={{ display: "flex", fontSize: 30, color: "#a1a1aa", marginTop: 18 }}>
          World Clock · Timezone Converter · Date Tools · Calculators
        </div>
      </div>
    ),
    { ...size }
  );
}
