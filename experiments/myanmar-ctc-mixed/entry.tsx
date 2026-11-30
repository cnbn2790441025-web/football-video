import { registerRoot } from "remotion";
import React from "react";
import { ExperimentalPreviewEntry } from "./ExperimentalPreview";

const ExperimentalRoot: React.FC = () => (
  <ExperimentalPreviewEntry />
);

registerRoot(ExperimentalRoot);
