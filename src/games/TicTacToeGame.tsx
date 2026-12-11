// src/components/TicTacToeGame.tsx

import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { RefreshCw } from "lucide-react";

type Player = "X" | "O";
type SquareValue = Player | null;

// Composant pour une seule case du plateau (inchangé)
const Square = ({
  value,
  onSquareClick,
}: {
  value: SquareValue;
  onSquareClick: () => void;
}) => {
  return (
    <button
      className={cn(
        "h-20 w-20 md:h-24 md:w-24 flex items-center justify-center border border-primary rounded-lg text-4xl font-bold transition-all duration-200",
        "hover:bg-primary/10",
        value === "X" ? "text-primary" : "text-secondary"
      )}
      onClick={onSquareClick}
    >
      {value}
    </button>
  );
};

// Logique pour déterminer le gagnant (inchangée)
const calculateWinner = (squares: SquareValue[]): Player | null => {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a] as Player;
    }
  }
  return null;
};

// --- LOGIQUE DE L'IA (MINIMAX) ---
const minimax = (
  newBoard: SquareValue[],
  player: Player
): { score: number } => {
  const availableSpots = newBoard
    .map((val, idx) => (val === null ? idx : null))
    .filter((val) => val !== null);
  const winner = calculateWinner(newBoard);

  if (winner === "X") return { score: -10 };
  if (winner === "O") return { score: 10 };
  if (availableSpots.length === 0) return { score: 0 };

  const moves: { index: number; score: number }[] = [];
  for (let i = 0; i < availableSpots.length; i++) {
    const index = availableSpots[i] as number;
    const move: { index: number; score: number } = { index, score: 0 };
    newBoard[index] = player;

    if (player === "O") {
      const result = minimax(newBoard, "X");
      move.score = result.score;
    } else {
      const result = minimax(newBoard, "O");
      move.score = result.score;
    }

    newBoard[index] = null;
    moves.push(move);
  }

  let bestMove = -1;
  if (player === "O") {
    let bestScore = -10000;
    for (let i = 0; i < moves.length; i++) {
      if (moves[i].score > bestScore) {
        bestScore = moves[i].score;
        bestMove = i;
      }
    }
  } else {
    let bestScore = 10000;
    for (let i = 0; i < moves.length; i++) {
      if (moves[i].score < bestScore) {
        bestScore = moves[i].score;
        bestMove = i;
      }
    }
  }
  return moves[bestMove];
};

const findBestMove = (board: SquareValue[]): number => {
  const move = minimax(board.slice(), "O");
  return (move as { index?: number }).index ?? -1;
};

// Composant principal du jeu (mis à jour)
export const TicTacToeGame = () => {
  const { t } = useTranslation();
  const [board, setBoard] = useState<SquareValue[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [playWithAI, setPlayWithAI] = useState(true); // Nouvel état pour le mode IA

  const humanPlayer: Player = "X";
  const aiPlayer: Player = "O";

  const winner = calculateWinner(board);
  const isDraw = !winner && board.every((square) => square !== null);

  // Gère le tour de l'IA
  useEffect(() => {
    if (playWithAI && !isXNext && !winner && !isDraw) {
      // Ajoute un petit délai pour que l'IA ne joue pas instantanément
      const timeout = setTimeout(() => {
        const bestMoveIndex = findBestMove(board);
        if (bestMoveIndex !== undefined) {
          handlePlay(bestMoveIndex);
        }
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [isXNext, playWithAI, board, winner, isDraw]);

  // Réinitialise le jeu si on change de mode
  useEffect(() => {
    handleRestart();
  }, [playWithAI]);

  const handlePlay = (i: number) => {
    if (board[i] || winner) {
      return;
    }
    const nextBoard = board.slice();
    nextBoard[i] = isXNext ? "X" : "O";
    setBoard(nextBoard);
    setIsXNext(!isXNext);
  };

  const handleRestart = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
  };

  let status;
  if (winner) {
    status = `Gagnant : ${winner}`;
  } else if (isDraw) {
    status = "Match nul !";
  } else {
    if (playWithAI) {
      status = isXNext ? "C'est votre tour" : "L'IA réfléchit...";
    } else {
      status = `Prochain joueur : ${isXNext ? "X" : "O"}`;
    }
  }

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="text-xl font-bold mb-4">{status}</div>

      {/* Case à cocher pour activer/désactiver l'IA */}
      <div className="flex items-center space-x-2 mb-4">
        <Checkbox
          id="play-with-ai"
          checked={playWithAI}
          onCheckedChange={(checked) => setPlayWithAI(!!checked)}
        />
        <Label htmlFor="play-with-ai">Jouer contre l'IA</Label>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {board.map((_, i) => (
          <Square
            key={i}
            value={board[i]}
            onSquareClick={() => handlePlay(i)}
          />
        ))}
      </div>
      <Button onClick={handleRestart} variant="outline" className="mt-6">
        <RefreshCw className="mr-2 h-4 w-4" />
        Recommencer
      </Button>
    </div>
  );
};
