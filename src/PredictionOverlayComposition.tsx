import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
} from "remotion";

export type PredictionOverlayProps = {
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
};

export const PredictionOverlayComposition: React.FC<PredictionOverlayProps> = ({
  homeTeam,
  awayTeam,
  homeScore,
  awayScore,
}) => {
  const frame = useCurrentFrame();

  const entrance = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const sweepX = interpolate(frame, [18, 175], [-1100, 1100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const glow = 0.55 + Math.sin(frame / 18) * 0.18;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "transparent",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          position: "relative",
          width: 900,
          padding: "48px 54px 44px",
          boxSizing: "border-box",
          overflow: "hidden",
          borderRadius: 28,
          border: "2px solid rgba(255, 205, 105, 0.9)",
          background: "rgba(8, 13, 24, 0.78)",
          boxShadow: `0 0 ${24 + glow * 22}px rgba(255, 177, 67, ${glow})`,
          opacity: entrance,
          transform: `translateY(${(1 - entrance) * 34}px) scale(${0.96 + entrance * 0.04})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.18) 48%, rgba(255,220,160,0.32) 50%, transparent 68%)",
            transform: `translateX(${sweepX}px)`,
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            position: "relative",
            textAlign: "center",
            color: "#FFD98A",
            fontSize: 36,
            fontWeight: 800,
            letterSpacing: 8,
            marginBottom: 24,
            textShadow: "0 0 18px rgba(255,190,90,0.65)",
          }}
        >
          MATCH PREDICTION
        </div>

        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 28,
            color: "#FFFFFF",
            fontSize: 112,
            fontWeight: 900,
            lineHeight: 1.1,
            textShadow: "0 0 24px rgba(255,205,120,0.5)",
          }}
        >
          <span>{homeScore}</span>
          <span style={{ color: "#FFD98A", fontSize: 88 }}>:</span>
          <span>{awayScore}</span>
        </div>

        <div
          style={{
            position: "relative",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 24,
            marginTop: 26,
            color: "#FFFFFF",
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: 2,
            textAlign: "center",
          }}
        >
          <div style={{ flex: 1 }}>{homeTeam}</div>
          <div style={{ color: "#FFD98A", fontSize: 22 }}>VS</div>
          <div style={{ flex: 1 }}>{awayTeam}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
