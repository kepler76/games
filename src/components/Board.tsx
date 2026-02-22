// src/components/Board.tsx
import React from "react";
import "./Board.css";
import "./SelectionLine.css";

interface BoardProps {
  grid: string[][];
  onMouseDown: (coords: { row: number; col: number }) => void;
  onMouseEnter: (coords: { row: number; col: number }) => void;
  selected: { row: number; col: number }[];
}

export const Board: React.FC<BoardProps> = ({
  grid,
  onMouseDown,
  onMouseEnter,
  selected,
}) => {
  return (
    <div className="board-container">
      {grid.map((row, rowIndex) => (
        <React.Fragment key={rowIndex}>
          {row.map((letter, colIndex) => {
            const isSelected = selected.some(
              (cell) => cell.row === rowIndex && cell.col === colIndex,
            );
            const isStartCell =
              selected.length > 0 &&
              selected[0].row === rowIndex &&
              selected[0].col === colIndex;

            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`board-cell ${isSelected ? "selected" : ""}`}
                onMouseDown={() =>
                  onMouseDown({ row: rowIndex, col: colIndex })
                }
                onMouseEnter={() =>
                  onMouseEnter({ row: rowIndex, col: colIndex })
                }
                data-row={rowIndex}
                data-col={colIndex}
              >
                {letter}
                {isStartCell && <span className="start-dot"></span>}
              </div>
            );
          })}
        </React.Fragment>
      ))}
    </div>
  );
};
