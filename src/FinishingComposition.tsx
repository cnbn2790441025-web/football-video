import React from "react";
import {
  AbsoluteFill,
  Composition,
  interpolate,
  useCurrentFrame,
} from "remotion";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const RED = "#F04452";
const BLUE = "#398BFF";
const WHITE = "#FFFFFF";
const YELLOW = "#FFD84D";

const Pitch: React.FC = () => (
  <svg viewBox="0 0 900 1250" width="100%" height="100%">
    <defs>
      <pattern id="finishingGrass" width="180" height="180" patternUnits="userSpaceOnUse">
        <rect width="180" height="90" fill="#176B45" />
        <rect y="90" width="180" height="90" fill="#1B754B" />
      </pattern>
  </defs>
    <rect x="5" y="5" width="890" height="1240" rx="12" fill="url(#finishingGrass)" stroke="#E8F4EC" strokeWidth="5" />
    <line x1="5" y1="625" x2="895" y2="625" stroke="#E8F4EC" strokeWidth="4" />
    <circle cx="450" cy="625" r="110" fill="none" stroke="#E8F4EC" strokeWidth="4" />
    <circle cx="450" cy="625" r="7" fill="#E8F4EC" />
    <rect x="190" y="5" width="520" height="190" fill="none" stroke="#E8F4EC" strokeWidth="4" />
    <rect x="315" y="5" width="270" height="75" fill="none" stroke="#E8F4EC" strokeWidth="4" />
    <rect x="190" y="1055" width="520" height="190" fill="none" stroke="#E8F4EC" strokeWidth="4" />
    <rect x="315" y="1170" width="270" height="75" fill="none" stroke="#E8F4EC" strokeWidth="4" />
    <path d="M190 195 Q450 320 710 195" fill="none" stroke="#E8F4EC" strokeWidth="3" />
    <path d="M190 1055 Q450 930 710 1055" fill="none" stroke="#E8F4EC" strokeWidth="3" />
  </svg>
);

const Player: React.FC<{
  x: number;
  y: number;
  color: string;
  label?: string;
  scale?: number;
}> = ({ x, y, color, label, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <circle r="30" cx="3" cy="5" fill="rgba(0,0,0,0.25)" />
    <circle r="27" fill={color} stroke="#FFFFFF" strokeWidth="5" />
    <circle r="8" fill="#FFFFFF" opacity="0.9" />
    {label && (
      <text y="53" textAnchor="middle" fill="#FFFFFF" fontSize="21" fontWeight="900">
        {label}
      </text>
    )}
  </g>
);

const Ball: React.FC<{ x: number; y: number; scale?: number }> = ({
  x,
  y,
  scale = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <circle r="18" cx="2" cy="3" fill="rgba(0,0,0,0.3)" />
    <circle r="17" fill="#FFFFFF" stroke="#111827" strokeWidth="2" />
    <path d="M-5 -6 L5 -6 L9 2 L0 8 L-9 2 Z" fill="#111827" />
    <path d="M-5 -6 L-10 -12 L-15 -8 L-13 0 L-9 2" fill="#111827" />
    <path d="M5 -6 L10 -12 L15 -8 L13 0 L9 2" fill="#111827" />
    <path d="M-9 2 L-12 10 L-5 15 L0 8" fill="#111827" />
    <path d="M9 2 L12 10 L5 15 L0 8" fill="#111827" />
  </g>
);

const Arrow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  opacity: number;
  color?: string;
}> = ({ x1, y1, x2, y2, opacity, color = YELLOW }) => (
  <g opacity={opacity}>
    <path
      d={`M${x1} ${y1} L${x2} ${y2}`}
      fill="none"
      stroke={color}
      strokeWidth="8"
      strokeDasharray="16 12"
      strokeLinecap="round"
    />
    <path
      d={`M${x2 - 20} ${y2 - 15} L${x2} ${y2} L${x2 - 20} ${y2 + 15}`}
      fill="none"
      stroke={color}
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

const Finishing: React.FC = () => {
  const frame = useCurrentFrame();

  const show = (start: number, end: number) =>
    interpolate(frame, [start, start + 6, end - 6, end], [0, 1, 1, 0], clamp);

  const ballX = interpolate(
    frame,
    [0, 30, 55, 85, 112, 145, 170, 210],
    [350, 350, 470, 470, 450, 450, 450, 450],
    clamp,
  );
  const ballY = interpolate(
    frame,
    [0, 30, 55, 85, 112, 145, 170, 210],
    [650, 650, 420, 420, 260, 260, 80, 80],
    clamp,
  );

  const strikerX = interpolate(frame, [0, 55, 85, 112, 145, 170, 210], [520, 520, 480, 450, 450, 450, 450], clamp);
  const strikerY = interpolate(frame, [0, 55, 85, 112, 145, 170, 210], [650, 650, 500, 350, 350, 350, 350], clamp);
  const keeperX = interpolate(frame, [0, 145, 170, 210], [450, 450, 390, 390], clamp);
  const keeperY = interpolate(frame, [0, 145, 170, 210], [115, 115, 95, 95], clamp);

  const shotPulse = interpolate(frame, [145, 160, 180, 210], [0.25, 1, 0.45, 0.8], clamp);
  const progress = interpolate(frame, [0, 18], [0, 1], clamp);

  const phase =
    frame < 55
      ? "FINAL PASS INTO THE BOX"
      : frame < 112
        ? "STRIKER ATTACKS THE SPACE"
        : frame < 155
          ? "PREPARE THE SHOT"
          : "STRIKE THE TARGET";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07111D",
        color: WHITE,
        fontFamily: "Arial, sans-serif",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", top: 95, width: "100%", textAlign: "center" }}>
        <div style={{ color: YELLOW, fontSize: 25, fontWeight: 900, letterSpacing: 7 }}>
          POSSESSION TACTICS
        </div>
        <div style={{ fontSize: 66, fontWeight: 1000, marginTop: 18, letterSpacing: 2 }}>
          FINISHING
        </div>
        <div style={{ color: "#A9BBCB", fontSize: 25, marginTop: 14 }}>
          CREATE THE CHANCE • ATTACK THE BOX • FINISH
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 55,
          top: 390,
          width: 970,
          height: 1190,
          border: "3px solid rgba(255,255,255,0.18)",
          borderRadius: 28,
          overflow: "hidden",
          opacity: progress,
          boxShadow: "0 25px 80px rgba(0,0,0,0.4)",
        }}
      >
        <Pitch />
        <svg viewBox="0 0 900 1250" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <defs>
            <radialGradient id="targetGlow">
              <stop offset="0%" stopColor="#FFD84D" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#FFD84D" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Goal target */}
          <ellipse cx="450" cy="78" rx="135" ry="65" fill="url(#targetGlow)" opacity={shotPulse} />
          <rect x="315" y="5" width="270" height="75" fill="none" stroke={YELLOW} strokeWidth="7" opacity={shotPulse} />
          <path d="M315 5 L585 80 M585 5 L315 80" stroke="#FFFFFF" strokeWidth="2" opacity={shotPulse * 0.45} />

          {/* Opponents */}
          <Player x={280} y={260} color={BLUE} label="4" />
          <Player x={620} y={260} color={BLUE} label="5" />
          <Player x={350} y={420} color={BLUE} label="2" />
          <Player x={550} y={420} color={BLUE} label="3" />
          <Player x={keeperX} y={keeperY} color={BLUE} label="GK" scale={1.1} />

          {/* Attacking team */}
          <Player x={350} y={650} color={RED} label="CM" />
          <Player x={650} y={620} color={RED} label="RW" />
          <Player x={strikerX} y={strikerY} color={RED} label="ST" scale={1.15} />
          <Player x={250} y={520} color={RED} label="LW" />
          <Player x={450} y={780} color={RED} label="6" />

          {/* Final pass and shot */}
          <Arrow x1={350} y1={650} x2={470} y2={420} opacity={show(25, 60)} />
          <Arrow x1={470} y1={420} x2={450} y2={260} opacity={show(65, 105)} />
          <Arrow x1={450} y1={260} x2={450} y2={80} opacity={show(145, 185)} color="#FF5A4E" />

          <Ball x={ballX} y={ballY} scale={frame >= 155 ? 0.85 : 1} />
        </svg>
      </div>

      <div style={{ position: "absolute", bottom: 150, width: "100%", textAlign: "center" }}>
        <div style={{ fontSize: 34, fontWeight: 900, color: YELLOW, letterSpacing: 3 }}>
          {phase}
        </div>
        <div style={{ marginTop: 22, fontSize: 22, color: "#B7C6D5" }}>
          RED: ATTACKING TEAM • BLUE: DEFENDING TEAM
        </div>
        <div style={{ marginTop: 14, fontSize: 18, color: "#71869A" }}>
          ILLUSTRATIVE TACTICAL ANIMATION
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const FinishingEntry: React.FC = () => (
  <Composition
    id="Finishing"
    component={Finishing}
    durationInFrames={210}
    fps={30}
    width={1080}
    height={1920}
  />
);
