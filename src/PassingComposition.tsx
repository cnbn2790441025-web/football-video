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
      <pattern id="passingGrass" width="180" height="180" patternUnits="userSpaceOnUse">
        <rect width="180" height="90" fill="#176B45" />
        <rect y="90" width="180" height="90" fill="#1B754B" />
      </pattern>
    </defs>
    <rect x="5" y="5" width="890" height="1240" rx="12" fill="url(#passingGrass)" stroke="#E8F4EC" strokeWidth="5" />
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

const Ball: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="18" cx="2" cy="3" fill="rgba(0,0,0,0.3)" />
    <circle r="17" fill="#FFFFFF" stroke="#111827" strokeWidth="2" />
    <path d="M-5 -6 L5 -6 L9 2 L0 8 L-9 2 Z" fill="#111827" />
    <path d="M-5 -6 L-10 -12 L-15 -8 L-13 0 L-9 2" fill="#111827" />
    <path d="M5 -6 L10 -12 L15 -8 L13 0 L9 2" fill="#111827" />
    <path d="M-9 2 L-12 10 L-5 15 L0 8" fill="#111827" />
    <path d="M9 2 L12 10 L5 15 L0 8" fill="#111827" />
  </g>
);

const PassArrow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  opacity: number;
}> = ({ x1, y1, x2, y2, opacity }) => (
  <g opacity={opacity}>
    <path
      d={`M${x1} ${y1} L${x2} ${y2}`}
      fill="none"
      stroke={YELLOW}
      strokeWidth="8"
      strokeDasharray="16 12"
      strokeLinecap="round"
    />
    <path
      d={`M${x2 - 20} ${y2 - 15} L${x2} ${y2} L${x2 - 20} ${y2 + 15}`}
      fill="none"
      stroke={YELLOW}
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

const Passing: React.FC = () => {
  const frame = useCurrentFrame();

  const pass1 = interpolate(frame, [25, 58], [0, 1], clamp);
  const pass2 = interpolate(frame, [68, 101], [0, 1], clamp);
  const pass3 = interpolate(frame, [112, 145], [0, 1], clamp);
  const pass4 = interpolate(frame, [155, 188], [0, 1], clamp);

  const ballX = interpolate(
    frame,
    [0, 25, 58, 68, 101, 112, 145, 155, 188, 210],
    [450, 450, 170, 170, 430, 430, 700, 700, 520, 520],
    clamp,
  );
  const ballY = interpolate(
    frame,
    [0, 25, 58, 68, 101, 112, 145, 155, 188, 210],
    [900, 900, 520, 520, 300, 300, 390, 390, 170, 170],
    clamp,
  );

  const runnerX = interpolate(frame, [0, 58, 101, 145, 188, 210], [600, 600, 500, 610, 520, 520], clamp);
  const runnerY = interpolate(frame, [0, 58, 101, 145, 188, 210], [900, 900, 600, 500, 260, 260], clamp);
  const supportX = interpolate(frame, [0, 58, 101, 145, 188, 210], [250, 250, 300, 430, 430, 430], clamp);
  const supportY = interpolate(frame, [0, 58, 101, 145, 188, 210], [900, 900, 720, 560, 350, 350], clamp);

  const show = (start: number, end: number) =>
    interpolate(frame, [start, start + 7, end - 7, end], [0, 1, 1, 0], clamp);

  const phase =
    frame < 58
      ? "LONG SWITCH TO WING"
      : frame < 112
        ? "FORWARD THROUGH PASS"
        : frame < 155
          ? "ONE-TOUCH COMBINATION"
          : "PASS INTO ATTACKING SPACE";

  const progress = interpolate(frame, [0, 18], [0, 1], clamp);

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
        <div style={{ color: "#FFD84D", fontSize: 25, fontWeight: 900, letterSpacing: 7 }}>
          POSSESSION TACTICS
        </div>
        <div style={{ fontSize: 66, fontWeight: 1000, marginTop: 18, letterSpacing: 2 }}>
          PASSING
        </div>
        <div style={{ color: "#A9BBCB", fontSize: 25, marginTop: 14 }}>
          MOVE THE BALL • SUPPORT TEAMMATES • CREATE OPTIONS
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
            <marker id="passingArrow" markerWidth="8" markerHeight="8" refX="7" refY="4" markerUnits="userSpaceOnUse" orient="auto">
              <path d="M4 1 L7 4 L4 7" fill="none" stroke={YELLOW} strokeWidth="2.5" />
            </marker>
          </defs>

          {/* Opponents */}
          <Player x={280} y={320} color={BLUE} label="7" />
          <Player x={450} y={290} color={BLUE} label="9" />
          <Player x={620} y={320} color={BLUE} label="11" />
          <Player x={350} y={465} color={BLUE} label="8" />
          <Player x={550} y={465} color={BLUE} label="10" />
          <Player x={450} y={835} color={BLUE} label="6" />

          {/* Passing team */}
          <Player x={450} y={900} color={RED} label="6" />
          <Player x={170} y={520} color={RED} label="LW" />
          <Player x={700} y={390} color={RED} label="RW" />
          <Player x={520} y={170} color={RED} label="CF" />
          <Player x={390} y={690} color={RED} label="CM" />
          <Player x={runnerX} y={runnerY} color={RED} label="ST" scale={1.12} />
          <Player x={supportX} y={supportY} color={RED} label="LB" />
          <Player x={300} y={900} color={RED} label="CB" />
          <Player x={600} y={900} color={RED} label="CB" />

          {/* Passing combinations */}
          <PassArrow x1={450} y1={900} x2={170} y2={520} opacity={show(25, 65)} />
          <PassArrow x1={170} y1={520} x2={430} y2={300} opacity={show(68, 108)} />
          <PassArrow x1={430} y1={300} x2={700} y2={390} opacity={show(112, 152)} />
          <PassArrow x1={700} y1={390} x2={520} y2={170} opacity={show(155, 195)} />

          {/* Ball */}
          <Ball x={ballX} y={ballY} />
        </svg>
      </div>

      <div style={{ position: "absolute", bottom: 150, width: "100%", textAlign: "center" }}>
        <div style={{ fontSize: 34, fontWeight: 900, color: YELLOW, letterSpacing: 3 }}>
          {phase}
        </div>
        <div style={{ marginTop: 22, fontSize: 22, color: "#B7C6D5" }}>
          RED: PASSING TEAM • BLUE: OPPONENT
        </div>
        <div style={{ marginTop: 14, fontSize: 18, color: "#71869A" }}>
          ILLUSTRATIVE TACTICAL ANIMATION
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const PassingEntry: React.FC = () => (
  <Composition
    id="Passing"
    component={Passing}
    durationInFrames={210}
    fps={30}
    width={1080}
    height={1920}
  />
);
