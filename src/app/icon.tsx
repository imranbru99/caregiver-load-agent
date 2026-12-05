import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: "#e6e1da",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: 2,
          padding: 4,
        }}
      >
        <div style={{ width: 3, height: 8, background: "#6f675f" }} />
        <div style={{ width: 3, height: 11, background: "#6f675f" }} />
        <div style={{ width: 3, height: 14, background: "#6f675f" }} />
        <div style={{ width: 3, height: 17, background: "#b8431f" }} />
        <div style={{ width: 3, height: 20, background: "#b8431f" }} />
        <div style={{ width: 3, height: 24, background: "#b8431f" }} />
      </div>
    ),
    size,
  );
}
