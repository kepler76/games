// src/lib/gameLogic.ts

const letterDistribution = {
  A: 9,
  B: 2,
  C: 2,
  D: 4,
  E: 12,
  F: 2,
  G: 3,
  H: 2,
  I: 9,
  J: 1,
  K: 1,
  L: 4,
  M: 2,
  N: 6,
  O: 8,
  P: 2,
  Q: 1,
  R: 6,
  S: 4,
  T: 6,
  U: 4,
  V: 2,
  W: 2,
  X: 1,
  Y: 2,
  Z: 1,
};

const letters = Object.entries(letterDistribution).flatMap(([letter, count]) =>
  Array(count).fill(letter),
);

export function generateGrid(size: number): string[][] {
  const grid: string[][] = [];
  const availableLetters = [...letters];
  for (let i = 0; i < size; i++) {
    const row: string[] = [];
    for (let j = 0; j < size; j++) {
      if (availableLetters.length > 0) {
        const randomIndex = Math.floor(Math.random() * availableLetters.length);
        row.push(availableLetters.splice(randomIndex, 1)[0]);
      }
    }
    grid.push(row);
  }
  return grid;
}

export function isValidWord(word: string, dictionary: Set<string>): boolean {
  if (word.length < 3) return false;
  return dictionary.has(word.toUpperCase());
}

export function calculateScore(word: string): number {
  const length = word.length;
  if (length < 3) return 0;
  if (length <= 4) return 1;
  if (length === 5) return 2;
  if (length === 6) return 3;
  if (length === 7) return 5;
  return 11;
}

function findWordsFromCell(
  grid: string[][],
  dictionary: Set<string>,
  visited: boolean[][],
  row: number,
  col: number,
  currentWord: string,
  foundWords: Set<string>,
) {
  const numRows = grid.length;
  const numCols = grid[0].length;

  if (
    row < 0 ||
    row >= numRows ||
    col < 0 ||
    col >= numCols ||
    visited[row][col]
  ) {
    return;
  }

  visited[row][col] = true;
  currentWord += grid[row][col];

  // A helper function to check if the current prefix is valid
  const isPrefix = (prefix: string) => {
    for (const word of dictionary) {
      if (word.startsWith(prefix)) {
        return true;
      }
    }
    return false;
  };

  if (isPrefix(currentWord)) {
    if (isValidWord(currentWord, dictionary)) {
      foundWords.add(currentWord);
    }

    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        if (i === 0 && j === 0) continue;
        findWordsFromCell(
          grid,
          dictionary,
          visited,
          row + i,
          col + j,
          currentWord,
          foundWords,
        );
      }
    }
  }

  visited[row][col] = false;
}

export function findAllWords(
  grid: string[][],
  dictionary: Set<string>,
): string[] {
  const foundWords = new Set<string>();
  const numRows = grid.length;
  if (numRows === 0) {
    return [];
  }
  const numCols = grid[0].length;

  for (let i = 0; i < numRows; i++) {
    for (let j = 0; j < numCols; j++) {
      const visited = Array(numRows)
        .fill(false)
        .map(() => Array(numCols).fill(false));
      findWordsFromCell(grid, dictionary, visited, i, j, "", foundWords);
    }
  }

  return Array.from(foundWords).sort();
}

function findPath(
  grid: string[][],
  word: string,
  visited: boolean[][],
  row: number,
  col: number,
  index: number,
  currentPath: { row: number; col: number }[],
): boolean {
  const numRows = grid.length;
  const numCols = grid[0].length;

  if (index === word.length) {
    return true;
  }

  if (
    row < 0 ||
    row >= numRows ||
    col < 0 ||
    col >= numCols ||
    visited[row][col] ||
    grid[row][col] !== word[index]
  ) {
    return false;
  }

  visited[row][col] = true;
  currentPath.push({ row, col });

  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      if (i === 0 && j === 0) continue;

      if (
        findPath(grid, word, visited, row + i, col + j, index + 1, currentPath)
      ) {
        return true;
      }
    }
  }

  currentPath.pop();
  visited[row][col] = false;
  return false;
}

export function findWordPath(
  grid: string[][],
  word: string,
): { row: number; col: number }[] {
  const numRows = grid.length;
  if (numRows === 0 || word.length === 0) {
    return [];
  }
  const numCols = grid[0].length;

  for (let i = 0; i < numRows; i++) {
    for (let j = 0; j < numCols; j++) {
      const path: { row: number; col: number }[] = [];
      const visited = Array(numRows)
        .fill(false)
        .map(() => Array(numCols).fill(false));
      if (findPath(grid, word, visited, i, j, 0, path)) {
        return path;
      }
    }
  }

  return [];
}
