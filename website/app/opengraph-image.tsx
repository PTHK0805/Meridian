import { ImageResponse } from "next/og";

export const alt = "Meridian — A world of time, one little window";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          padding: "64px 70px",
          background: "#0c0f16",
          color: "#eef1f8",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <svg
          width="640"
          height="640"
          viewBox="0 0 640 640"
          style={{ position: "absolute", right: "-20px", top: "-5px" }}
        >
          <circle cx="320" cy="320" r="260" fill="none" stroke="#242c42" strokeWidth="2" />
          <ellipse cx="320" cy="320" rx="135" ry="260" fill="none" stroke="#242c42" strokeWidth="2" />
          <ellipse cx="320" cy="320" rx="48" ry="260" fill="none" stroke="#242c42" strokeWidth="2" />
          <path d="M60 320h520M90 200h460M90 440h460" fill="none" stroke="#242c42" strokeWidth="2" />
          <path d="M320 60a260 260 0 0 1 260 260" fill="none" stroke="#7d8cff" strokeWidth="3" />
          <circle cx="533" cy="158" r="7" fill="#7d8cff" />
        </svg>

        <div style={{ display: "flex", flexDirection: "column", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <svg width="48" height="48" viewBox="0 0 40 40">
              <rect width="40" height="40" rx="11" fill="#192131" />
              <path
                d="M10.5 28.5C7.7 24.4 7.4 17.4 11.2 12L20 22.1L28.8 12C32.6 17.4 32.3 24.4 29.5 28.5"
                fill="none"
                stroke="#b9c1ff"
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div style={{ display: "flex", marginLeft: "15px", fontSize: "34px", fontWeight: 700 }}>meridian</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: "93px", fontSize: "66px", fontWeight: 700, letterSpacing: "-3px", lineHeight: 1.08 }}>
            <div style={{ display: "flex" }}>A world of time.</div>
            <div style={{ display: "flex" }}>One little window.</div>
          </div>
          <div style={{ display: "flex", marginTop: "38px", color: "#a0a8ba", fontSize: "22px" }}>
            World clocks, meetings, and reminders for your desktop.
          </div>
          <div style={{ display: "flex", alignItems: "center", marginTop: "45px", color: "#b9c1ff", fontSize: "18px" }}>
            Free and open source for Windows and macOS
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            right: "160px",
            top: "137px",
            width: "280px",
            height: "355px",
            display: "flex",
            flexDirection: "column",
            padding: "27px",
            border: "1px solid #333c52",
            borderRadius: "22px",
            background: "#151c2a",
            boxShadow: "0 25px 70px rgba(0,0,0,.35)",
          }}
        >
          <div style={{ display: "flex", color: "#b9c1ff", fontSize: "18px" }}>Yangon</div>
          <div style={{ display: "flex", alignItems: "baseline", marginTop: "22px", fontSize: "72px", fontWeight: 700, letterSpacing: "-4px" }}>
            08:43
            <div style={{ display: "flex", marginLeft: "12px", color: "#7d8cff", fontSize: "25px", letterSpacing: "0" }}>12</div>
          </div>
          <div style={{ display: "flex", marginTop: "10px", color: "#929bad", fontSize: "15px" }}>Friday, November 27</div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "43px", fontSize: "17px" }}><div>London</div><div>02:13</div></div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "25px", fontSize: "17px" }}><div>New York</div><div>21:13</div></div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "25px", fontSize: "17px" }}><div>Tokyo</div><div>11:13</div></div>
        </div>
      </div>
    ),
    size,
  );
}
