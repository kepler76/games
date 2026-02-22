// src/components/SelectionLine.tsx
import React from "react";

interface SelectionLineProps {
  points: { x: number; y: number }[];
}

export const SelectionLine: React.FC<SelectionLineProps> = ({ points }) => {
  if (points.length < 2) {
    return null;
  }

  const pathData =
    "M " +
    points
      .map((p) => {
        return `${p.x} ${p.y}`;
      })
      .join(" L ");

  return (
    <svg className="selection-line-svg">
      <path d={pathData} />
    </svg>
  );
};
