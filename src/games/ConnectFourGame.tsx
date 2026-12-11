// src/components/ConnectFourGame.tsx

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { RefreshCw, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// --- Configuration et Types ---
const ROWS = 6;
const COLS = 7;
const AI_SEARCH_DEPTH = 4;
const HUMAN_PLAYER = "1";
const AI_PLAYER = "2";
type Player = typeof HUMAN_PLAYER | typeof AI_PLAYER;
type CellValue = Player | null;

// --- Fonctions utilitaires ---
const createEmptyBoard = (): CellValue[][] =>
  Array.from({ length: ROWS }, () => Array(COLS).fill(null));

// --- IA: Logique Minimax (inchangée) ---
const evaluateWindow = (window: CellValue[], player: Player) => {
  let score = 0;
  const oppPlayer = player === HUMAN_PLAYER ? AI_PLAYER : HUMAN_PLAYER;
  const playerCount = window.filter((p) => p === player).length;
  const oppCount = window.filter((p) => p === oppPlayer).length;
  const emptyCount = window.filter((p) => p === null).length;
  if (playerCount === 4) score += 100;
  else if (playerCount === 3 && emptyCount === 1) score += 10;
  else if (playerCount === 2 && emptyCount === 2) score += 5;
  if (oppCount === 3 && emptyCount === 1) score -= 80;
  return score;
};
const scorePosition = (board: CellValue[][], player: Player) => {
  let score = 0;
  const centerArray = board.map((row) => row[Math.floor(COLS / 2)]);
  const centerCount = centerArray.filter((p) => p === player).length;
  score += centerCount * 6;
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const checkDirections = (dr: number, dc: number) => {
        const window: CellValue[] = [];
        for (let i = 0; i < 4; i++)
          if (board[r + i * dr]?.[c + i * dc] !== undefined)
            window.push(board[r + i * dr][c + i * dc]);
        if (window.length === 4) score += evaluateWindow(window, player);
      };
      checkDirections(1, 0);
      checkDirections(0, 1);
      checkDirections(1, 1);
      checkDirections(1, -1);
    }
  return score;
};
const checkWinner = (board: CellValue[][]): Player | null => {
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (board[r][c]) {
        if (
          c + 3 < COLS &&
          board[r][c] === board[r][c + 1] &&
          board[r][c] === board[r][c + 2] &&
          board[r][c] === board[r][c + 3]
        )
          return board[r][c];
        if (r + 3 < ROWS) {
          if (
            board[r][c] === board[r + 1][c] &&
            board[r][c] === board[r + 2][c] &&
            board[r][c] === board[r + 3][c]
          )
            return board[r][c];
          if (
            c + 3 < COLS &&
            board[r][c] === board[r + 1][c + 1] &&
            board[r][c] === board[r + 2][c + 2] &&
            board[r][c] === board[r + 3][c + 3]
          )
            return board[r][c];
          if (
            c - 3 >= 0 &&
            board[r][c] === board[r + 1][c - 1] &&
            board[r][c] === board[r + 2][c - 2] &&
            board[r][c] === board[r + 3][c - 3]
          )
            return board[r][c];
        }
      }
  return null;
};
const getValidLocations = (board: CellValue[][]): number[] =>
  Array.from({ length: COLS }, (_, c) => c).filter((c) => board[0][c] === null);
const dropPiece = (
  board: CellValue[][],
  col: number,
  piece: Player
): CellValue[][] => {
  const newBoard = board.map((row) => [...row]);
  for (let r = ROWS - 1; r >= 0; r--)
    if (newBoard[r][col] === null) {
      newBoard[r][col] = piece;
      return newBoard;
    }
  return newBoard;
};
const minimax = (
  board: CellValue[][],
  depth: number,
  alpha: number,
  beta: number,
  maximizingPlayer: boolean
): { score: number; column: number | null } => {
  const winner = checkWinner(board);
  if (winner === AI_PLAYER) return { score: 10000000, column: null };
  if (winner === HUMAN_PLAYER) return { score: -10000000, column: null };
  if (depth === 0)
    return { score: scorePosition(board, AI_PLAYER), column: null };
  const validLocations = getValidLocations(board);
  if (validLocations.length === 0) return { score: 0, column: null };
  if (maximizingPlayer) {
    let value = -Infinity;
    let column =
      validLocations[Math.floor(Math.random() * validLocations.length)];
    for (const col of validLocations) {
      const newBoard = dropPiece(board, col, AI_PLAYER);
      const newScore = minimax(newBoard, depth - 1, alpha, beta, false).score;
      if (newScore > value) {
        value = newScore;
        column = col;
      }
      alpha = Math.max(alpha, value);
      if (alpha >= beta) break;
    }
    return { score: value, column };
  } else {
    let value = Infinity;
    let column =
      validLocations[Math.floor(Math.random() * validLocations.length)];
    for (const col of validLocations) {
      const newBoard = dropPiece(board, col, HUMAN_PLAYER);
      const newScore = minimax(newBoard, depth - 1, alpha, beta, true).score;
      if (newScore < value) {
        value = newScore;
        column = col;
      }
      beta = Math.min(beta, value);
      if (alpha >= beta) break;
    }
    return { score: value, column };
  }
};

// --- Composant Principal du Jeu ---
export const ConnectFourGame = () => {
  const [board, setBoard] = useState<CellValue[][]>(createEmptyBoard());
  const [currentPlayer, setCurrentPlayer] = useState<Player>(HUMAN_PLAYER);
  const [winner, setWinner] = useState<Player | "draw" | null>(null);
  const [hoverColumn, setHoverColumn] = useState<number | null>(null);
  const [playWithAI, setPlayWithAI] = useState(true);
  const [isAiThinking, setIsAiThinking] = useState(false);

  useEffect(() => {
    handleRestart();
  }, [playWithAI]);
  useEffect(() => {
    if (playWithAI && currentPlayer === AI_PLAYER && !winner) {
      setIsAiThinking(true);
      const timeout = setTimeout(() => {
        const { column } = minimax(
          board,
          AI_SEARCH_DEPTH,
          -Infinity,
          Infinity,
          true
        );
        if (column !== null) handleColumnClick(column, true);
        setIsAiThinking(false);
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [currentPlayer, playWithAI, board, winner]);

  const handleColumnClick = (c: number, isAiMove = false) => {
    if (
      (isAiThinking && !isAiMove) ||
      (!isAiMove && playWithAI && currentPlayer === AI_PLAYER) ||
      winner ||
      board[0][c]
    )
      return;
    const newBoard = dropPiece(board, c, currentPlayer);
    setBoard(newBoard);
    const newWinner = checkWinner(newBoard);
    if (newWinner) {
      setWinner(newWinner);
    } else if (newBoard.flat().every((cell) => cell)) {
      setWinner("draw");
    } else {
      setCurrentPlayer(
        currentPlayer === HUMAN_PLAYER ? AI_PLAYER : HUMAN_PLAYER
      );
    }
  };

  const handleRestart = () => {
    setBoard(createEmptyBoard());
    setCurrentPlayer(HUMAN_PLAYER);
    setWinner(null);
    setIsAiThinking(false);
  };

  let status;
  if (winner) {
    status =
      winner === "draw"
        ? "Match Nul !"
        : `Le joueur ${winner === HUMAN_PLAYER ? "Orange" : "Vert"} a gagné !`;
  } else if (isAiThinking) {
    status = "L'IA réfléchit...";
  } else {
    status = playWithAI
      ? currentPlayer === HUMAN_PLAYER
        ? "À vous de jouer !"
        : "Au tour de l'IA"
      : `Au tour du joueur ${
          currentPlayer === HUMAN_PLAYER ? "Orange" : "Vert"
        }`;
  }

  return (
    <div className="flex flex-col items-center justify-center p-2 md:p-4">
      <div className="text-xl font-bold mb-2 h-7">{status}</div>
      <div className="flex items-center space-x-2 mb-4">
        <Checkbox
          id="play-with-ai-c4"
          checked={playWithAI}
          onCheckedChange={(checked) => setPlayWithAI(!!checked)}
        />
        <Label htmlFor="play-with-ai-c4">Jouer contre l'IA</Label>
      </div>
      <div className="relative bg-muted p-2 md:p-4 rounded-lg">
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
        >
          {board.map((row, r) =>
            row.map((cell, c) => (
              <div
                key={`${r}-${c}`}
                className="w-10 h-10 md:w-12 md:h-12 bg-background rounded-full flex items-center justify-center"
              >
                <AnimatePresence>
                  {cell && (
                    <motion.div
                      initial={{ scale: 0, y: -50 }}
                      animate={{ scale: 1, y: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 20,
                      }}
                      className={cn(
                        "w-full h-full rounded-full shadow-inner",
                        cell === HUMAN_PLAYER ? "bg-primary" : "bg-secondary"
                      )}
                    />
                  )}
                </AnimatePresence>
              </div>
            ))
          )}
        </div>
        <div
          className="absolute inset-0 p-2 md:p-4 grid"
          style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
        >
          {Array.from({ length: COLS }).map((_, c) => (
            <div
              key={c}
              className="cursor-pointer"
              onClick={() => handleColumnClick(c)}
              onMouseEnter={() => setHoverColumn(c)}
              onMouseLeave={() => setHoverColumn(null)}
            >
              {/* --- BLOC DE CODE RESTAURÉ --- */}
              <AnimatePresence>
                {hoverColumn === c &&
                  !winner &&
                  (!playWithAI || currentPlayer === HUMAN_PLAYER) && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className={cn(
                        "absolute top-0 w-10 h-10 md:w-12 md:h-12 rounded-full pointer-events-none",
                        currentPlayer === HUMAN_PLAYER
                          ? "bg-primary/50"
                          : "bg-secondary/50"
                      )}
                      style={{
                        left: `calc(${c * (100 / COLS)}% + ${c * 0.25}rem)`,
                        transform: "translateY(calc(-100% - 0.5rem))",
                      }}
                    />
                  )}
              </AnimatePresence>
              {/* --- FIN DU BLOC DE CODE RESTAURÉ --- */}
            </div>
          ))}
        </div>
        {isAiThinking && (
          <div className="absolute inset-0 bg-black/20 rounded-lg flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
        )}
      </div>
      <Button onClick={handleRestart} variant="outline" className="mt-6">
        <RefreshCw className="mr-2 h-4 w-4" />
        Recommencer
      </Button>
    </div>
  );
};
