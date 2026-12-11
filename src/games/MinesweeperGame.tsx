// src/components/MinesweeperGame.tsx

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Bomb, Flag, RefreshCw } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// --- Configuration et Types ---
type Difficulty = "easy" | "medium" | "hard";
const gameSettings = {
  easy: { rows: 9, cols: 9, mines: 10 },
  medium: { rows: 16, cols: 16, mines: 40 },
  hard: { rows: 16, cols: 30, mines: 99 },
};

type CellState = {
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacentMines: number;
};
type GameStatus = "playing" | "won" | "lost";

// --- Fonctions utilitaires ---
const createEmptyBoard = (rows: number, cols: number): CellState[][] =>
  Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      adjacentMines: 0,
    }))
  );

// --- Composant Principal du Jeu ---
export const MinesweeperGame = () => {
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [board, setBoard] = useState<CellState[][]>(() =>
    createEmptyBoard(gameSettings.easy.rows, gameSettings.easy.cols)
  );
  const [gameStatus, setGameStatus] = useState<GameStatus>("playing");
  const [firstClick, setFirstClick] = useState(true);
  const [flagsLeft, setFlagsLeft] = useState(gameSettings.easy.mines);

  const { rows, cols, mines } = gameSettings[difficulty];

  // Recrée le plateau quand la difficulté change
  useEffect(() => {
    handleRestart();
  }, [difficulty]);

  const handleRestart = () => {
    setBoard(createEmptyBoard(rows, cols));
    setGameStatus("playing");
    setFirstClick(true);
    setFlagsLeft(mines);
  };

  const generateBoard = (firstClickRow: number, firstClickCol: number) => {
    const newBoard = createEmptyBoard(rows, cols);
    let minesPlaced = 0;

    // Placer les mines aléatoirement
    while (minesPlaced < mines) {
      const r = Math.floor(Math.random() * rows);
      const c = Math.floor(Math.random() * cols);
      // Assure que le premier clic n'est jamais une mine
      if (
        !newBoard[r][c].isMine &&
        !(r === firstClickRow && c === firstClickCol)
      ) {
        newBoard[r][c].isMine = true;
        minesPlaced++;
      }
    }

    // Calculer les mines adjacentes
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!newBoard[r][c].isMine) {
          let count = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              if (dr === 0 && dc === 0) continue;
              const nr = r + dr;
              const nc = c + dc;
              if (
                nr >= 0 &&
                nr < rows &&
                nc >= 0 &&
                nc < cols &&
                newBoard[nr][nc].isMine
              ) {
                count++;
              }
            }
          }
          newBoard[r][c].adjacentMines = count;
        }
      }
    }
    return newBoard;
  };

  const revealCells = (r: number, c: number, currentBoard: CellState[][]) => {
    if (
      r < 0 ||
      r >= rows ||
      c < 0 ||
      c >= cols ||
      currentBoard[r][c].isRevealed ||
      currentBoard[r][c].isFlagged
    ) {
      return;
    }
    currentBoard[r][c].isRevealed = true;
    if (currentBoard[r][c].adjacentMines === 0 && !currentBoard[r][c].isMine) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          revealCells(r + dr, c + dc, currentBoard);
        }
      }
    }
  };

  const checkWinCondition = (currentBoard: CellState[][]) => {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!currentBoard[r][c].isMine && !currentBoard[r][c].isRevealed) {
          return false;
        }
      }
    }
    return true;
  };

  const handleCellClick = (r: number, c: number) => {
    if (
      gameStatus !== "playing" ||
      board[r][c].isRevealed ||
      board[r][c].isFlagged
    )
      return;

    let currentBoard = board;
    if (firstClick) {
      currentBoard = generateBoard(r, c);
      setFirstClick(false);
    }

    const newBoard = currentBoard.map((row) =>
      row.map((cell) => ({ ...cell }))
    );

    if (newBoard[r][c].isMine) {
      setGameStatus("lost");
      // Révéler toutes les mines
      newBoard.forEach((row) =>
        row.forEach((cell) => {
          if (cell.isMine) cell.isRevealed = true;
        })
      );
      setBoard(newBoard);
      return;
    }

    revealCells(r, c, newBoard);

    if (checkWinCondition(newBoard)) {
      setGameStatus("won");
    }

    setBoard(newBoard);
  };

  const handleRightClick = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (gameStatus !== "playing" || board[r][c].isRevealed) return;

    const newBoard = board.map((row) => [...row]);
    const cell = newBoard[r][c];

    if (!cell.isFlagged && flagsLeft > 0) {
      cell.isFlagged = true;
      setFlagsLeft((f) => f - 1);
    } else if (cell.isFlagged) {
      cell.isFlagged = false;
      setFlagsLeft((f) => f + 1);
    }

    setBoard(newBoard);
  };

  const getAdjacentMineColor = (count: number) => {
    switch (count) {
      case 1:
        return "text-blue-500";
      case 2:
        return "text-green-500";
      case 3:
        return "text-red-500";
      case 4:
        return "text-purple-700";
      case 5:
        return "text-orange-500";
      default:
        return "text-gray-500";
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-2 md:p-4 w-full">
      <div className="w-full flex justify-between items-center mb-4 px-2">
        <div className="flex items-center gap-2 text-xl font-bold">
          <Flag className="text-red-500" />{" "}
          <span className="text-primary">{flagsLeft}</span>
        </div>
        <Select
          defaultValue={difficulty}
          onValueChange={(v: Difficulty) => setDifficulty(v)}
        >
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="Difficulté" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="easy">Facile</SelectItem>
            <SelectItem value="medium">Moyen</SelectItem>
            <SelectItem value="hard">Difficile</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={handleRestart} variant="outline" size="icon">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      <div className="relative bg-muted p-2 rounded-lg" style={{ width: `min(100%, calc(${cols} / ${rows} * 44svh))` }}>
        {gameStatus !== "playing" && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/70 rounded-lg">
            <h2 className="text-3xl font-bold text-white mb-2">
              {gameStatus === "won" ? "Gagné !" : "Perdu !"}
            </h2>
            <Button onClick={handleRestart}>Recommencer</Button>
          </div>
        )}
        <div
          className="grid"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
        >
          {board.map((row, r) =>
            row.map((cell, c) => (
              <div
                key={`${r}-${c}`}
                className={cn(
                  "aspect-square w-full flex items-center justify-center font-bold text-xs sm:text-sm border overflow-hidden",
                  cell.isRevealed
                    ? "bg-background border-gray-600"
                    : "bg-muted border-gray-500 hover:bg-muted/80",
                  "cursor-pointer"
                )}
                onClick={() => handleCellClick(r, c)}
                onContextMenu={(e) => handleRightClick(e, r, c)}
              >
                {cell.isRevealed && !cell.isMine && cell.adjacentMines > 0 && (
                  <span className={getAdjacentMineColor(cell.adjacentMines)}>
                    {cell.adjacentMines}
                  </span>
                )}
                {cell.isRevealed && cell.isMine && (
                  <Bomb className="text-destructive h-3/4 w-3/4" />
                )}
                {!cell.isRevealed && cell.isFlagged && (
                  <Flag className="text-red-500 h-3/4 w-3/4" />
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
