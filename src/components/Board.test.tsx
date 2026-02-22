// src/components/Board.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { Board } from "./Board";
import { describe, it, expect, vi } from "vitest";

describe("Board", () => {
  const mockGrid = [
    ["A", "B"],
    ["C", "D"],
  ];

  it("renders the grid correctly", () => {
    render(
      <Board
        grid={mockGrid}
        onMouseDown={() => {}}
        onMouseEnter={() => {}}
        selected={[]}
      />,
    );
    expect(screen.getByText("A")).toBeInTheDocument();
    expect(screen.getByText("B")).toBeInTheDocument();
    expect(screen.getByText("C")).toBeInTheDocument();
    expect(screen.getByText("D")).toBeInTheDocument();
  });

  it("calls onMouseDown when a cell is clicked", () => {
    const handleMouseDown = vi.fn();
    render(
      <Board
        grid={mockGrid}
        onMouseDown={handleMouseDown}
        onMouseEnter={() => {}}
        selected={[]}
      />,
    );
    fireEvent.mouseDown(screen.getByText("A"));
    expect(handleMouseDown).toHaveBeenCalledWith({ row: 0, col: 0 });
  });

  it("calls onMouseEnter when the mouse enters a cell", () => {
    const handleMouseEnter = vi.fn();
    render(
      <Board
        grid={mockGrid}
        onMouseDown={() => {}}
        onMouseEnter={handleMouseEnter}
        selected={[]}
      />,
    );
    fireEvent.mouseEnter(screen.getByText("B"));
    expect(handleMouseEnter).toHaveBeenCalledWith({ row: 0, col: 1 });
  });

  it("applies selected class when a cell is selected", () => {
    render(
      <Board
        grid={mockGrid}
        selected={[{ row: 0, col: 0 }]}
        onMouseDown={() => {}}
        onMouseEnter={() => {}}
      />,
    );
    const cellA = screen.getByText("A");
    expect(cellA).toHaveClass("selected");

    const cellB = screen.getByText("B");
    expect(cellB).not.toHaveClass("selected");
  });
});
