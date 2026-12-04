import React from "react";
import { Composition } from "remotion";
import {
  PredictionOverlayComposition,
  PredictionOverlayProps,
} from "./PredictionOverlayComposition";

const defaultProps: PredictionOverlayProps = {
  homeTeam: "ARSENAL",
  awayTeam: "EVERTON",
  homeScore: 2,
  awayScore: 1,
};

export const PredictionOverlayRoot: React.FC = () => {
  return (
    <Composition
      id="PredictionOverlay"
      component={PredictionOverlayComposition}
      durationInFrames={210}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={defaultProps}
    />
  );
};
