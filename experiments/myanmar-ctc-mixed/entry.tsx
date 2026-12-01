import { registerRoot } from "remotion";
import React from "react";
import { ExperimentalFullVisualCtcEntry } from "./ExperimentalFullVisualComposition";

const ExperimentalRoot: React.FC = () => (
  <ExperimentalFullVisualCtcEntry />
);

registerRoot(ExperimentalRoot);
