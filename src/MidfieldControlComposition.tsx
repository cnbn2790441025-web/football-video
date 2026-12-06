import React from "react";
import {
  AbsoluteFill,
  Composition,
  interpolate,
  useCurrentFrame,
} from "remotion";

const BLUE = "#168BFF";
const RED = "#F04444";
const WHITE = "#FFFFFF";
const GREEN = "#176B43";

const Pitch: React.FC = () => (
  <svg viewBox="0 0 900 1250" width="100%" height="100%">
    <defs>
      <pattern id="midfieldGrass" width="180" height="180" patternUnits="userSpaceOnUse">
        <rect width="180" height="180" fill="#176B43" />
        <rect width="90" height="180" fill="#1B754A" />
      </pattern>
    </defs>
    <rect x="12" y="12" width="876" height="1226" rx="12" fill="url(#midfieldGrass)" stroke="white" strokeWidth="7" />
    <path d="M12 625 H888" stroke="white" strokeWidth="6" />
    <circle cx="450" cy="625" r="115" fill="none" stroke="white" strokeWidth="6" />
    <circle cx="450" cy="625" r="7" fill="white" />
    <rect x="205" y="12" width="490" height="175" fill="none" stroke="white" strokeWidth="6" />
    <rect x="325" y="12" width="250" height="75" fill="none" stroke="white" strokeWidth="6" />
    <rect x="205" y="1063" width="490" height="175" fill="none" stroke="white" strokeWidth="6" />
    <rect x="325" y="1163" width="250" height="75" fill="none" stroke="white" strokeWidth="6" />
    <path d="M350 187 Q450 270 550 187 M350 1063 Q450 980 550 1063" fill="none" stroke="white" strokeWidth="6" />
  </svg>
);

const Player: React.FC<{
  x: number;
  y: number;
  color: string;
  label: string;
  opacity?: number;
}> = ({ x, y, color, label, opacity = 1 }) => (
  <g opacity={opacity}>
    <circle cx={x} cy={y} r="35" fill={color} stroke="white" strokeWidth="6" />
    <text x={x} y={y + 9} textAnchor="middle" fill="white" fontSize="23" fontWeight="900">
      {label}
    </text>
  </g>
);

const Ball: React.FC<{ x: number; y: number; opacity?: number }> = ({
  x,
  y,
  opacity = 1,
}) => (
  <g opacity={opacity}>
    <circle cx={x} cy={y} r="15" fill="white" stroke="#17202A" strokeWidth="4" />
    <path d={`M${x - 8} ${y} L${x + 8} ${y} M${x} ${y - 8} L${x} ${y + 8}`} stroke="#17202A" strokeWidth="3" />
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
      stroke="#FFE66D"
      strokeWidth="8"
      strokeDasharray="16 12"
      strokeLinecap="round"
    />
    <path
      d={`M${x2 - 20} ${y2 - 15} L${x2} ${y2} L${x2 - 20} ${y2 + 15}`}
      fill="none"
      stroke="#FFE66D"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

const MidfieldControl: React.FC = () => {
  const frame = useCurrentFrame();

  const phase = (start: number, end: number) =>
    interpolate(frame, [start, end], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  const pass1 = phase(30, 62);
  const pass2 = phase(82, 114);
  const pass3 = phase(137, 170);
  const progress = phase(170, 205);

  const ball1 = {
    x: interpolate(frame, [0, 30, 62, 210], [450, 450, 315, 315]),
    y: interpolate(frame, [0, 30, 62, 210], [625, 625, 540, 540]),
  };
  const ball2 = {
    x: interpolate(frame, [82, 114, 210], [315, 575, 575]),
    y: interpolate(frame, [82, 114, 210], [540, 690, 690]),
  };
  const ball3 = {
    x: interpolate(frame, [137, 170, 210], [575, 450, 450]),
    y: interpolate(frame, [137, 170, 210], [690, 430, 430]),
  };

  const ball = frame < 82 ? ball1 : frame < 137 ? ball2 : ball3;

  const show = (start: number, end: number) =>
    interpolate(frame, [start, start + 8, end - 8, end], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    <AbsoluteFill style={{ backgroundColor: "#07111D", color: WHITE, fontFamily: "Arial, sans-serif" }}>
      <AbsoluteFill style={{ padding: "92px 54px 70px" }}>
        <div style={{ textAlign: "center", letterSpacing: 5, fontSize: 27, color: "#8FC7FF", fontWeight: 800 }}>
          POSSESSION TACTICS
        </div>
        <div style={{ textAlign: "center", fontSize: 65, fontWeight: 900, marginTop: 18 }}>
          MIDFIELD CONTROL
        </div>
        <div style={{ textAlign: "center", fontSize: 23, color: "#D3E4F5", marginTop: 18, letterSpacing: 2 }}>
          KEEP THE BALL • CREATE PASSING LANES • PROGRESS FORWARD
        </div>

        <div
          style={{
            position: "absolute",
            left: 55,
            top: 390,
            width: 970,
            height: 1190,
            overflow: "hidden",
            borderRadius: 22,
            boxShadow: "0 0 35px rgba(0,0,0,.5)",
          }}
        >
          <Pitch />
          <svg
            viewBox="0 0 900 1250"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
          >
            {/* Opposition shape */}
            <Player x={280} y={320} color={RED} label="7" />
            <Player x={450} y={290} color={RED} label="9" />
            <Player x={620} y={320} color={RED} label="11" />
            <Player x={350} y={465} color={RED} label="8" />
            <Player x={550} y={465} color={RED} label="10" />
            <Player x={450} y={835} color={RED} label="6" />

            {/* Possession team: midfield triangle and support */}
            <Player x={450} y={625} color={BLUE} label="6" />
            <Player x={315} y={540} color={BLUE} label="8" />
            <Player x={575} y={690} color={BLUE} label="10" />
            <Player x={205} y={735} color={BLUE} label="LB" />
            <Player x={695} y={735} color={BLUE} label="RB" />
            <Player x={450} y={430} color={BLUE} label="9" />
            <Player x={300} y={900} color={BLUE} label="CB" />
            <Player x={600} y={900} color={BLUE} label="CB" />

            {/* Passing lanes */}
            <PassArrow x1={450} y1={625} x2={315} y2={540} opacity={show(30, 72)} />
            <PassArrow x1={315} y1={540} x2={575} y2={690} opacity={show(82, 126)} />
            <PassArrow x1={575} y1={690} x2={450} y2={430} opacity={show(137, 178)} />
            <PassArrow x1={450} y1={430} x2={450} y2={245} opacity={show(178, 210)} />

            {/* Midfield control zone */}
            <ellipse
              cx="450"
              cy="625"
              rx="245"
              ry="235"
              fill="none"
              stroke="#FFE66D"
              strokeWidth="5"
              strokeDasharray="15 15"
              opacity={0.65}
            />
            <Ball x={ball.x} y={ball.y} />
            <g opacity={progress}>
              <path d="M450 430 L450 245" stroke="#FFE66D" strokeWidth="7" strokeDasharray="14 12" />
            </g>
          </svg>
        </div>

        <div style={{ position: "absolute", bottom: 155, left: 70, right: 70, textAlign: "center" }}>
          <div style={{ fontSize: 31, fontWeight: 900, color: "#FFE66D" }}>
            {frame < 35
              ? "ESTABLISH THE MIDFIELD TRIANGLE"
              : frame < 82
              ? "CIRCULATE POSSESSION"
              : frame < 137
              ? "SWITCH THE PASSING ANGLE"
              : frame < 178
              ? "CREATE SPACE BETWEEN THE LINES"
              : "PROGRESS INTO THE ATTACKING THIRD"}
          </div>
          <div style={{ marginTop: 25, fontSize: 22, color: "#D5E2EF" }}>
            BLUE: POSSESSION TEAM　 •　 RED: OPPONENT
          </div>
          <div style={{ marginTop: 14, fontSize: 17, color: "#8DA5BA", letterSpacing: 2 }}>
            ILLUSTRATIVE TACTICAL ANIMATION
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MidfieldControlEntry: React.FC = () => (
  <Composition
    id="MidfieldControl"
    component={MidfieldControl}
    durationInFrames={210}
    fps={30}
    width={1080}
    height={1920}
  />
);
