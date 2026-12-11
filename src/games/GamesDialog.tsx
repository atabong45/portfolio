import { useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import i18n from "@/i18n/config";
import { useTranslation } from "react-i18next";
import { TicTacToeGame } from "./TicTacToeGame";
import { SnakeGame } from "./SnakeGame";
import { ConnectFourGame } from "./ConnectFourGame";
import { MinesweeperGame } from "./MinesweeperGame";
import { TypingGame } from "./TypingGame";
import "./games.css";

// Loaded on demand: the arcade keeps its own Tailwind styles out of the main bundle.
export default function GamesDialog({
  open,
  onOpenChange,
  lang,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  lang: string;
}) {
  const { t } = useTranslation();
  useEffect(() => {
    i18n.changeLanguage(lang);
  }, [lang]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-lenis-prevent className="games-modal max-w-3xl overflow-hidden rounded-2xl border-primary/20 bg-background/80 backdrop-blur-xl p-5 sm:p-6 gap-3">
        <DialogHeader>
          <DialogTitle className="font-light tracking-tight text-2xl text-primary">{t("games.title")}</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="snake" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="snake">{t("games.snake")}</TabsTrigger>
            <TabsTrigger value="connect4">{t("games.connect4")}</TabsTrigger>
            <TabsTrigger value="minesweeper">{t("games.minesweeper")}</TabsTrigger>
            <TabsTrigger value="tictactoe">{t("games.tictactoe")}</TabsTrigger>
            <TabsTrigger value="typing">{t("games.typing", "Typing")}</TabsTrigger>
          </TabsList>
          <TabsContent value="snake" className="mt-4">
            <SnakeGame />
          </TabsContent>
          <TabsContent value="connect4" className="mt-4 flex items-center justify-center">
            <ConnectFourGame />
          </TabsContent>
          <TabsContent value="minesweeper" className="mt-4">
            <MinesweeperGame />
          </TabsContent>
          <TabsContent value="tictactoe" className="mt-4 flex items-center justify-center">
            <TicTacToeGame />
          </TabsContent>
          <TabsContent value="typing" className="mt-4">
            <TypingGame />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
