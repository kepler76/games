// src/lib/gameLogic.test.ts
import { describe, it, expect } from "vitest";
import {
  generateGrid,
  isValidWord,
  calculateScore,
  findAllWords,
  findWordPath,
} from "./gameLogic";

describe("generateGrid", () => {
  it("should generate a grid of the correct size", () => {
    const size = 4;
    const grid = generateGrid(size);
    expect(grid).toHaveLength(size);
    grid.forEach((row) => {
      expect(row).toHaveLength(size);
    });
  });

  it("should generate different grids (probabilistically)", () => {
    const size = 4;
    const grid1 = generateGrid(size);
    const grid2 = generateGrid(size);
    // While theoretically possible to be same, very unlikely
    expect(grid1).not.toEqual(grid2);
  });
});

describe("Game Logic", () => {
  const dictionary = new Set([
    "HELLO",
    "WORLD",
    "TABLE",
    "DOG",
    "CAT",
    "GO",
    "AT",
    "GOT",
    "AGO",
  ]);
  const grid = [
    ["C", "A", "T"],
    ["O", "G", "O"],
    ["D", "O", "G"],
  ];

  it("isValidWord should validate words correctly", () => {
    expect(isValidWord("HELLO", dictionary)).toBe(true);
    expect(isValidWord("TABLE", dictionary)).toBe(true);
    expect(isValidWord("DOG", dictionary)).toBe(true);
    expect(isValidWord("XYZ", dictionary)).toBe(false);
    expect(isValidWord("AB", dictionary)).toBe(false); // Too short
  });

  it("calculateScore should return correct scores", () => {
    expect(calculateScore("CAT")).toBe(1); // 3 letters
    expect(calculateScore("CATS")).toBe(1); // 4 letters
    expect(calculateScore("TABLE")).toBe(2); // 5 letters
    expect(calculateScore("ACTION")).toBe(3); // 6 letters
    expect(calculateScore("ADDRESS")).toBe(5); // 7 letters
    expect(calculateScore("QUESTION")).toBe(11); // 8 letters
    expect(calculateScore("AB")).toBe(0); // Invalid length (though logic handles <3 separately, good to check)
  });

  it("findAllWords should find all valid words", () => {
    const words = findAllWords(grid, dictionary);
    expect(words).toEqual(expect.arrayContaining(["CAT", "DOG", "AGO", "GOT"]));
  });

  it("findWordPath should find the path of a word", () => {
    const path = findWordPath(grid, "CAT");
    expect(path).toEqual([
      { row: 0, col: 0 },
      { row: 0, col: 1 },
      { row: 0, col: 2 },
    ]);
  });

  it("findWordPath should return an empty array for a word not on the board", () => {
    const path = findWordPath(grid, "HELLO");
    expect(path).toEqual([]);
  });
});
