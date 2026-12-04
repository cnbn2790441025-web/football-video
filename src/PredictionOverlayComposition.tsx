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

  const glow = 0.55 + Math.sin(frame / 12) * 0.3;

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
          width: 960,
          padding: "28px 34px 26px",
          boxSizing: "border-box",
          overflow: "hidden",
          opacity: entrance,
          transform: `translateY(${(1 - entrance) * 24}px) scale(${0.97 + entrance * 0.03})`,
        }}
      >
        {/* Outer thin border */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            border: `2px solid rgba(255, 210, 125, ${0.75 + glow * 0.2})`,
            pointerEvents: "none",
            boxShadow: `0 0 ${8 + glow * 12}px rgba(255, 190, 95, ${glow * 0.55})`,
          }}
        />

        {/* Inner thin border */}
        <div
          style={{
            position: "absolute",
            inset: 7,
            border: "1px solid rgba(255, 255, 255, 0.72)",
            pointerEvents: "none",
          }}
        />

        {/* Moving light only; no panel fill */}
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            width: 180,
            background:
              "linear-gradient(90deg, transparent, rgba(255,255,255,0.8), rgba(255,220,155,0.95), transparent)",
            filter: "blur(5px)",
            opacity: glow,
            transform: `translateX(${sweepX}px)`,
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            position: "relative",
            textAlign: "center",
            color: "#FFD98A",
            fontSize: 32,
            fontWeight: 900,
            letterSpacing: 7,
            marginBottom: 14,
            textShadow: `0 0 ${12 + glow * 14}px rgba(255,190,90,${glow})`,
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
            gap: 30,
            color: "#FFFFFF",
            fontSize: 112,
            fontWeight: 900,
            lineHeight: 1.05,
            textShadow: `0 0 ${14 + glow * 18}px rgba(255,205,120,${glow})`,
          }}
        >
          <span>{homeScore}</span>
          <span style={{ color: "#FFD98A", fontSize: 82 }}>:</span>
          <span>{awayScore}</span>
        </div>

        <div
          style={{
            position: "relative",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 18,
            marginTop: 16,
            color: "#FFFFFF",
            fontSize: 60,
            fontWeight: 900,
            letterSpacing: 1,
            lineHeight: 1,
            textAlign: "center",
            textShadow: "0 2px 8px rgba(0,0,0,0.85)",
          }}
        >
          <div style={{ flex: 1 }}>{homeTeam}</div>
          <div
            style={{
              color: "#FFD98A",
              fontSize: 22,
              flexShrink: 0,
              textShadow: "0 0 10px rgba(255,190,90,0.8)",
            }}
          >
            VS
          </div>
          <div style={{ flex: 1 }}>{awayTeam}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
