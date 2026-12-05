import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
} from "remotion";

export type PredictionOverlayProps = {
  prediction: string;
};

export const PredictionOverlayComposition: React.FC<PredictionOverlayProps> = ({
  prediction,
}) => {
  const frame = useCurrentFrame();

  const progress = interpolate(frame, [0, 12, 127, 136], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const scale = interpolate(frame, [0, 12], [0.7, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const sweep = ((frame * 14) % 700) - 350;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "transparent",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "Arial, sans-serif",
        opacity: progress,
        transform: `scale(${scale})`,
      }}
    >
      <div
        style={{
          position: "relative",
          width: "86%",
          padding: "38px 20px",
          boxSizing: "border-box",
          borderRadius: 24,
          border: "2px solid rgba(255,190,60,0.9)",
          background:
            "linear-gradient(135deg, rgba(20,4,10,0.96), rgba(3,7,16,0.96))",
          textAlign: "center",
          boxShadow: "0 0 35px rgba(255,50,35,0.45)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "relative",
            zIndex: 1,
            fontFamily: "Arial, Helvetica, sans-serif",
            lineHeight: 1.05,
            color: "#FFD36A",
            fontSize: 32,
            letterSpacing: 5,
            textShadow: "0 0 20px rgba(255,190,60,0.9)",
          }}
        >
          MATCH PREDICTION
        </div>

        <div
          style={{
            position: "relative",
            zIndex: 1,
            height: 4,
            margin: "26px auto",
            width: "75%",
            background:
              "linear-gradient(90deg, transparent, #FF3434, #FFD36A, transparent)",
            transform: `translateX(${sweep}px)`,
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 1,
            minHeight: 44,
            fontFamily: "Arial, Helvetica, sans-serif",
            lineHeight: 1.05,
            color: "#FFFFFF",
            fontSize: 42,
            fontWeight: 900,
            letterSpacing: 2,
            textShadow: "0 0 22px rgba(255,45,45,0.95)",
          }}
        >
          {prediction || ""}
        </div>
      </div>
    </AbsoluteFill>
  );
};
