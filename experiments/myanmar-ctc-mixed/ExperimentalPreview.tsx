import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  staticFile,
} from "remotion";
import preview from "./preview-converted-test.json";
import { ExperimentalSubtitleOverlay } from "./ExperimentalSubtitleOverlay";

const ExperimentalPreview: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#030710" }}>
    <Audio src={staticFile("assets/mp3/arsenal-hull-city.mp3")} />
    <ExperimentalSubtitleOverlay />
  </AbsoluteFill>
);

export const ExperimentalPreviewEntry: React.FC = () => (
  <Composition
    id="ExperimentalMyanmarCtcPreview"
    component={ExperimentalPreview}
    durationInFrames={Math.ceil(preview.durationSeconds * 30)}
    fps={30}
    width={1080}
    height={1920}
  />
);
