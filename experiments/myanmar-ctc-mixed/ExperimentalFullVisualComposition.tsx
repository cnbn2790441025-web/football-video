import React from "react";
import { ExperimentalSubtitleOverlay } from "./ExperimentalSubtitleOverlay";
import preview from "./preview-generated.json";
import matchData from "../../src/matchData.json";
import activeCaptions from "../../src/activeCaptions.json";
import activeCues from "../../src/activeCues.json";
import activeResults from "../../src/activeResults.json";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";




const gold = "#F7D900";

const Text: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  weight?: number;
  style?: React.CSSProperties;
}> = ({ children, size = 48, color = "#FFFFFF", weight = 900, style }) => (
  <div
    style={{
      fontFamily: "Arial, Helvetica, sans-serif",
      fontSize: size,
      fontWeight: weight,
      color,
      lineHeight: 1.05,
      letterSpacing: -1,
      ...style,
    }}
  >
    {children}
  </div>
);


const ScoreHeader: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 70,
      left: 65,
      right: 65,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "22px 28px",
      background: "rgba(5,8,16,0.78)",
      border: "2px solid rgba(255,255,255,0.28)",
      borderRadius: 18,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      {matchData.homeLogo ? <Img src={staticFile(matchData.homeLogo)} style={{ width: 92, height: 92, objectFit: "contain" }} /> : <Text size={24}>{matchData.homeShort}</Text>}
      <Text size={30} style={{ fontWeight: 800 }}>{matchData.homeShort}</Text>
    </div>
    <div style={{ textAlign: "center" }}>
      <Text size={34} color={gold}>VS</Text>
      <Text size={18} color="#D8DCE5" style={{ marginTop: 7, letterSpacing: 3 }}>MATCH PREVIEW</Text>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <Text size={30} style={{ fontWeight: 800 }}>{matchData.awayShort}</Text>
      {matchData.awayLogo ? <Img src={staticFile(matchData.awayLogo)} style={{ width: 92, height: 92, objectFit: "contain" }} /> : <Text size={24}>{matchData.awayShort}</Text>}
    </div>
  </div>
);


type TacticalType = "press" | "midfield" | "counter" | "attack" | "high-press" | "low-block" | "wing-overload" | "defensive-stability" | "ball-retention" | "finishing" | "passing";

const tacticalScenes: {
  from: number;
  duration: number;
  type: TacticalType;
  title: string;
  subtitle: string;
}[] = [
  { from: 489, duration: 171, type: "press", title: `${matchData.homeShort} PRESSING`, subtitle: "Close passing lanes • force play wide" },
  { from: 660, duration: 210, type: "attack", title: `${matchData.awayShort} ATTACK`, subtitle: "Create chances • exploit attacking space" },
  { from: 870, duration: 306, type: "midfield", title: "MIDFIELD BATTLE", subtitle: "Possession • pressure • transitions" },
  { from: 1176, duration: 249, type: "counter", title: `${matchData.awayShort} COUNTER-ATTACK`, subtitle: "Win possession • attack open space" },
];

export const TacticalGraphic: React.FC<{
  type: TacticalType;
  title: string;
  subtitle: string;
}> = ({ type, title, subtitle }) => {
  const frame = useCurrentFrame();
  const pulse = 0.88 + Math.sin(frame / 7) * 0.12;
  const zoom = interpolate(frame, [0, 90], [1, 1.06], { extrapolateRight: "clamp" });
  const zoomDrop = (zoom - 1) * 410;

  if (type === "wing-overload") {
    return (
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: "rgba(2,8,20,0.24)" }}>
        <div style={{
          position: "absolute", top: 520, width: 900, height: 820, padding: 28,
          boxSizing: "border-box", borderRadius: 28, overflow: "hidden",
          background: "linear-gradient(145deg, rgba(3,24,22,0.98), rgba(5,48,37,0.96))",
          border: "2px solid rgba(75,220,150,0.9)",
          boxShadow: "0 0 42px rgba(35,210,130,0.2)",
          transform: `translateY(${zoomDrop}px) scale(${zoom})`,
          transformOrigin: "center top",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ color: "#6FFFC0", fontSize: 22, fontWeight: 900, letterSpacing: 3 }}>ATTACKING PATTERN</div>
            <div style={{ color: "#FFFFFF", fontSize: 18, fontWeight: 800 }}>{matchData.homeShort} · {matchData.awayShort}</div>
          </div>
          <div style={{ color: "#FFFFFF", fontSize: 36, fontWeight: 900, marginTop: 18, lineHeight: 1.1 }}>{title}</div>
          <div style={{ color: "#C5F4DF", fontSize: 21, marginTop: 10 }}>{subtitle}</div>
          <svg viewBox="0 0 840 470" style={{ width: "100%", marginTop: 24, display: "block" }}>
            <defs>
              <marker id="wingArrowHead" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto">
                <path d="M0 0 L8 4 L0 8" fill="none" stroke="#7CFFB2" strokeWidth="1.5" />
              </marker>
            </defs>
            <rect x="2" y="2" width="836" height="466" rx="16" fill="#124C3D" stroke="#D5E8DC" strokeWidth="3" />
            <line x1="420" y1="3" x2="420" y2="467" stroke="#D5E8DC" strokeWidth="2" opacity="0.65" />
            <circle cx="420" cy="235" r="68" fill="none" stroke="#D5E8DC" strokeWidth="2" opacity="0.65" />
            <rect x="2" y="125" width="105" height="220" fill="none" stroke="#D5E8DC" strokeWidth="2" />
            <rect x="733" y="125" width="105" height="220" fill="none" stroke="#D5E8DC" strokeWidth="2" />
            <rect x="2" y="185" width="38" height="100" fill="none" stroke="#D5E8DC" strokeWidth="2" />
            <rect x="800" y="185" width="38" height="100" fill="none" stroke="#D5E8DC" strokeWidth="2" />
            <path d="M420 65 L790 65 L790 405 L420 405 Z" fill="#27C879" opacity="0.12" stroke="#65F5A9" strokeWidth="2" strokeDasharray="10 8" />
            <path d="M470 75 L780 75 L780 175 L470 175 Z" fill="#65F5A9" opacity="0.2" />
            <path d="M470 295 L780 295 L780 395 L470 395 Z" fill="#65F5A9" opacity="0.2" />
            <path d="M270 235 C390 235 450 125 600 125 S735 125 785 115" fill="none" stroke="#7CFFB2" strokeWidth="7" strokeLinecap="round" markerEnd="url(#wingArrowHead)" />
            <path d="M300 250 C430 250 500 345 640 345 S745 345 785 355" fill="none" stroke="#7CFFB2" strokeWidth="7" strokeLinecap="round" markerEnd="url(#wingArrowHead)" />
            <path d="M560 125 L690 225 L785 235" fill="none" stroke="#F7D900" strokeWidth="5" strokeDasharray="9 7" markerEnd="url(#wingArrowHead)" />
            <path d="M560 345 L690 245 L785 235" fill="none" stroke="#F7D900" strokeWidth="5" strokeDasharray="9 7" markerEnd="url(#wingArrowHead)" />
            {[[270,235],[420,235],[600,125],[600,345],[690,225]].map(([x,y], i) => (
              <g key={`wing-home-${i}`}>
                <circle cx={x} cy={y} r="20" fill="#F7D900" stroke="#FFFFFF" strokeWidth="3" />
                <circle cx={x} cy={y} r="6" fill="#17372D" />
              </g>
            ))}
            {[[690,115],[690,355],[760,185],[760,285]].map(([x,y], i) => (
              <circle key={`wing-away-${i}`} cx={x} cy={y} r="18" fill="#E75B5B" stroke="#FFFFFF" strokeWidth="3" />
            ))}
            <text x="25" y="42" fill="#FFFFFF" fontSize="18" fontWeight="900">{matchData.homeShort}</text>
            <text x="690" y="42" fill="#FFFFFF" fontSize="18" fontWeight="900">{matchData.awayShort}</text>
            <text x="520" y="105" fill="#B8FFD8" fontSize="16" fontWeight="900">WIDE OVERLOAD</text>
            <text x="520" y="390" fill="#B8FFD8" fontSize="16" fontWeight="900">WIDE OVERLOAD</text>
          </svg>
          <div style={{ marginTop: 18, color: "#B8F5D5", fontSize: 17, fontWeight: 800, letterSpacing: 1 }}>
            CREATE WIDE NUMBERS · COMBINE ON THE FLANK · ATTACK THE BOX
          </div>
          <div style={{ marginTop: 12, color: "#9FB0BF", fontSize: 14, letterSpacing: 1 }}>
            ILLUSTRATIVE TACTICAL CONCEPT · NOT LIVE MATCH TRACKING
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  if (type === "low-block") {
    const defenders = [
      [150, 115], [285, 115], [420, 115], [555, 115],
      [205, 225], [350, 225], [490, 225], [635, 225],
    ];
    const screeners = [[250, 335], [420, 335], [590, 335]];

    return (
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: "rgba(2,8,20,0.24)" }}>
        <div style={{
          position: "absolute", top: 520, width: 900, height: 820, padding: 28,
          boxSizing: "border-box", borderRadius: 28, overflow: "hidden",
          background: "linear-gradient(145deg, rgba(3,15,38,0.98), rgba(5,32,62,0.96))",
          border: "2px solid rgba(65,160,255,0.9)",
          boxShadow: "0 0 42px rgba(35,120,255,0.22)",
          transform: `translateY(${zoomDrop}px) scale(${zoom})`,
          transformOrigin: "center top",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ color: "#65B8FF", fontSize: 22, fontWeight: 900, letterSpacing: 3 }}>DEFENSIVE STRUCTURE</div>
            <div style={{ color: "#FFFFFF", fontSize: 18, fontWeight: 800 }}>{matchData.homeShort} · {matchData.awayShort}</div>
          </div>
          <div style={{ color: "#FFFFFF", fontSize: 36, fontWeight: 900, marginTop: 18, lineHeight: 1.1 }}>{title}</div>
          <div style={{ color: "#C5DDF5", fontSize: 21, marginTop: 10 }}>{subtitle}</div>
          <svg viewBox="0 0 840 470" style={{ width: "100%", marginTop: 24, display: "block" }}>
            <defs>
              <linearGradient id="lowBlockZone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#168BFF" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#168BFF" stopOpacity="0.08" />
              </linearGradient>
            </defs>
            <rect x="2" y="2" width="836" height="466" rx="16" fill="#123B52" stroke="#D5E8DC" strokeWidth="3" />
            <line x1="420" y1="3" x2="420" y2="467" stroke="#D5E8DC" strokeWidth="2" opacity="0.65" />
            <circle cx="420" cy="235" r="68" fill="none" stroke="#D5E8DC" strokeWidth="2" opacity="0.65" />
            <rect x="2" y="125" width="105" height="220" fill="none" stroke="#D5E8DC" strokeWidth="2" />
            <rect x="733" y="125" width="105" height="220" fill="none" stroke="#D5E8DC" strokeWidth="2" />
            <rect x="2" y="185" width="38" height="100" fill="none" stroke="#D5E8DC" strokeWidth="2" />
            <rect x="800" y="185" width="38" height="100" fill="none" stroke="#D5E8DC" strokeWidth="2" />
            <rect x="90" y="72" width="600" height="300" rx="28" fill="url(#lowBlockZone)" stroke="#55AFFF" strokeWidth="3" strokeDasharray="12 8" />
            <path d="M90 178 H690 M90 270 H690" stroke="#75C2FF" strokeWidth="3" strokeDasharray="8 8" opacity="0.75" />
            <path d="M700 235 L650 235" stroke="#FFB84D" strokeWidth="6" strokeLinecap="round" />
            <path d="M660 222 L647 235 L660 248" fill="none" stroke="#FFB84D" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            {defenders.map(([x, y], i) => (
              <g key={`def-${i}`}>
                <circle cx={x} cy={y} r="21" fill="#168BFF" stroke="#FFFFFF" strokeWidth="3" />
                <path d={`M${x-8} ${y} H${x+8}`} stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
              </g>
            ))}
            {screeners.map(([x, y], i) => (
              <g key={`screen-${i}`}>
                <circle cx={x} cy={y} r="19" fill="#F7D900" stroke="#FFFFFF" strokeWidth="3" />
                <circle cx={x} cy={y} r="6" fill="#17212B" />
              </g>
            ))}
            <text x="25" y="42" fill="#FFFFFF" fontSize="18" fontWeight="900">{matchData.homeShort}</text>
            <text x="690" y="42" fill="#FFFFFF" fontSize="18" fontWeight="900">{matchData.awayShort}</text>
            <text x="112" y="415" fill="#B8DEFF" fontSize="17" fontWeight="900">COMPACT DEFENSIVE BLOCK</text>
          </svg>
          <div style={{ marginTop: 18, color: "#B8DEFF", fontSize: 17, fontWeight: 800, letterSpacing: 1 }}>
            PROTECT CENTRAL SPACE · HOLD THE LINE · DENY CHANNELS
          </div>
          <div style={{ marginTop: 12, color: "#9FB0BF", fontSize: 14, letterSpacing: 1 }}>
            ILLUSTRATIVE TACTICAL CONCEPT · NOT LIVE MATCH TRACKING
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  if (type === "high-press") {
    return (
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: "rgba(3,5,14,0.22)" }}>
        <div style={{
          position: "absolute", top: 520, width: 900, height: 820, padding: 28,
          boxSizing: "border-box", borderRadius: 28, overflow: "hidden",
          background: "linear-gradient(145deg, rgba(20,5,12,0.98), rgba(8,15,28,0.96))",
          border: "2px solid rgba(255,65,75,0.9)",
          boxShadow: "0 0 42px rgba(255,35,55,0.22)",
          transform: `translateY(${zoomDrop}px) scale(${zoom})`,
          transformOrigin: "center top",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ color: "#FF5964", fontSize: 22, fontWeight: 900, letterSpacing: 3 }}>PRESSING ANALYSIS</div>
            <div style={{ color: "#FFFFFF", fontSize: 18, fontWeight: 800 }}>{matchData.homeShort} · {matchData.awayShort}</div>
          </div>
          <div style={{ color: "#FFFFFF", fontSize: 36, fontWeight: 900, marginTop: 18, lineHeight: 1.1 }}>{title}</div>
          <div style={{ color: "#F4C7CB", fontSize: 21, marginTop: 10 }}>{subtitle}</div>
          <svg viewBox="0 0 840 470" style={{ width: "100%", marginTop: 24, display: "block" }}>
            <defs>
              <marker id="highPressArrow" markerWidth="10" markerHeight="10" refX="8" refY="4" orient="auto">
                <path d="M0,0 L0,8 L9,4 z" fill="#FF4B57" />
              </marker>
              <radialGradient id="pressZone">
                <stop offset="0%" stopColor="#FF263D" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#FF263D" stopOpacity="0.04" />
              </radialGradient>
            </defs>
            <rect x="2" y="2" width="836" height="466" rx="16" fill="#102B2B" stroke="#D5E8DC" strokeWidth="3" />
            <line x1="420" y1="3" x2="420" y2="467" stroke="#D5E8DC" strokeWidth="2" opacity="0.7" />
            <circle cx="420" cy="235" r="68" fill="none" stroke="#D5E8DC" strokeWidth="2" opacity="0.7" />
            <rect x="2" y="125" width="105" height="220" fill="none" stroke="#D5E8DC" strokeWidth="2" />
            <rect x="733" y="125" width="105" height="220" fill="none" stroke="#D5E8DC" strokeWidth="2" />
            <ellipse cx="650" cy="235" rx="190" ry="205" fill="url(#pressZone)" />
            <ellipse cx="735" cy="235" rx="95" ry="150" fill="none" stroke="#FF5964" strokeWidth="3" strokeDasharray="10 9" opacity="0.9" />
            <path d="M180 95 L330 160 L505 180" fill="none" stroke="#FF4B57" strokeWidth="7" strokeLinecap="round" markerEnd="url(#highPressArrow)" />
            <path d="M180 235 L350 235 L560 235" fill="none" stroke="#FF4B57" strokeWidth="7" strokeLinecap="round" markerEnd="url(#highPressArrow)" />
            <path d="M180 375 L330 310 L505 290" fill="none" stroke="#FF4B57" strokeWidth="7" strokeLinecap="round" markerEnd="url(#highPressArrow)" />
            <path d="M505 180 Q610 115 735 175 M505 290 Q610 355 735 295" fill="none" stroke="#FFD166" strokeWidth="4" strokeDasharray="9 8" opacity="0.95" />
            {[ [180,95],[180,235],[180,375],[330,160],[350,235],[330,310] ].map(([x,y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="21" fill="#F7D900" stroke="#FFFFFF" strokeWidth="3" />
                <circle cx={x} cy={y} r="6" fill="#17212B" />
              </g>
            ))}
            {[ [650,155],[735,235],[650,315] ].map(([x,y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="20" fill="#DA291C" stroke="#FFFFFF" strokeWidth="3" />
                <path d={`M${x-7} ${y-7} L${x+7} ${y+7} M${x+7} ${y-7} L${x-7} ${y+7}`} stroke="#FFFFFF" strokeWidth="3" />
              </g>
            ))}
            <text x="25" y="42" fill="#FFFFFF" fontSize="18" fontWeight="900">{matchData.homeShort}</text>
            <text x="690" y="42" fill="#FFFFFF" fontSize="18" fontWeight="900">{matchData.awayShort}</text>
            <text x="585" y="435" fill="#FFB3B8" fontSize="17" fontWeight="900">PRESSING TRAP</text>
          </svg>
          <div style={{ marginTop: 18, color: "#FFB3B8", fontSize: 17, fontWeight: 800, letterSpacing: 1 }}>
            CLOSE PASSING LANES · FORCE TURNOVER · WIN POSSESSION
          </div>
          <div style={{ marginTop: 12, color: "#9FB0BF", fontSize: 14, letterSpacing: 1 }}>
            ILLUSTRATIVE TACTICAL CONCEPT · NOT LIVE MATCH TRACKING
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  if (
    type === "defensive-stability" ||
    type === "ball-retention" ||
    type === "finishing" ||
    type === "passing"
  ) {
    const boardStyle = {
      "defensive-stability": {
        label: "DEFENSIVE SHAPE",
        accent: "#55B8FF",
        background: "linear-gradient(145deg, rgba(3,18,42,0.98), rgba(5,39,65,0.96))",
        border: "rgba(75,175,255,0.9)",
        footer: "KEEP THE LINE COMPACT · COVER CENTRAL SPACE · PROTECT THE BOX",
      },
      "ball-retention": {
        label: "POSSESSION NETWORK",
        accent: "#65E6C1",
        background: "linear-gradient(145deg, rgba(3,35,31,0.98), rgba(5,58,48,0.96))",
        border: "rgba(70,225,180,0.9)",
        footer: "OFFER SUPPORT · CREATE TRIANGLES · KEEP CONTROL OF THE BALL",
      },
      "finishing": {
        label: "ATTACKING THIRD",
        accent: "#FFD166",
        background: "linear-gradient(145deg, rgba(43,25,4,0.98), rgba(67,39,8,0.96))",
        border: "rgba(255,190,65,0.9)",
        footer: "ATTACK THE BOX · TARGET THE GOAL · FINISH THE CHANCE",
      },
      "passing": {
        label: "PASSING PATTERNS",
        accent: "#C69BFF",
        background: "linear-gradient(145deg, rgba(28,13,48,0.98), rgba(43,22,70,0.96))",
        border: "rgba(190,145,255,0.9)",
        footer: "OPEN PASSING LANES · SWITCH PLAY · FIND THE FORWARD PASS",
      },
    }[type];

    return (
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: "rgba(2,8,20,0.24)" }}>
        <div style={{
          position: "absolute",
          top: 520,
          width: 900,
          height: 820,
          padding: 28,
          boxSizing: "border-box",
          borderRadius: 28,
          overflow: "hidden",
          background: boardStyle.background,
          border: `2px solid ${boardStyle.border}`,
          boxShadow: `0 0 42px ${boardStyle.border}`,
          transform: `translateY(${zoomDrop}px) scale(${zoom})`,
          transformOrigin: "center top",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ color: boardStyle.accent, fontSize: 22, fontWeight: 900, letterSpacing: 3 }}>
              {boardStyle.label}
            </div>
            <div style={{ color: "#FFFFFF", fontSize: 18, fontWeight: 800 }}>
              {matchData.homeShort} · {matchData.awayShort}
            </div>
          </div>
          <div style={{ color: "#FFFFFF", fontSize: 36, fontWeight: 900, marginTop: 18, lineHeight: 1.1 }}>
            {title}
          </div>
          <div style={{ color: "#D8E2EA", fontSize: 21, marginTop: 10 }}>{subtitle}</div>

          <svg viewBox="0 0 840 470" style={{ width: "100%", marginTop: 24, display: "block" }}>
            <defs>
              <marker id="newTacticalArrow" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto">
                <path d="M0 0 L8 4 L0 8" fill="none" stroke={boardStyle.accent} strokeWidth="1.5" />
              </marker>
              <linearGradient id="newTacticalZone" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={boardStyle.accent} stopOpacity="0.25" />
                <stop offset="100%" stopColor={boardStyle.accent} stopOpacity="0.04" />
              </linearGradient>
            </defs>

            <rect x="2" y="2" width="836" height="466" rx="16" fill="#103C35" stroke="#D5E8DC" strokeWidth="3" />
            <line x1="420" y1="3" x2="420" y2="467" stroke="#D5E8DC" strokeWidth="2" opacity="0.65" />
            <circle cx="420" cy="235" r="68" fill="none" stroke="#D5E8DC" strokeWidth="2" opacity="0.65" />
            <rect x="2" y="125" width="105" height="220" fill="none" stroke="#D5E8DC" strokeWidth="2" />
            <rect x="733" y="125" width="105" height="220" fill="none" stroke="#D5E8DC" strokeWidth="2" />
            <rect x="2" y="185" width="38" height="100" fill="none" stroke="#D5E8DC" strokeWidth="2" />
            <rect x="800" y="185" width="38" height="100" fill="none" stroke="#D5E8DC" strokeWidth="2" />

            {type === "defensive-stability" ? (
              <>
                <rect x="90" y="65" width="390" height="340" rx="26" fill="url(#newTacticalZone)" stroke={boardStyle.accent} strokeWidth="3" strokeDasharray="12 8" />
                <path d="M115 155 H455 M115 235 H455 M115 315 H455" stroke={boardStyle.accent} strokeWidth="3" strokeDasharray="8 9" opacity="0.7" />
                {[[145,130],[255,130],[365,130],[445,130],[180,245],[300,245],[420,245],[220,350],[365,350]].map(([x,y], i) => (
                  <g key={`def-stability-${i}`}>
                    <circle cx={x} cy={y} r="20" fill="#168BFF" stroke="#FFFFFF" strokeWidth="3" />
                    <path d={`M${x-8} ${y} H${x+8}`} stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
                  </g>
                ))}
                <path d="M500 110 Q600 235 500 360" fill="none" stroke="#FFB84D" strokeWidth="5" strokeDasharray="10 9" />
                <path d="M560 235 H485" fill="none" stroke={boardStyle.accent} strokeWidth="6" markerEnd="url(#newTacticalArrow)" />
                <text x="115" y="445" fill="#B8DEFF" fontSize="18" fontWeight="900">COMPACT DEFENSIVE LINE</text>
              </>
            ) : type === "ball-retention" ? (
              <>
                <circle cx="420" cy="235" r="150" fill="none" stroke={boardStyle.accent} strokeWidth="3" strokeDasharray="12 10" opacity="0.7" />
                <path d="M250 145 L420 235 L590 145 L610 325 L420 235 L230 325 Z" fill="none" stroke={boardStyle.accent} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
                <path d="M250 145 Q420 45 590 145 M610 325 Q420 425 230 325" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="8 9" opacity="0.7" />
                {[[250,145],[420,235],[590,145],[610,325],[230,325]].map(([x,y], i) => (
                  <g key={`retention-${i}`}>
                    <circle cx={x} cy={y} r="22" fill="#65E6C1" stroke="#FFFFFF" strokeWidth="3" />
                    <circle cx={x} cy={y} r="7" fill="#12372F" />
                  </g>
                ))}
                <circle cx={420} cy={235} r="10" fill="#FFFFFF" stroke="#FFD166" strokeWidth="4" />
                <text x="300" y="445" fill="#B8F5E6" fontSize="18" fontWeight="900">SUPPORT TRIANGLES</text>
              </>
            ) : type === "finishing" ? (
              <>
                <rect x="490" y="55" width="315" height="360" rx="22" fill="url(#newTacticalZone)" stroke={boardStyle.accent} strokeWidth="3" strokeDasharray="10 8" />
                <rect x="733" y="155" width="75" height="160" fill="none" stroke="#FFFFFF" strokeWidth="4" />
                <path d="M780 180 L780 290 M745 235 H800" stroke="#FFD166" strokeWidth="3" opacity="0.8" />
                <path d="M260 235 C420 235 500 125 690 190 S755 225 785 235" fill="none" stroke="#FFD166" strokeWidth="7" strokeDasharray="12 8" markerEnd="url(#newTacticalArrow)" />
                <path d="M430 330 Q540 280 690 245" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="8 8" markerEnd="url(#newTacticalArrow)" />
                {[[260,235],[430,330],[520,145],[650,190]].map(([x,y], i) => (
                  <circle key={`finish-player-${i}`} cx={x} cy={y} r="21" fill="#F7D900" stroke="#FFFFFF" strokeWidth="3" />
                ))}
                <circle cx="785" cy="235" r="24" fill="none" stroke="#FF5964" strokeWidth="5" />
                <circle cx="785" cy="235" r={8 + pulse * 5} fill="#FF5964" opacity="0.85" />
                <text x="520" y="445" fill="#FFE4A3" fontSize="18" fontWeight="900">SHOT TARGET ZONE</text>
              </>
            ) : (
              <>
                <path d="M145 110 L330 180 L510 110 L690 235 L510 350 L330 280 L145 350" fill="none" stroke={boardStyle.accent} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M145 110 Q420 20 690 235 M145 350 Q420 450 690 235" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="9 10" opacity="0.65" />
                <path d="M330 180 L690 235 M330 280 L690 235" fill="none" stroke="#FFD166" strokeWidth="5" strokeDasharray="11 8" markerEnd="url(#newTacticalArrow)" />
                {[[145,110],[145,350],[330,180],[330,280],[510,110],[510,350],[690,235]].map(([x,y], i) => (
                  <g key={`passing-${i}`}>
                    <circle cx={x} cy={y} r="20" fill={i < 3 ? "#F7D900" : "#C69BFF"} stroke="#FFFFFF" strokeWidth="3" />
                    <circle cx={x} cy={y} r="6" fill="#17212B" />
                  </g>
                ))}
                <text x="290" y="445" fill="#E2CEFF" fontSize="18" fontWeight="900">PASSING LANES & SWITCHES</text>
              </>
            )}

            <text x="25" y="42" fill="#FFFFFF" fontSize="18" fontWeight="900">{matchData.homeShort}</text>
            <text x="690" y="42" fill="#FFFFFF" fontSize="18" fontWeight="900">{matchData.awayShort}</text>
          </svg>

          <div style={{ marginTop: 18, color: boardStyle.accent, fontSize: 17, fontWeight: 800, letterSpacing: 1 }}>
            {boardStyle.footer}
          </div>
          <div style={{ marginTop: 12, color: "#9FB0BF", fontSize: 14, letterSpacing: 1 }}>
            ILLUSTRATIVE TACTICAL CONCEPT · NOT LIVE MATCH TRACKING
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  const dots: { x: number; y: number; team: "home" | "away"; label?: string }[] =
    type === "press"
      ? [
          { x: 130, y: 130, team: "home" }, { x: 240, y: 205, team: "home" },
          { x: 350, y: 115, team: "home" }, { x: 470, y: 210, team: "home" },
          { x: 610, y: 135, team: "away" }, { x: 700, y: 240, team: "away" },
          { x: 555, y: 340, team: "away" }, { x: 720, y: 395, team: "away" },
        ]
      : type === "midfield"
      ? [
          { x: 130, y: 110, team: "home" }, { x: 240, y: 220, team: "home" },
          { x: 390, y: 150, team: "home" }, { x: 500, y: 300, team: "home" },
          { x: 300, y: 340, team: "away" }, { x: 440, y: 235, team: "away" },
          { x: 600, y: 160, team: "away" }, { x: 710, y: 340, team: "away" },
        ]
      : type === "counter"
      ? [
          { x: 700, y: 130, team: "away" }, { x: 620, y: 250, team: "away" },
          { x: 500, y: 170, team: "away" }, { x: 380, y: 260, team: "away" },
          { x: 250, y: 190, team: "away" }, { x: 520, y: 100, team: "home" },
          { x: 390, y: 355, team: "home" }, { x: 230, y: 330, team: "home" },
        ]
      : [
          { x: 700, y: 245, team: "away" }, { x: 600, y: 130, team: "away" },
          { x: 500, y: 300, team: "away" }, { x: 390, y: 160, team: "away" },
          { x: 260, y: 235, team: "away" }, { x: 560, y: 110, team: "home" },
          { x: 430, y: 365, team: "home" }, { x: 300, y: 350, team: "home" },
        ];

  const arrows =
    type === "press"
      ? [[130,130,240,205],[350,115,470,210],[470,210,610,135]]
      : type === "midfield"
      ? [[240,220,390,150],[390,150,440,235],[440,235,500,300]]
      : type === "counter"
      ? [[700,130,620,250],[620,250,500,170],[500,170,380,260],[380,260,180,220]]
      : [[700,245,600,130],[600,130,390,160],[390,160,260,235],[500,300,260,235]];

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: "rgba(3,7,16,0.16)" }}>
      <div style={{
        position: "absolute", top: 520, width: 900, height: 820, padding: 28,
        boxSizing: "border-box", borderRadius: 28, overflow: "hidden",
        background: "linear-gradient(145deg, rgba(3,12,24,0.96), rgba(7,29,35,0.94))",
        border: "2px solid rgba(247,217,0,0.72)",
        boxShadow: "0 0 36px rgba(0,0,0,0.42)",
        transform: `translateY(${zoomDrop}px) scale(${zoom})`,
        transformOrigin: "center top",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ color: "#F7D900", fontSize: 22, fontWeight: 900, letterSpacing: 3 }}>TACTICAL BOARD</div>
          <div style={{ color: "#FFFFFF", fontSize: 18, fontWeight: 800 }}>{matchData.homeShort} · {matchData.awayShort}</div>
        </div>
        <div style={{ color: "#FFFFFF", fontSize: 36, fontWeight: 900, marginTop: 18, lineHeight: 1.1 }}>{title}</div>
        <div style={{ color: "#D8E2EA", fontSize: 21, marginTop: 10 }}>{subtitle}</div>
        <svg viewBox="0 0 840 470" style={{ width: "100%", marginTop: 24, display: "block" }}>
          <defs>
            <marker id="tacticalArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L6,3 z" fill="#F7D900" />
            </marker>
          </defs>
          <rect x="2" y="2" width="836" height="466" rx="16" fill="#0A493A" stroke="#D5E8DC" strokeWidth="3" />
          <line x1="420" y1="3" x2="420" y2="467" stroke="#D5E8DC" strokeWidth="2" opacity="0.8" />
          <circle cx="420" cy="235" r="68" fill="none" stroke="#D5E8DC" strokeWidth="2" opacity="0.8" />
          <circle cx="420" cy="235" r="4" fill="#D5E8DC" />
          <rect x="2" y="125" width="105" height="220" fill="none" stroke="#D5E8DC" strokeWidth="2" />
          <rect x="733" y="125" width="105" height="220" fill="none" stroke="#D5E8DC" strokeWidth="2" />
          <rect x="2" y="185" width="38" height="100" fill="none" stroke="#D5E8DC" strokeWidth="2" />
          <rect x="800" y="185" width="38" height="100" fill="none" stroke="#D5E8DC" strokeWidth="2" />
          {arrows.map((a, i) => {
            const x1 = a[0], y1 = a[1], x2 = a[2], y2 = a[3];
            const dx = x2 - x1, dy = y2 - y1;
            const length = Math.sqrt(dx * dx + dy * dy);
            const progress = ((frame * 1.8 + i * 24) % 100) / 100;
            const ballX = x1 + dx * progress;
            const ballY = y1 + dy * progress;
            return (
              <g key={i}>
                <line x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke="#F7D900" strokeWidth="5" strokeLinecap="round"
                  markerEnd="url(#tacticalArrow)" opacity={pulse} />
                <line x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round"
                  strokeDasharray={`${Math.max(18, length * 0.22)} ${length}`}
                  strokeDashoffset={-frame * 2.8 + i * 12}
                  opacity="0.95" />
                <circle cx={ballX} cy={ballY} r="7"
                  fill="#FFFFFF" stroke="#F7D900" strokeWidth="3" />
              </g>
            );
          })}
          {dots.map((d, i) => (
            <g key={i}>
              <circle cx={d.x} cy={d.y} r="19"
                fill={d.team === "home" ? "#F7D900" : "#DA291C"}
                stroke="#FFFFFF" strokeWidth="3" />
              <circle cx={d.x} cy={d.y} r="5" fill={d.team === "home" ? "#17212B" : "#FFFFFF"} />
            </g>
          ))}
          <text x="26" y="40" fill="#FFFFFF" fontSize="18" fontWeight="800">{matchData.homeShort}</text>
          <text x="690" y="40" fill="#FFFFFF" fontSize="18" fontWeight="800">{matchData.awayShort}</text>
        </svg>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, color: "#D8E2EA", fontSize: 17 }}>
          <span><span style={{ color: "#F7D900" }}>●</span> {matchData.homeTeam}</span>
          <span><span style={{ color: "#DA291C" }}>●</span> {matchData.awayTeam}</span>
        </div>
        <div style={{ marginTop: 14, color: "#9FB0BF", fontSize: 14, letterSpacing: 1 }}>
          ILLUSTRATIVE TACTICAL CONCEPT · NOT LIVE MATCH TRACKING
        </div>
      </div>
    </AbsoluteFill>
  );
};



export type CueItem =
  | { captionIndex: number; kind: "tactical"; type: string; title: string; subtitle: string; startSeconds?: number }
  | { captionIndex: number; kind: "player"; team: "home" | "away"; name: string; image: string; role: string; startSeconds?: number; offsetSeconds?: number; durationSeconds?: number }
  | { captionIndex: number; kind: "results"; team: "home" | "away"; spokenTeamName?: string; startSeconds?: number; endSeconds?: number }
  | { captionIndex: number; kind: "prediction"; startSeconds?: number; endSeconds?: number; startTriggerText?: string; endTriggerText?: string; triggerText?: string };

const normalizeCueText = (value = "") => String(value)
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
  .trim()
  .replace(/\s+/g, " ")
  .replace(/(?<=[\p{Script=Myanmar}\p{M}])\s+(?=[\p{Script=Myanmar}\p{M}])/gu, "");

const normalizeRecentFormText = (value = "") =>
  normalizeCueText(value).replace(/\s+/g, "");

const findSpokenWordOffset = (caption: {
  start: number;
  words?: { text?: string; start?: number; end?: number }[];
}, spokenTeamName?: string) => {
  if (!spokenTeamName || !Array.isArray(caption.words)) return 0;
  const target = normalizeCueText(spokenTeamName);
  if (!target) return 0;

  let combined = "";
  const ranges: { start: number; end: number; time: number }[] = [];
  for (const word of caption.words) {
    const text = normalizeCueText(word.text || "");
    if (!text || !Number.isFinite(word.start)) continue;
    const start = combined.length;
    combined += text;
    ranges.push({ start, end: combined.length, time: word.start as number });
  }

  const foundAt = combined.indexOf(target);
  if (foundAt < 0) return 0;
  const foundWord = ranges.find(range => foundAt < range.end && foundAt + target.length > range.start);
  return foundWord ? Math.max(0, foundWord.time - caption.start) : 0;
};

const findRecentFormPhraseTime = (
  captions: {
    end: number;
    words?: { text?: string; start?: number; end?: number }[];
  }[],
  occurrence: number,
): { time: number; captionEnd: number } | null => {
  const targets = ["နောက်ဆုံး၅ပွဲ", "နောက်ဆုံးငါးပွဲ", "နောက်ဆုံး5ပွဲ"]
    .map(normalizeRecentFormText)
    .filter(Boolean);

  let combined = "";
  const ranges: { start: number; end: number; time: number; captionEnd: number }[] = [];

  for (const caption of captions) {
    if (!Array.isArray(caption.words)) continue;
    for (const word of caption.words) {
      const text = normalizeRecentFormText(word.text || "");
      if (!text || !Number.isFinite(word.start)) continue;
      const start = combined.length;
      combined += text;
      ranges.push({
        start,
        end: combined.length,
        time: word.start as number,
        captionEnd: caption.end,
      });
    }
  }

  const matches: { index: number; time: number; captionEnd: number }[] = [];
  for (const target of targets) {
    let searchFrom = 0;
    while (searchFrom < combined.length) {
      const index = combined.indexOf(target, searchFrom);
      if (index < 0) break;
      const overlappingWords = ranges.filter(
        range => index < range.end && index + target.length > range.start,
      );
      if (overlappingWords.length) {
        matches.push({
          index,
          time: overlappingWords[0].time,
          captionEnd: overlappingWords[overlappingWords.length - 1].captionEnd,
        });
      }
      searchFrom = index + target.length;
    }
  }

  matches.sort((a, b) => a.index - b.index);
  const unique = matches.filter(
    (match, index) => index === 0 || match.index !== matches[index - 1].index,
  );
  return unique[occurrence - 1] ?? null;
};

const CueTimeline: React.FC = () => {
  const { durationInFrames: videoDurationInFrames } = useVideoConfig();
  const captions = activeCaptions as {
    start: number;
    end: number;
    text: string;
    words?: { text?: string; start?: number; end?: number }[];
  }[];
  const cues = activeCues as CueItem[];
  const cueStartFrames = cues.flatMap((item) => {
    const itemCaption = captions[item.captionIndex - 1];
    if (!itemCaption || itemCaption.end <= itemCaption.start) return [];

    const itemOffset = item.kind === "player" ? item.offsetSeconds ?? 0 : 0;
    const itemStartSeconds = item.kind === "tactical" || item.kind === "results" || item.kind === "prediction"
      ? item.startSeconds ?? itemCaption.start
      : item.kind === "player"
        ? item.startSeconds ?? itemCaption.start + itemOffset
        : itemCaption.start;

    return [Math.max(0, Math.round(itemStartSeconds * 30))];
  }).sort((a, b) => a - b);
  const audienceQuestionStartFrame = Math.max(0, videoDurationInFrames - 150);

  return (
    <>
      {cues.map((cue, i) => {
        const caption = captions[cue.captionIndex - 1];
        if (!caption || caption.end <= caption.start) return null;

        const isPlayer = cue.kind === "player";
        const offset = isPlayer ? cue.offsetSeconds ?? 0 : 0;
        const cueStartSeconds = cue.kind === "tactical" || cue.kind === "results" || cue.kind === "player" || cue.kind === "prediction"
          ? cue.startSeconds ?? caption.start + offset
          : caption.start;

        const from = Math.max(0, Math.round(cueStartSeconds * 30));

        if (from >= audienceQuestionStartFrame) return null;

        const nextCueStartFrame = cueStartFrames.find(
          (startFrame) => startFrame > from
        );

        const configuredEndFrame =
        cue.kind === "results" && cue.endSeconds != null
          ? Math.round(cue.endSeconds * 30)
          : cue.kind === "prediction"
            ? Math.round((cue.endSeconds ?? caption.end) * 30)
            : videoDurationInFrames;
        const cueEndFrame = Math.min(
          nextCueStartFrame ?? configuredEndFrame,
          configuredEndFrame,
          cue.kind === "prediction" ? configuredEndFrame : audienceQuestionStartFrame,
          videoDurationInFrames,
        );

        if (cueEndFrame <= from) return null;

        const durationFrames = Math.max(1, cueEndFrame - from);

        return (
          <Sequence key={`cue-${cue.captionIndex}-${i}`} from={from} durationInFrames={durationFrames}>
            {cue.kind === "tactical" ? (
              <TacticalGraphic
                type={cue.type === "defensive" ? "press" : (["press", "midfield", "counter", "attack", "high-press", "low-block", "wing-overload", "defensive-stability", "ball-retention", "finishing", "passing"].includes(cue.type) ? cue.type as TacticalType : "attack")}
                title={cue.title}
                subtitle={cue.subtitle}
              />
            ) : cue.kind === "player" ? (
              <PlayerCueGraphic cue={cue} duration={durationFrames} />
            ) : cue.kind === "results" ? (
              <ResultsGraphic team={cue.team} spokenTeamName={cue.spokenTeamName} results={activeResults} duration={durationFrames} />
            ) : (
              <PredictionGraphic duration={durationFrames} />
            )}
          </Sequence>
        );
      })}
    </>
  );
};

type ResultsMatch = {
  opponentName: string;
  opponentCrest?: string;
  selectedScore: number;
  opponentScore: number;
  result: "W" | "D" | "L";
};

type ResultsData = {
  home: { available: boolean; matches: ResultsMatch[] };
  away: { available: boolean; matches: ResultsMatch[] };
};

export const ResultsGraphic: React.FC<{
  team: "home" | "away";
  spokenTeamName?: string;
  results: ResultsData;
  duration: number;
}> = ({ team, spokenTeamName, results, duration }) => {
  const frame = useCurrentFrame();
  const data = results?.[team];

  if (
    !data?.available ||
    !Array.isArray(data.matches) ||
    data.matches.length !== 5 ||
    data.matches.some((m) =>
      !m.opponentName ||
      !Number.isFinite(m.selectedScore) ||
      !Number.isFinite(m.opponentScore) ||
      !["W", "D", "L"].includes(m.result)
    )
  ) return null;

  const fade = Math.min(12, Math.floor(duration / 4));
  const opacity = interpolate(
    frame,
    [0, fade, Math.max(fade, duration - fade), duration],
    [0, 1, 1, 0],
    { extrapolateRight: "clamp" }
  );
  const zoom = interpolate(frame, [0, 90], [1, 1.035], {
    extrapolateRight: "clamp",
  });
  const teamName = spokenTeamName?.trim() || (team === "home" ? matchData.homeShort : matchData.awayShort);
  const resultColor = (result: "W" | "D" | "L") =>
    result === "W" ? "#35D58A" : result === "D" ? "#F7D900" : "#F06A72";

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(2,8,20,0.24)",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 520,
          width: 900,
          height: 820,
          padding: 28,
          boxSizing: "border-box",
          borderRadius: 28,
          overflow: "hidden",
          background: "linear-gradient(145deg, rgba(3,15,38,0.98), rgba(5,32,62,0.96))",
          border: "2px solid rgba(247,217,0,0.82)",
          boxShadow: "0 0 42px rgba(247,217,0,0.16)",
          opacity,
          transform: `scale(${zoom})`,
          transformOrigin: "center top",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ color: gold, fontSize: 22, fontWeight: 900, letterSpacing: 3 }}>
            LAST 5 MATCHES
          </div>
          <div style={{ color: "#FFFFFF", fontSize: 20, fontWeight: 900 }}>
            {teamName}
          </div>
        </div>

        <div style={{ color: "#FFFFFF", fontSize: 34, fontWeight: 900, marginTop: 16 }}>
          RECENT FORM
        </div>
        <div style={{ color: "#9FB0BF", fontSize: 17, marginTop: 6, marginBottom: 22 }}>
          RESULTS FROM THE FIVE MOST RECENT COMPLETED MATCHES
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {data.matches.map((item, index) => (
            <div
              key={`${item.opponentName}-${index}`}
              style={{
                height: 104,
                display: "flex",
                alignItems: "center",
                padding: "12px 18px",
                boxSizing: "border-box",
                borderRadius: 16,
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.13)",
              }}
            >
              <div style={{ color: "#8193A8", fontSize: 17, fontWeight: 900, width: 34 }}>
                {index + 1}
              </div>
              {item.opponentCrest ? (
                <Img
                  src={staticFile(item.opponentCrest)}
                  style={{ width: 62, height: 62, objectFit: "contain", marginRight: 18 }}
                />
              ) : (
                <div
                  style={{
                    width: 100,
                    minWidth: 100,
                    height: 62,
                    marginRight: 18,
                    padding: 4,
                    boxSizing: "border-box",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#FFFFFF",
                    fontSize: 13,
                    fontWeight: 900,
                    textAlign: "center",
                    lineHeight: 1.15,
                    overflow: "hidden",
                  }}
                >
                  {item.opponentName}
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                {item.opponentCrest ? (
                  <div style={{ color: "#FFFFFF", fontSize: 21, fontWeight: 800 }}>
                    {item.opponentName}
                  </div>
                ) : null}
                <div style={{ color: "#9FB0BF", fontSize: 15, marginTop: 4 }}>
                  COMPLETED MATCH
                </div>
              </div>
              <div style={{ color: "#FFFFFF", fontSize: 29, fontWeight: 900, marginRight: 22 }}>
                {item.selectedScore} – {item.opponentScore}
              </div>
              <div
                style={{
                  width: 58,
                  height: 54,
                  borderRadius: 12,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: `${resultColor(item.result)}22`,
                  border: `2px solid ${resultColor(item.result)}`,
                  color: resultColor(item.result),
                  fontSize: 25,
                  fontWeight: 900,
                }}
              >
                {item.result}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const PlayerCueGraphic: React.FC<{ cue: Extract<CueItem, { kind: "player" }>; duration: number }> = ({ cue, duration }) => {
  const frame = useCurrentFrame();
  const fade = Math.min(12, Math.floor(duration / 4));
  const opacity = interpolate(
    frame,
    [0, fade, Math.max(fade, duration - fade), duration],
    [0, 1, 1, 0],
    { extrapolateRight: "clamp" }
  );
  if (!cue.image) return null;
  const image = cue.image;
  const role = cue.role;
  const zoom = interpolate(frame, [0, 90, duration], [1, 1.06, 1.06], { extrapolateRight: "clamp" });
  const zoomDrop = (zoom - 1) * 410;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", background: "rgba(2,6,16,0.32)", opacity }}>
      <div style={{
        position: "absolute", top: 510, width: 900, minHeight: 760, padding: 24,
        boxSizing: "border-box", borderRadius: 28, overflow: "hidden",
        display: "flex", alignItems: "center", gap: 16,
        background: "linear-gradient(135deg, rgba(3,12,24,0.97), rgba(12,31,48,0.94))",
        border: "2px solid rgba(247,217,0,0.75)",
        boxShadow: "0 0 38px rgba(0,0,0,0.45)",
        transform: `translateY(${zoomDrop}px) scale(${zoom})`,
        transformOrigin: "center top"
      }}>
        {image ? <Img src={staticFile(image)} style={{ width: 420, height: 650, objectFit: "contain", alignSelf: "flex-end" }} /> : null}
        <div style={{ flex: 1 }}>
          <div style={{ color: gold, fontSize: 21, fontWeight: 900, letterSpacing: 3 }}>KEY PLAYER</div>
          <div style={{ color: "#FFFFFF", fontSize: 43, fontWeight: 900, lineHeight: 1.05, marginTop: 18 }}>{cue.name.toUpperCase()}</div>
          <div style={{ color: "#D8E2EA", fontSize: 22, fontWeight: 800, marginTop: 18 }}>{role || "PLAYER SPOTLIGHT"}</div>
          <div style={{ color: "#9FB0BF", fontSize: 18, marginTop: 22 }}>{cue.team === "home" ? matchData.homeShort : matchData.awayShort}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const StadiumBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const cycle = frame % 300;
  const motionMode = Math.floor(frame / 300) % 4;
  const beamAngles = [-17, 12, -28, 20];
  const beam2Angles = [-12, 22, -8, 30];
  const beam3Angles = [-17, -24, 16, -10];
  const beamTops = [
    ["18%", "46%", "74%"],
    ["12%", "42%", "70%"],
    ["24%", "52%", "78%"],
    ["15%", "58%", "80%"],
  ][motionMode];
  const getTeamColor = (team: string): string => {
    const name = team.toLowerCase();

    if (name.includes("liverpool")) return "#C8102E";
    if (name.includes("arsenal")) return "#EF0107";
    if (name.includes("chelsea")) return "#034694";
    if (name.includes("manchester city")) return "#6CABDD";
    if (name.includes("brighton")) return "#0057B8";
    if (name.includes("tottenham")) return "#132257";
    if (name.includes("newcastle")) return "#241F20";
    if (name.includes("aston villa")) return "#670E36";
    if (name.includes("west ham")) return "#7A263A";
    if (name.includes("everton")) return "#003399";
    if (name.includes("crystal palace")) return "#1B458F";
    if (name.includes("nottingham forest")) return "#DD0000";
    if (name.includes("brentford")) return "#E30613";
    if (name.includes("fulham")) return "#CC0000";
    if (name.includes("bournemouth")) return "#DA291C";
    if (name.includes("wolves")) return "#FDB913";
    if (name.includes("sunderland")) return "#EB172B";

    return "#52C7FF";
  };

  const teamPalette = {
    a: getTeamColor(matchData.homeTeam),
    b: getTeamColor(matchData.awayTeam),
  };
  const palettes = [
    teamPalette,
    { a: "#2585FF", b: "#FF354F" },
    { a: "#F4C542", b: "#F8FAFC" },
    { a: "#8B5CF6", b: "#22D3EE" },
  ];
  const palette = palettes[Math.floor(frame / 150) % palettes.length];
  const blueX = interpolate(cycle, [0, 150, 300], [-1188, 1188, -1188]);
  const redX = interpolate(cycle, [0, 150, 300], [1188, -1188, 1188]);
  const pulse = interpolate(frame % 180, [0, 45, 90, 135, 180], [0.35, 0.75, 0.4, 0.7, 0.35]);

  const beam: React.CSSProperties = {
    position: "absolute",
    left: 0,
    width: "125%",
    height: 10,
    borderRadius: 999,
    filter: "blur(7px)",
    pointerEvents: "none",
    mixBlendMode: "screen",
  };

  const lights = Array.from({ length: 18 }, (_, i) => ({
    left: `${4 + i * 5.4}%`,
    size: i % 3 === 0 ? 8 : 5,
    delay: i * 7,
    color: i % 2 === 0 ? palette.a : palette.b,
  }));

  const stadiumImages = [
    "assets/stadiums/stadium_1_blue_night.png",
    "assets/stadiums/stadium_2_red_night.png",
    "assets/stadiums/stadium_3_neutral_moonlit.png",
    "assets/stadiums/stadium_4_deep_blue_electric.png",
    "assets/stadiums/stadium_5_red_purple_cinematic.png",
  ];
  const matchKey = `${matchData.homeTeam}-${matchData.awayTeam}`;
  const matchHash = Array.from(matchKey).reduce(
    (sum, char) => sum + char.charCodeAt(0),
    0,
  );
  const stadiumImage = stadiumImages[matchHash % stadiumImages.length];
  const zoomLevels = [0.98, 1.05, 1.12];
  const stadiumZoom =
    zoomLevels[Math.floor(matchHash / stadiumImages.length) % zoomLevels.length];

  return (
    <AbsoluteFill style={{ backgroundColor: "#030712", overflow: "hidden" }}>
      <Img
        src={staticFile(stadiumImage)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${stadiumZoom})`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 12% 24%, ${palette.a}66, transparent 48%), radial-gradient(ellipse at 88% 72%, ${palette.b}55, transparent 48%), linear-gradient(180deg, rgba(7,18,38,0.35) 0%, rgba(3,7,18,0.18) 52%, rgba(16,4,11,0.38) 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at 50% 45%, transparent 5%, rgba(0,0,0,0.12) 55%, rgba(0,0,0,0.7) 100%)",
          pointerEvents: "none",
        }}
      />
      {lights.map((light, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: `${9 + (i % 2) * 4}%`,
            left: light.left,
            width: light.size,
            height: light.size,
            borderRadius: "50%",
            background: light.color,
            boxShadow: `0 0 12px 4px ${light.color}`,
            opacity: 0.4 + pulse * 0.6,
            transform: `translateY(${Math.sin((frame + light.delay) / 12) * 3}px)`,
          }}
        />
      ))}
      <div
        style={{
          ...beam,
          top: beamTops[0],
          background: `linear-gradient(90deg, transparent 5%, ${palette.a}22 25%, ${palette.a} 48%, ${palette.a}aa 52%, transparent 78%)`,
          boxShadow: `0 0 24px 8px ${palette.a}55`,
          transform: `translateX(${blueX}px) rotate(${beamAngles[motionMode]}deg)`,
          opacity: 0.9,
        }}
      />
      <div
        style={{
          ...beam,
          top: beamTops[1],
          height: 6,
          background: `linear-gradient(90deg, transparent 8%, ${palette.a}15 30%, ${palette.a}aa 48%, ${palette.a}66 54%, transparent 82%)`,
          boxShadow: `0 0 20px 5px ${palette.a}33`,
          transform: `translateX(${blueX * 0.65}px) rotate(${beam2Angles[motionMode]}deg)`,
          opacity: 0.55,
        }}
      />
      <div
        style={{
          ...beam,
          top: beamTops[2],
          height: 9,
          background: `linear-gradient(90deg, transparent 8%, ${palette.b}22 28%, ${palette.b} 50%, ${palette.b}aa 55%, transparent 82%)`,
          boxShadow: `0 0 24px 8px ${palette.b}55`,
          transform: `translateX(${redX}px) rotate(${beam3Angles[motionMode]}deg)`,
          opacity: 0.85,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(112deg, transparent 20%, ${palette.a}29 43%, rgba(255,255,255,0.08) 49%, transparent 67%)`,
          transform: `translateX(${blueX * 0.55}px)`,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${palette.a}22, transparent 22%, transparent 72%, ${palette.b}22)`,
          boxShadow: "inset 0 0 70px rgba(0,0,0,0.3), inset 0 0 55px rgba(35,105,255,0.12)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

const PersistentHeader: React.FC = () => {
  const frame = useCurrentFrame();
  const glow = 0.72 + Math.sin(frame / 13) * 0.16;
const lift = Math.sin(frame / 30) * 3;
const headerOpacity = interpolate(
  frame,
  [0, 18, 222, 240],
  [0, 0, 0, 1],
  {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  },
);
// Date and kickoff animation: narration around 11.2s–16.3s
const dateProgress = interpolate(frame, [336, 350, 475, 489], [0, 1, 1, 0], {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
});
const dateScale = 1 + dateProgress * 0.12;

const dateColor = interpolate(
  Math.sin(frame / 5),
  [-1, 1],
  [0, 1],
);

const dateSweepX = interpolate(
  frame,
  [336, 489],
  [-180, 180],
  {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  },
);

return (
    <AbsoluteFill
  style={{
    pointerEvents: "none",
    opacity: headerOpacity,
  }}
>
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(135deg, rgba(247,217,0,0.12), transparent 44%, rgba(218,41,28,0.12))",
      }} />
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0,
        height: 410, opacity: glow,
        background: "linear-gradient(180deg, rgba(2,7,17,0.52), transparent)",
      }} />
      <div style={{ transform: `translateY(${lift}px)` }}>
        <ScoreHeader />
      </div>
      <div style={{
        position: "absolute", top: 260, left: 45, right: 45,
        textAlign: "center", transform: `translateY(${lift * 0.5}px)`,
      }}>
        <Text size={26} color={gold} style={{
          letterSpacing: 7, textShadow: "0 0 18px rgba(247,217,0,0.65)",
        }}>PREMIER LEAGUE</Text>
        <Text size={70} style={{
          marginTop: 14, textShadow: "0 6px 24px #000, 0 0 22px rgba(247,217,0,0.24)",
        }}>THE BIG MATCH</Text>
        <Text size={34} style={{
        marginTop: 18,
        letterSpacing: 3,
        color: `rgb(255, ${Math.round(190 - dateColor * 150)}, ${Math.round(35 + dateColor * 20)})`,
        textShadow: `0 0 ${12 + dateProgress * 24}px rgba(255,215,0,${0.6 + dateProgress * 0.4})`,
        transform: `scale(${dateScale})`,
       }}>
       {`${matchData.matchDate.split(" ")[1].toUpperCase()} ${matchData.matchDate.split(" ")[0]} • ${matchData.matchDay.toUpperCase()}`}
       </Text>
       <Text size={42} style={{
       marginTop: 8,
       letterSpacing: 2,
       color: `rgb(255, ${Math.round(205 - dateColor * 165)}, ${Math.round(65 - dateColor * 30)})`,
       textShadow: `0 0 ${14 + dateProgress * 26}px rgba(255,215,0,${0.6 + dateProgress * 0.4})`,
       transform: `scale(${dateScale})`,
       }}>
       {(() => { const [h, m] = matchData.kickoffMyanmar.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"} (MMT)`; })()}
       </Text>
       </div>

<div
  style={{
    position: "absolute",
    top: 390,
    left: `calc(50% + ${dateSweepX}px)`,
    width: 100,
    height: 100,
    opacity: dateProgress * 0.8,
    background:
      "linear-gradient(90deg, transparent, rgba(255,255,255,0.85), rgba(255,215,0,0.5), transparent)",
    filter: "blur(8px)",
    transform: "translateX(-50%) skewX(-20deg)",
    pointerEvents: "none",
  }}
/>
    </AbsoluteFill>
  );
};



const MatchGraphic: React.FC = () => {
  const frame = useCurrentFrame();

  const enter = interpolate(frame, [0, 12, 28], [0, 1.08, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const flash = interpolate(frame, [0, 2, 7, 13], [0, 0.9, 0.2, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const vsScale = interpolate(frame, [8, 17, 25], [0.2, 1.2, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const sweepX = interpolate(frame, [0, 45], [-900, 1100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const leedsX = interpolate(frame, [0, 18, 32], [-180, 12, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const unitedX = interpolate(frame, [0, 18, 32], [180, -12, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const logoPulse = 1 + Math.sin(frame / 5) * 0.035;
  const glowPulse = 20 + (Math.sin(frame / 4) + 1) * 12;
  const vsGlow = interpolate(frame, [8, 17, 25], [0, 1, 0.65], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 42%, rgba(30,50,85,0.42), transparent 62%), linear-gradient(180deg, transparent 20%, rgba(2,7,17,0.25) 55%, rgba(2,7,17,0.82))",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 500,
          left: 0,
          right: 0,
          height: 8,
          opacity: 0.8,
          background:
            "linear-gradient(90deg, transparent, #C8102E, #FFFFFF, #0057B8, transparent)",
          transform: `translateX(${sweepX}px)`,
          boxShadow: "0 0 28px rgba(255,255,255,0.7)",
        }}
      />

      <AbsoluteFill
        style={{
          background: `rgba(255,255,255,${flash})`,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 450,
          left: 30,
          right: 30,
          textAlign: "center",
          opacity: enter,
        }}
      >
        <Text
          size={32}
          color="#D8DCE5"
          style={{ letterSpacing: 8, textShadow: "0 0 18px #000" }}
        >
          PREMIER LEAGUE
        </Text>

        <div
          style={{
            marginTop: 26,
            transform: `translateX(${leedsX}px)`,
            color: frame % 90 < 22 ? "#FFFFFF"
              : frame % 90 < 45 ? "#4CB8FF"
              : frame % 90 < 67 ? "#FFFFFF"
              : "#4CB8FF",
            textShadow: `0 0 ${glowPulse}px rgba(40,150,255,0.9)`,
          }}
        >
          <Text
            size={64}
            style={{ fontWeight: 900, letterSpacing: 2 }}
          >
            {matchData.homeTeam.toUpperCase()}
          </Text>
          <div
            style={{
              height: 4,
              width: 300,
              margin: "12px auto 0",
              background:
                "linear-gradient(90deg, transparent, #4CB8FF, #FFFFFF, transparent)",
              boxShadow: "0 0 18px rgba(76,184,255,0.8)",
            }}
          />
        </div>

        <div
          style={{
            marginTop: 18,
            marginBottom: 18,
            transform: `scale(${vsScale})`,
            color: gold,
            textShadow: `0 0 ${28 * vsGlow}px rgba(247,217,0,${vsGlow})`,
          }}
        >
          <Text size={58} style={{ fontStyle: "italic", fontWeight: 900 }}>
            VS
          </Text>
        </div>

        <div
          style={{
            transform: `translateX(${unitedX}px)`,
            color: frame % 90 < 22 ? "#FFFFFF"
              : frame % 90 < 45 ? "#FF5148"
              : frame % 90 < 67 ? "#FFFFFF"
              : "#FF5148",
            textShadow: `0 0 ${glowPulse}px rgba(218,41,28,0.9)`,
          }}
        >
          <Text
            size={58}
            style={{ fontWeight: 900, letterSpacing: 1 }}
          >
            {matchData.awayTeam.toUpperCase()}
          </Text>
          <div
            style={{
              height: 4,
              width: 380,
              margin: "12px auto 0",
              background:
                "linear-gradient(90deg, transparent, #FF5148, #FFFFFF, transparent)",
              boxShadow: "0 0 18px rgba(218,41,28,0.8)",
            }}
          />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 900,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 44,
          transform: `scale(${vsScale})`,
        }}
      >
        {matchData.homeLogo ? <Img
          src={staticFile(matchData.homeLogo)}
          style={{
            width: 210,
            height: 210,
            objectFit: "contain",
            transform: `scale(${logoPulse})`,
            filter: `drop-shadow(0 0 ${glowPulse}px rgba(76,184,255,0.85))`,
          }}
        /> : <Text size={42}>{matchData.homeShort}</Text>}

        <div
          style={{
            color: "#FFFFFF",
            textShadow: `0 0 ${glowPulse}px rgba(255,255,255,0.9)`,
            transform: `scale(${1 + Math.sin(frame / 3) * 0.04})`,
          }}
        >
          <Text size={70} style={{ fontStyle: "italic", fontWeight: 900 }}>
            VS
          </Text>
        </div>

        {matchData.awayLogo ? <Img
          src={staticFile(matchData.awayLogo)}
          style={{
            width: 210,
            height: 210,
            objectFit: "contain",
            transform: `scale(${2 - logoPulse})`,
            filter: `drop-shadow(0 0 ${glowPulse}px rgba(218,41,28,0.9))`,
          }}
        /> : <Text size={42}>{matchData.awayShort}</Text>}
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 200,
          left: 50,
          right: 50,
          padding: "22px 18px",
          borderRadius: 18,
          border: "2px solid rgba(255,255,255,0.5)",
          background: "rgba(3,7,16,0.82)",
          textAlign: "center",
          opacity: interpolate(frame, [18, 30], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          boxShadow: "0 0 32px rgba(0,0,0,0.5)",
        }}
      >
        <Text size={28} color="#FFD36A" style={{ letterSpacing: 4 }}>
          MATCHDAY PREVIEW
        </Text>
        <Text
          size={23}
          color="#D8DCE5"
          style={{ marginTop: 14, letterSpacing: 2 }}
        >
          {matchData.matchDate.toUpperCase()}
        </Text>
      </div>
    </AbsoluteFill>
  );
};

const BrunoSpotlight: React.FC = () => {
  const frame = useCurrentFrame();

  const opacity = interpolate(frame, [0, 12, 135, 150], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const slideX = interpolate(frame, [0, 20], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const glow = 14 + (Math.sin(frame / 5) + 1) * 8;
  const dateZoom = interpolate(frame, [0, 18, 36, 60], [0.72, 1.12, 1, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dateColor =
    frame % 72 < 24 ? "#F7D900" : frame % 72 < 48 ? "#FFFFFF" : "#DA291C";

  return (
    <AbsoluteFill
      style={{
        opacity,
        overflow: "hidden",
        background:
          "radial-gradient(ellipse at 24% 45%, rgba(247,217,0,0.19), transparent 48%), radial-gradient(ellipse at 76% 45%, rgba(218,41,28,0.24), transparent 48%), linear-gradient(145deg, #030710, #10050C)",
      }}
    >
      <Text
        size={27}
        color="#FFFFFF"
        style={{
          position: "absolute",
          top: 210,
          left: 0,
          right: 0,
          textAlign: "center",
          letterSpacing: 6,
        }}
      >
        KEY PLAYERS
      </Text>

      <div
        style={{
          position: "absolute",
          top: 285,
          left: "50%",
          width: 3,
          height: 900,
          transform: "translateX(-50%)",
          background:
            "linear-gradient(180deg, transparent, #FFFFFF, transparent)",
          opacity: 0.35,
        }}
      />

      {/* LIVERPOOL FC — VIRGIL VAN DIJK */}
      <div
        style={{
          position: "absolute",
          left: 45,
          top: 350,
          width: 470,
          transform: `translateX(${-slideX}px)`,
        }}
      >
        <Text
          size={25}
          color="#C8102E"
          style={{ letterSpacing: 2, lineHeight: 1.2 }}
        >
          {matchData.homeTeam.toUpperCase()}
        </Text>
        <div style={{ marginTop: 18 }}>
          <Text
            size={53}
            color="#FFFFFF"
            style={{ fontStyle: "italic", lineHeight: 0.98 }}
          >
            {matchData.homePlayerName ? matchData.homePlayerName.toUpperCase().split(" ").slice(0, -1).join(" ") || matchData.homePlayerName.toUpperCase() : "PLAYER PROFILE"}
          </Text>
          <Text
            size={53}
            color="#FFFFFF"
            style={{ fontStyle: "italic", lineHeight: 0.98 }}
          >
            {matchData.homePlayerName ? matchData.homePlayerName.toUpperCase().split(" ").slice(-1)[0] : "UNAVAILABLE"}
          </Text>
        </div>
        <div
          style={{
            marginTop: 22,
            width: 260,
            height: 4,
            background: "linear-gradient(90deg, #C8102E, transparent)",
          }}
        />
        <Text
          size={21}
          color="#DCE2ED"
          style={{ marginTop: 18, letterSpacing: 1 }}
        >
          {matchData.homePlayerRole || "PROFILE UNAVAILABLE"}
        </Text>
        <Text
          size={18}
          color="#AEB8C9"
          style={{ marginTop: 12, letterSpacing: 1 }}
        >
          {matchData.homePlayerTrait || ""}
        </Text>
      </div>

      {/* BRIGHTON — PASCAL GROSS */}
      <div
        style={{
          position: "absolute",
          right: 40,
          top: 350,
          width: 470,
          textAlign: "right",
          transform: `translateX(${slideX}px)`,
        }}
      >
        <Text
          size={25}
          color="#0057B8"
          style={{ letterSpacing: 2, lineHeight: 1.2 }}
        >
          {matchData.awayTeam.toUpperCase()}
        </Text>
        <div style={{ marginTop: 18 }}>
          <Text
            size={53}
            color="#FFFFFF"
            style={{ fontStyle: "italic", lineHeight: 0.98 }}
          >
            {matchData.awayPlayerName ? matchData.awayPlayerName.toUpperCase().split(" ").slice(0, -1).join(" ") || matchData.awayPlayerName.toUpperCase() : "PLAYER PROFILE"}
          </Text>
          <Text
            size={53}
            color="#FFFFFF"
            style={{ fontStyle: "italic", lineHeight: 0.98 }}
          >
            {matchData.awayPlayerName ? matchData.awayPlayerName.toUpperCase().split(" ").slice(-1)[0] : "UNAVAILABLE"}
          </Text>
        </div>
        <div
          style={{
            marginTop: 22,
            marginLeft: "auto",
            width: 260,
            height: 4,
            background: "linear-gradient(90deg, transparent, #0057B8)",
          }}
        />
        <Text
          size={21}
          color="#DCE2ED"
          style={{ marginTop: 18, letterSpacing: 1 }}
        >
          {matchData.awayPlayerRole || "PROFILE UNAVAILABLE"}
        </Text>
        <Text
          size={18}
          color="#AEB8C9"
          style={{ marginTop: 12, letterSpacing: 1 }}
        >
          {matchData.awayPlayerTrait || ""}
        </Text>
      </div>

      {/* MATCH DATE AND TIME — animated in the space above the players */}
      <div
        style={{
          position: "absolute",
          top: 735,
          left: 0,
          right: 0,
          zIndex: 5,
          textAlign: "center",
          transform: `scale(${dateZoom})`,
          transformOrigin: "center center",
          textShadow: `0 0 ${glow}px ${dateColor}`,
        }}
      >
        <Text
          size={52}
          color={dateColor}
          style={{ fontWeight: 900, letterSpacing: 3, lineHeight: 1.1 }}
        >
          {`${matchData.matchDate.split(" ")[1].toUpperCase()} ${matchData.matchDate.split(" ")[0]} • ${matchData.matchDay.toUpperCase()}`}
        </Text>
        <Text
          size={62}
          color="#FFFFFF"
          style={{
            marginTop: 14,
            fontWeight: 900,
            letterSpacing: 2,
            lineHeight: 1.1,
          }}
        >
          {`${Number(matchData.kickoffMyanmar.split(":")[0]) % 12 || 12}:${matchData.kickoffMyanmar.split(":")[1]} ${Number(matchData.kickoffMyanmar.split(":")[0]) >= 12 ? "PM" : "AM"} (MMT)`}
        </Text>
      </div>

      {matchData.homePlayer && <Img
        src={staticFile(matchData.homePlayer)}
        style={{
          position: "absolute",
          height: "43%",
          width: "48%",
          objectFit: "contain",
          objectPosition: "bottom center",
          left: 0,
          bottom: 0,
          transform: `translateX(${-slideX * 0.35}px)`,
          filter: `drop-shadow(0 0 ${glow}px rgba(200,16,46,0.45))`,
        }}
      />}

      {matchData.awayPlayer && <Img
        src={staticFile(matchData.awayPlayer)}
        style={{
          position: "absolute",
          height: "43%",
          width: "48%",
          objectFit: "contain",
          objectPosition: "bottom center",
          right: 0,
          bottom: 0,
          transform: `translateX(${slideX * 0.35}px)`,
          filter: `drop-shadow(0 0 ${glow}px rgba(0,87,184,0.55))`,
        }}
      />}

      <div
        style={{
          position: "absolute",
          bottom: 175,
          left: 60,
          right: 60,
          height: 3,
          background:
            "linear-gradient(90deg, transparent, #C8102E, #FFFFFF, #0057B8, transparent)",
          opacity: 0.85,
        }}
      />
    </AbsoluteFill>
  );
};

const PredictionGraphic: React.FC<{ duration: number }> = ({ duration }) => {
const frame = useCurrentFrame();

const fadeInFrames = Math.min(12, Math.max(1, Math.floor(duration / 4)));
const fadeOutStart = Math.max(fadeInFrames, duration - 9);
const progress = interpolate(frame, [0, fadeInFrames, fadeOutStart, duration], [0, 1, 1, 0], {
extrapolateLeft: "clamp",
extrapolateRight: "clamp",
});

const scale = interpolate(frame, [0, fadeInFrames], [0.7, 1], {
extrapolateLeft: "clamp",
extrapolateRight: "clamp",
});

const sweep = ((frame * 14) % 700) - 350;

return (
<AbsoluteFill
style={{
justifyContent: "center",
alignItems: "center",
opacity: progress,
transform: `scale(${scale})`,
}}
>
<div
style={{
width: "86%",
padding: "38px 20px",
borderRadius: 24,
border: "2px solid rgba(255,190,60,0.9)",
background: "linear-gradient(135deg, rgba(20,4,10,0.96), rgba(3,7,16,0.96))",
textAlign: "center",
boxShadow: "0 0 35px rgba(255,50,35,0.45)",
overflow: "hidden",
}}
>
<Text
size={32}
style={{
color: "#FFD36A",
letterSpacing: 5,
textShadow: "0 0 20px rgba(255,190,60,0.9)",
}}
>
MATCH PREDICTION
</Text>

    <div
      style={{
        height: 4,
        margin: "26px auto",
        width: "75%",
        background: `linear-gradient(90deg, transparent, #FF3434, #FFD36A, transparent)`,
        transform: `translateX(${sweep}px)`,
      }}
    />

    <Text
      size={42}
      style={{
        color: "#FFFFFF",
        fontWeight: 900,
        letterSpacing: 2,
        textShadow: "0 0 22px rgba(255,45,45,0.95)",
      }}
    >
      {matchData.prediction || "MATCH PREDICTION"}
    </Text>
  </div>
</AbsoluteFill>

);
};


const AudienceQuestionGraphic: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = 150;
  const fade = interpolate(frame, [0, 12, 138, duration], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(frame, [0, 12], [0.88, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glow = 0.35 + 0.25 * Math.sin(frame / 9);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        opacity: fade,
        transform: `scale(${scale})`,
        background: "rgba(2,6,16,0.58)",
      }}
    >
      <div
        style={{
          width: 900,
          padding: "42px 34px",
          boxSizing: "border-box",
          borderRadius: 30,
          textAlign: "center",
          background: "linear-gradient(145deg, rgba(5,15,32,0.98), rgba(14,29,48,0.97))",
          border: "2px solid rgba(247,217,0,0.85)",
          boxShadow: `0 0 42px rgba(247,217,0,${glow})`,
        }}
      >
        <Text size={25} color={gold} style={{ letterSpacing: 5 }}>
          YOUR PREDICTION
        </Text>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-around",
            marginTop: 34,
            gap: 20,
          }}
        >
          <div style={{ width: 300, display: "flex", flexDirection: "column", alignItems: "center" }}>
            {matchData.homeLogo ? (
              <Img src={staticFile(matchData.homeLogo)} style={{ width: 145, height: 145, objectFit: "contain" }} />
            ) : null}
            <Text size={34} style={{ marginTop: 14 }}>{matchData.homeShort}</Text>
          </div>
          <Text size={42} color={gold}>VS</Text>
          <div style={{ width: 300, display: "flex", flexDirection: "column", alignItems: "center" }}>
            {matchData.awayLogo ? (
              <Img src={staticFile(matchData.awayLogo)} style={{ width: 145, height: 145, objectFit: "contain" }} />
            ) : null}
            <Text size={34} style={{ marginTop: 14 }}>{matchData.awayShort}</Text>
          </div>
        </div>
        <div
          style={{
            width: "78%",
            height: 4,
            margin: "34px auto 28px",
            background: `linear-gradient(90deg, transparent, ${gold}, #FFFFFF, ${gold}, transparent)`,
          }}
        />
        <Text size={39} color="#FFFFFF" style={{ lineHeight: 1.25 }}>
          ဘယ်အသင်းနိုင်မယ်ထင်လဲ?
        </Text>
        <Text size={25} color="#D5DFEA" weight={700} style={{ marginTop: 18 }}>
          သင့်ရဲ့ခန့်မှန်းချက်ကို Comment မှာ ရေးခဲ့ပါဦး
        </Text>
      </div>
    </AbsoluteFill>
  );
};

export const ExperimentalFullVisualCtcComposition: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#030710" }}>
      <StadiumBackground />
      <PersistentHeader />
      <Sequence durationInFrames={240}>
        <MatchGraphic />
      </Sequence>
      <CueTimeline />
      <Sequence
        from={Math.max(0, durationInFrames - 150)}
        durationInFrames={Math.min(150, durationInFrames)}
      >
        <AudienceQuestionGraphic />
      </Sequence>
      <Audio src={staticFile(preview.audio)} />
      <ExperimentalSubtitleOverlay />
    </AbsoluteFill>
  );
};

export const ExperimentalFullVisualCtcEntry: React.FC = () => (
  <Composition
    id="ExperimentalFullVisualCtcPreview"
    component={ExperimentalFullVisualCtcComposition}
    durationInFrames={Math.max(1, Math.ceil(preview.durationSeconds * 30))}
    fps={30}
    width={1080}
    height={1920}
  />
);
