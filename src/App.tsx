import { useState, useEffect, useRef } from "react";
import "./App.css";
import {
  generateGrid,
  isValidWord,
  calculateScore,
  findAllWords,
  findWordPath,
} from "./lib/gameLogic";
import { Board } from "./components/Board";
import { SelectionLine } from "./components/SelectionLine";
import { DefinitionPopup } from "./components/DefinitionPopup";

// Configurable grid size
const GRID_SIZE = 4;

function App() {
  const [grid, setGrid] = useState<string[][]>([]);
  const [selectedCells, setSelectedCells] = useState<
    { row: number; col: number }[]
  >([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const [score, setScore] = useState(0);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [dictionary, setDictionary] = useState<Set<string>>(new Set());
  const [linePoints, setLinePoints] = useState<{ x: number; y: number }[]>([]);
  const boardRef = useRef<HTMLDivElement>(null);
  const [allWords, setAllWords] = useState<string[]>([]);
  const [showDefinitionPopup, setShowDefinitionPopup] = useState(false);
  const [definitionContent, setDefinitionContent] = useState("");
  const [popupPosition, setPopupPosition] = useState({ x: 0, y: 0 });

  const newGame = () => {
    const newGrid = generateGrid(GRID_SIZE);
    setGrid(newGrid);
    setSelectedCells([]);
    setScore(0);
    setFoundWords([]);
    setMessage("");
    setAllWords([]);
  };

  useEffect(() => {
    fetch("/dictionary.txt")
      .then((response) => response.text())
      .then((text) => {
        const words = new Set(
          text.split("\n").map((word) => word.toUpperCase().trim()),
        );
        setDictionary(words);
        newGame();
      });
  }, []);

  const handleMouseDown = (coords: { row: number; col: number }) => {
    setIsSelecting(true);
    setSelectedCells([coords]);
  };

  const handleMouseEnter = (coords: { row: number; col: number }) => {
    if (isSelecting) {
      const lastCell = selectedCells[selectedCells.length - 1];
      const dx = Math.abs(coords.row - lastCell.row);
      const dy = Math.abs(coords.col - lastCell.col);

      if (
        dx <= 1 &&
        dy <= 1 &&
        !selectedCells.some((c) => c.row === coords.row && c.col === coords.col)
      ) {
        setSelectedCells([...selectedCells, coords]);
      }
    }
  };

  const handleMouseUp = () => {
    setIsSelecting(false);
    const word = selectedCells.map((c) => grid[c.row][c.col]).join("");
    if (word.length > 0) {
      if (isValidWord(word, dictionary) && !foundWords.includes(word)) {
        const wordScore = calculateScore(word);
        setScore(score + wordScore);
        setFoundWords([...foundWords, word]);
        setMessage(`Found "${word}" for ${wordScore} points!`);
      } else if (foundWords.includes(word)) {
        setMessage(`You already found "${word}"!`);
      } else {
        setMessage(`"${word}" is not a valid word.`);
      }
    }
    setSelectedCells([]);
    setLinePoints([]);
  };

  const handleSolve = async () => {
    if (grid.length > 0 && dictionary.size > 0) {
      const allPossibleWords = findAllWords(grid, dictionary);

      const wordsWithDefinitions: string[] = [];
      const definitionPromises = allPossibleWords.map(async (word) => {
        try {
          const response = await fetch(
            `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`,
          );
          if (response.ok) {
            const data = await response.json();
            // Check if a definition exists in the response
            if (data && Array.isArray(data) && data.length > 0) {
              const firstMeaning = data[0].meanings?.[0];
              const firstDefinition =
                firstMeaning?.definitions?.[0]?.definition;
              if (firstDefinition) {
                return word; // Return the word if a definition is found
              }
            }
          }
        } catch (error) {
          console.error(`Error fetching definition for ${word}:`, error);
        }
        return null; // Return null if no definition or error
      });

      const results = await Promise.all(definitionPromises);
      results.forEach((word) => {
        if (word) {
          wordsWithDefinitions.push(word);
        }
      });

      setAllWords(wordsWithDefinitions.sort());
    }
  };

  const handleWordHover = (word: string, event: React.MouseEvent) => {
    if (grid.length > 0) {
      const path = findWordPath(grid, word);
      setSelectedCells(path);
      handleShowDefinition(word, event);
    }
  };

  const handleWordLeave = () => {
    setSelectedCells([]);
    handleHideDefinition();
  };

  const handleShowDefinition = async (
    word: string,
    event: React.MouseEvent,
  ) => {
    let definition = "No definition found.";
    try {
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`,
      );
      if (response.ok) {
        const data = await response.json();
        if (data && Array.isArray(data) && data.length > 0) {
          const firstMeaning = data[0].meanings?.[0];
          const firstDefinition = firstMeaning?.definitions?.[0]?.definition;
          if (firstDefinition) {
            definition = firstDefinition;
          } else {
            definition = "Definition found, but could not parse content.";
          }
        }
      } else {
        definition = `Could not fetch definition: ${response.statusText}`;
      }
    } catch (error) {
      definition = `Error fetching definition: ${error instanceof Error ? error.message : String(error)}`;
    }

    setDefinitionContent(definition);
    setShowDefinitionPopup(true);
    setPopupPosition({ x: event.clientX + 10, y: event.clientY + 10 }); // Offset from mouse pointer
  };

  const handleHideDefinition = () => {
    setShowDefinitionPopup(false);
    setDefinitionContent("");
  };

  useEffect(() => {
    if (boardRef.current) {
      const points = selectedCells.map(({ row, col }) => {
        const cellElement = boardRef.current?.querySelector(
          `[data-row="${row}"][data-col="${col}"]`,
        );
        if (cellElement) {
          const rect = cellElement.getBoundingClientRect();
          const boardRect = boardRef.current!.getBoundingClientRect();
          return {
            x: rect.left - boardRect.left + rect.width / 2,
            y: rect.top - boardRect.top + rect.height / 2,
          };
        }
        return { x: 0, y: 0 };
      });
      setLinePoints(points);
    }
  }, [selectedCells]);

  return (
    <div
      className="app-container"
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <header>
        <h1>Boggle</h1>
        <div className="game-stats">
          <div className="stat">
            <h2>Score: {score}</h2>
          </div>
          <button onClick={newGame} className="new-game-btn">
            New Game
          </button>
          <button onClick={handleSolve} className="new-game-btn">
            Solve
          </button>
        </div>
      </header>
      <main>
        <div className="game-area">
          {grid.length > 0 ? (
            <div ref={boardRef} style={{ position: "relative" }}>
              <Board
                grid={grid}
                selected={selectedCells}
                onMouseDown={handleMouseDown}
                onMouseEnter={handleMouseEnter}
              />
              <SelectionLine points={linePoints} />
            </div>
          ) : (
            <p>Loading...</p>
          )}
          {message && <p className="message">{message}</p>}
        </div>
        <div className="sidebar">
          <h2>Found Words ({foundWords.length})</h2>
          <ul className="word-list">
            {foundWords.map((word, index) => (
              <li
                key={index}
                onMouseEnter={(e) => handleWordHover(word, e)}
                onMouseLeave={handleWordLeave}
              >
                {word}
              </li>
            ))}
          </ul>
        </div>
        {allWords.length > 0 && (
          <div className="sidebar">
            <h2>All Words ({allWords.length})</h2>
            <ul className="word-list">
              {allWords.map((word, index) => (
                <li
                  key={index}
                  onMouseEnter={(e) => handleWordHover(word, e)}
                  onMouseLeave={handleWordLeave}
                >
                  {word}
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
      <DefinitionPopup
        isVisible={showDefinitionPopup}
        content={definitionContent}
        position={popupPosition}
      />
    </div>
  );
}

export default App;
