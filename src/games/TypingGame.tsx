// Falling-words typing game: type a word before it reaches the bottom to make it disappear.
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Heart, Pause, Play, RefreshCw, Trophy, Volume2, VolumeX } from "lucide-react";
import { isMuted, setMuted, sfx } from "./sounds";
import { cn } from "@/lib/utils";

const WORDS = [
  "code", "react", "pixel", "byte", "nebula", "orbit", "cloud", "stack", "query", "debug",
  "array", "style", "mouse", "input", "scope", "token", "graph", "logic", "build", "merge",
  "commit", "branch", "server", "client", "script", "module", "global", "object", "string",
  "number", "boolean", "function", "variable", "network", "browser", "compile", "package",
  "gateway", "database", "frontend", "backend", "keyboard", "terminal", "algorithm", "protocol",
  "framework", "container", "interface", "component", "developer", "javascript", "typescript",
  "responsive", "middleware", "repository", "encryption", "deployment", "asynchronous",
];

const BEST_KEY = "typing-best";
const MAX_LIVES = 3;

type Falling = { id: number; text: string; x: number; y: number; speed: number };
type Status = "ready" | "running" | "paused" | "over";

export const TypingGame = () => {
  const { t } = useTranslation();
  const [status, setStatus] = useState<Status>("ready");
  const [words, setWords] = useState<Falling[]>([]);
  const [typed, setTyped] = useState("");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [best, setBest] = useState(() => Number(localStorage.getItem(BEST_KEY) || 0));

  const statusRef = useRef<Status>("ready");
  const wordsRef = useRef<Falling[]>([]);
  const scoreRef = useRef(0);
  const livesRef = useRef(MAX_LIVES);
  const spawnRef = useRef(0);
  const idRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const [muted, setMutedState] = useState(isMuted());
  const toggleMute = () => {
    setMuted(!muted);
    setMutedState(!muted);
  };

  const level = Math.floor(score / 8) + 1;

  const setStat = (s: Status) => {
    statusRef.current = s;
    setStatus(s);
  };

  const start = () => {
    wordsRef.current = [];
    scoreRef.current = 0;
    livesRef.current = MAX_LIVES;
    spawnRef.current = 0;
    setWords([]);
    setScore(0);
    setLives(MAX_LIVES);
    setTyped("");
    setStat("running");
    inputRef.current?.focus();
  };

  const togglePause = () => {
    if (statusRef.current === "running") setStat("paused");
    else if (statusRef.current === "paused") {
      setStat("running");
      inputRef.current?.focus();
    }
  };

  // Main loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(100, now - last) / 1000;
      last = now;

      if (statusRef.current === "running") {
        const lvl = Math.floor(scoreRef.current / 8) + 1;

        spawnRef.current -= dt;
        if (spawnRef.current <= 0) {
          const pool = WORDS.filter((w) => w.length <= 4 + lvl + 1);
          const text = pool[Math.floor(Math.random() * pool.length)];
          // Avoid two words on screen starting with the same letter (keeps typing unambiguous).
          const clash = wordsRef.current.some((w) => w.text[0] === text[0]);
          if (!clash) {
            wordsRef.current.push({
              id: ++idRef.current,
              text,
              x: Math.random() * 100,
              y: -8,
              speed: 7 + lvl * 1.6 + Math.random() * 3, // % of board height per second
            });
          }
          spawnRef.current = Math.max(0.7, 2.4 - lvl * 0.2);
        }

        let lost = 0;
        wordsRef.current = wordsRef.current.filter((w) => {
          w.y += w.speed * dt;
          if (w.y >= 92) {
            lost++;
            return false;
          }
          return true;
        });

        if (lost) {
          livesRef.current = Math.max(0, livesRef.current - lost);
          setLives(livesRef.current);
          if (livesRef.current > 0) sfx.miss();
          setTyped("");
          if (inputRef.current) inputRef.current.value = "";
          if (livesRef.current === 0) {
            sfx.lose();
            const final = scoreRef.current;
            setBest((b) => {
              if (final > b) localStorage.setItem(BEST_KEY, String(final));
              return Math.max(b, final);
            });
            setStat("over");
          }
        }
        setWords([...wordsRef.current]);
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Pause when the tab is hidden.
  useEffect(() => {
    const onVis = () => document.hidden && statusRef.current === "running" && setStat("paused");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (statusRef.current !== "running") return;
    const value = e.target.value.toLowerCase().replace(/\s/g, "");
    const hit = wordsRef.current.find((w) => w.text === value);
    if (hit) {
      wordsRef.current = wordsRef.current.filter((w) => w.id !== hit.id);
      scoreRef.current += hit.text.length >= 7 ? 2 : 1;
      setScore(scoreRef.current);
      sfx.word();
      setWords([...wordsRef.current]);
      setTyped("");
      e.target.value = "";
      return;
    }
    setTyped(value);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (status === "ready" || status === "over")) start();
    else if (e.key === "Escape" && (status === "running" || status === "paused")) {
      e.stopPropagation();
      togglePause();
    }
  };

  const overlayClick = () => {
    if (status === "ready" || status === "over") start();
    else if (status === "paused") togglePause();
  };

  return (
    <div className="flex flex-col items-center p-1 md:p-2">
      <div className="mb-3 flex w-full max-w-[640px] items-center justify-between px-1">
        <div className="flex items-center gap-3 text-lg font-bold">
          <span>
            {t("games.score", "Score")}: <span className="text-primary">{score}</span>
          </span>
          <span className="text-xs font-normal text-muted-foreground">
            {t("games.level", "Level")} {level}
          </span>
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <Trophy className="h-4 w-4 text-yellow-400" /> {best}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="mr-1 flex gap-1">
            {Array.from({ length: MAX_LIVES }).map((_, i) => (
              <Heart
                key={i}
                className={cn("h-5 w-5", i < lives ? "fill-red-500 text-red-500" : "text-muted-foreground/40")}
              />
            ))}
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={togglePause}
            disabled={status === "ready" || status === "over"}
            aria-label="Pause"
          >
            {status === "running" ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button variant="outline" size="icon" onClick={start} aria-label="Restart">
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={toggleMute} aria-label="Sound">
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      <div
        className="relative w-full max-w-[640px] select-none overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-b from-muted/40 to-background"
        style={{ height: "min(46svh, 380px)" }}
        onClick={() => inputRef.current?.focus()}
      >
        {/* danger line */}
        <div className="absolute inset-x-0 bottom-[8%] border-t border-dashed border-red-500/40" />

        {words.map((w) => {
          const active = typed && w.text.startsWith(typed);
          return (
            <div
              key={w.id}
              className={cn(
                "absolute whitespace-nowrap rounded-full px-3 py-1 font-mono text-sm sm:text-base",
                active ? "bg-primary/25 ring-1 ring-primary" : "bg-foreground/10"
              )}
              style={{ left: `${w.x}%`, top: `${w.y}%`, transform: `translateX(-${w.x}%)` }}
            >
              {active ? (
                <>
                  <span className="text-primary">{typed}</span>
                  <span>{w.text.slice(typed.length)}</span>
                </>
              ) : (
                w.text
              )}
            </div>
          );
        })}

        {status !== "running" && (
          <div
            className="absolute inset-0 z-10 flex cursor-pointer flex-col items-center justify-center gap-2 bg-black/60 text-center text-white backdrop-blur-[2px]"
            onClick={(e) => {
              e.stopPropagation();
              overlayClick();
            }}
          >
            {status === "over" ? (
              <>
                <h2 className="text-3xl font-bold">{t("games.gameOver", "Game Over")}</h2>
                <p className="text-lg">
                  {t("games.score", "Score")}: {score}
                </p>
                <p className="mt-2 animate-pulse text-sm opacity-80">{t("games.tapReplay", "Tap to play again")}</p>
              </>
            ) : (
              <>
                <h2 className="text-3xl font-bold">
                  {status === "paused" ? t("games.paused", "Paused") : t("games.typing", "Typing")}
                </h2>
                <p className="max-w-[80%] text-sm opacity-80">
                  {status === "paused"
                    ? t("games.tapResume", "Tap to resume")
                    : t("games.typingHelp", "Type the falling words before they hit the bottom")}
                </p>
                {status === "ready" && (
                  <p className="animate-pulse text-sm opacity-80">{t("games.tapStartShort", "Tap or press Enter to start")}</p>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="go"
        disabled={status === "paused"}
        placeholder={t("games.typeHere", "Type here…")}
        onChange={onChange}
        onKeyDown={onKeyDown}
        className="mt-3 w-full max-w-[640px] rounded-full border border-primary/30 bg-muted/40 px-4 py-2 text-center font-mono text-base outline-none focus:border-primary"
      />
    </div>
  );
};
