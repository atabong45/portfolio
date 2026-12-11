// Phone-style Snake: canvas rendering, smooth interpolation, swipe + d-pad + keyboard, fullscreen.
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { isMuted, setMuted, sfx } from "./sounds";

const GRID = 20;
const START_TICK = 150; // ms per cell
const MIN_TICK = 70;
const BEST_KEY = "snake-best";

type Point = { x: number; y: number };
type Dir = "UP" | "DOWN" | "LEFT" | "RIGHT";
type Status = "ready" | "running" | "paused" | "over";

const VEC: Record<Dir, Point> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};
const OPPOSITE: Record<Dir, Dir> = { UP: "DOWN", DOWN: "UP", LEFT: "RIGHT", RIGHT: "LEFT" };

const initialSnake = (): Point[] => [
  { x: 6, y: 10 },
  { x: 5, y: 10 },
  { x: 4, y: 10 },
];

const randomFood = (snake: Point[]): Point => {
  const free: Point[] = [];
  for (let x = 0; x < GRID; x++)
    for (let y = 0; y < GRID; y++)
      if (!snake.some((s) => s.x === x && s.y === y)) free.push({ x, y });
  return free[Math.floor(Math.random() * free.length)] ?? { x: 0, y: 0 };
};

const vibrate = (ms: number) => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* unsupported */
  }
};

export const SnakeGame = () => {
  const { t } = useTranslation();

  // Mutable game state lives in refs so the render loop never re-creates itself.
  const snakeRef = useRef<Point[]>(initialSnake());
  const prevRef = useRef<Point[]>(initialSnake());
  const foodRef = useRef<Point>({ x: 14, y: 10 });
  const dirRef = useRef<Dir>("RIGHT");
  const queueRef = useRef<Dir[]>([]);
  const statusRef = useRef<Status>("ready");
  const scoreRef = useRef(0);
  const accRef = useRef(0);
  const tickRef = useRef(START_TICK);
  const deathAtRef = useRef(0);

  const [status, setStatus] = useState<Status>("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem(BEST_KEY) || 0));

  const [muted, setMutedState] = useState(isMuted());
  const toggleMute = () => {
    setMuted(!muted);
    setMutedState(!muted);
  };

  const [nativeFs, setNativeFs] = useState(false);
  const [pseudoFs, setPseudoFs] = useState(false);
  const isFs = nativeFs || pseudoFs;

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [areaEl, setAreaEl] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState(0);

  const changeStatus = (s: Status) => {
    statusRef.current = s;
    setStatus(s);
  };

  const reset = useCallback(() => {
    const s = initialSnake();
    snakeRef.current = s;
    prevRef.current = s;
    foodRef.current = randomFood(s);
    dirRef.current = "RIGHT";
    queueRef.current = [];
    scoreRef.current = 0;
    accRef.current = 0;
    tickRef.current = START_TICK;
    setScore(0);
  }, []);

  const start = useCallback(() => {
    reset();
    changeStatus("running");
  }, [reset]);

  const togglePause = useCallback(() => {
    if (statusRef.current === "running") changeStatus("paused");
    else if (statusRef.current === "paused") changeStatus("running");
  }, []);

  const steer = useCallback((d: Dir) => {
    const last = queueRef.current[queueRef.current.length - 1] ?? dirRef.current;
    if (d === last || d === OPPOSITE[last]) return;
    if (statusRef.current === "over") return;
    if (statusRef.current === "ready" || statusRef.current === "paused") {
      if (statusRef.current === "ready") reset();
      changeStatus("running");
    }
    if (queueRef.current.length < 2) queueRef.current.push(d);
  }, [reset]);

  // --- Game step -----------------------------------------------------------
  const step = useCallback(() => {
    const next = queueRef.current.shift();
    if (next) dirRef.current = next;
    const v = VEC[dirRef.current];
    const snake = snakeRef.current;
    const head = { x: snake[0].x + v.x, y: snake[0].y + v.y };
    const eating = head.x === foodRef.current.x && head.y === foodRef.current.y;

    const body = eating ? snake : snake.slice(0, -1); // tail moves away unless we grow
    const hitWall = head.x < 0 || head.y < 0 || head.x >= GRID || head.y >= GRID;
    if (hitWall || body.some((s) => s.x === head.x && s.y === head.y)) {
      prevRef.current = snake;
      deathAtRef.current = performance.now();
      vibrate(200);
      sfx.lose();
      const final = scoreRef.current;
      setBest((b) => {
        if (final > b) {
          localStorage.setItem(BEST_KEY, String(final));
          return final;
        }
        return b;
      });
      changeStatus("over");
      return;
    }

    prevRef.current = snake;
    const grown = [head, ...snake];
    if (eating) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
      tickRef.current = Math.max(MIN_TICK, START_TICK - scoreRef.current * 3);
      foodRef.current = randomFood(grown);
      vibrate(25);
      sfx.eat();
    } else {
      grown.pop();
    }
    snakeRef.current = grown;
  }, []);

  // --- Keyboard ------------------------------------------------------------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, Dir> = {
        ArrowUp: "UP", w: "UP", W: "UP",
        ArrowDown: "DOWN", s: "DOWN", S: "DOWN",
        ArrowLeft: "LEFT", a: "LEFT", A: "LEFT",
        ArrowRight: "RIGHT", d: "RIGHT", D: "RIGHT",
      };
      if (map[e.key]) {
        e.preventDefault();
        steer(map[e.key]);
      } else if (e.key === " " || e.key === "p" || e.key === "P") {
        e.preventDefault();
        if (statusRef.current === "over" || statusRef.current === "ready") start();
        else togglePause();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [steer, start, togglePause]);

  // Auto-pause when the tab is hidden.
  useEffect(() => {
    const onVis = () => document.hidden && statusRef.current === "running" && changeStatus("paused");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // --- Fullscreen ----------------------------------------------------------
  useEffect(() => {
    const onChange = () => setNativeFs(document.fullscreenElement === wrapRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    };
  }, []);

  const toggleFullscreen = async () => {
    if (pseudoFs) return setPseudoFs(false);
    if (document.fullscreenElement) return void (await document.exitFullscreen());
    const el = wrapRef.current;
    try {
      if (el?.requestFullscreen) await el.requestFullscreen();
      else setPseudoFs(true); // iPhone Safari has no element fullscreen: fill the viewport instead
    } catch {
      setPseudoFs(true);
    }
  };

  // --- Sizing --------------------------------------------------------------
  useEffect(() => {
    if (!areaEl) return;
    const measure = () => setSize(Math.floor(Math.min(areaEl.clientWidth, areaEl.clientHeight)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(areaEl);
    return () => ro.disconnect();
  }, [areaEl]);

  // --- Rendering -----------------------------------------------------------
  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;

      if (statusRef.current === "running") {
        accRef.current += dt;
        while (accRef.current >= tickRef.current && statusRef.current === "running") {
          accRef.current -= tickRef.current;
          step();
        }
      }
      const moving = statusRef.current === "running" || statusRef.current === "paused";
      const tt = moving ? Math.min(1, accRef.current / tickRef.current) : 1;
      draw(canvasRef.current, tt, now);
      raf = requestAnimationFrame(loop);
    };

    const draw = (canvas: HTMLCanvasElement | null, tt: number, now: number) => {
      if (!canvas || !canvas.width) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const dpr = canvas.width / (canvas.clientWidth || 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const W = canvas.clientWidth;
      const c = W / GRID;

      // Board: dark checkerboard so the green snake pops.
      for (let x = 0; x < GRID; x++)
        for (let y = 0; y < GRID; y++) {
          ctx.fillStyle = (x + y) % 2 ? "#13241a" : "#173020";
          ctx.fillRect(x * c, y * c, c + 0.5, c + 0.5);
        }

      // Apple
      const f = foodRef.current;
      const pulse = 1 + Math.sin(now / 220) * 0.05;
      const fx = (f.x + 0.5) * c;
      const fy = (f.y + 0.55) * c;
      const r = c * 0.36 * pulse;
      const g = ctx.createRadialGradient(fx - r * 0.35, fy - r * 0.35, r * 0.1, fx, fy, r);
      g.addColorStop(0, "#ff8a80");
      g.addColorStop(1, "#d32f2f");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fx, fy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#5d4037";
      ctx.lineWidth = c * 0.07;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(fx, fy - r * 0.9);
      ctx.lineTo(fx + c * 0.05, fy - r * 1.35);
      ctx.stroke();
      ctx.fillStyle = "#66bb6a";
      ctx.beginPath();
      ctx.ellipse(fx + c * 0.17, fy - r * 1.2, c * 0.14, c * 0.07, -0.5, 0, Math.PI * 2);
      ctx.fill();

      // Snake body, interpolated between the previous and current tick.
      const cur = snakeRef.current;
      const prev = prevRef.current;
      const pts = cur.map((p, i) => {
        const q = prev[i] ?? prev[prev.length - 1] ?? p;
        return { x: (q.x + (p.x - q.x) * tt + 0.5) * c, y: (q.y + (p.y - q.y) * tt + 0.5) * c };
      });
      const dead = statusRef.current === "over";
      const path = () => {
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      };
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.globalAlpha = dead ? 0.75 : 1;
      path();
      ctx.strokeStyle = "#14532d";
      ctx.lineWidth = c * 0.86;
      ctx.stroke();
      path();
      ctx.strokeStyle = dead ? "#4d7c4d" : "#22c55e";
      ctx.lineWidth = c * 0.74;
      ctx.stroke();
      path();
      ctx.strokeStyle = dead ? "#6b9a6b" : "#86efac";
      ctx.lineWidth = c * 0.3;
      ctx.globalAlpha = dead ? 0.4 : 0.55;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Scale pattern
      ctx.fillStyle = "rgba(20, 83, 45, .35)";
      for (let i = 2; i < pts.length; i += 2) {
        ctx.beginPath();
        ctx.arc(pts[i].x, pts[i].y, c * 0.11, 0, Math.PI * 2);
        ctx.fill();
      }

      // Head
      const h = pts[0];
      const dv = VEC[dirRef.current];
      const px = -dv.y;
      const py = dv.x;
      ctx.fillStyle = dead ? "#4d7c4d" : "#16a34a";
      ctx.beginPath();
      ctx.arc(h.x, h.y, c * 0.46, 0, Math.PI * 2);
      ctx.fill();

      // Tongue flicks while moving
      if (!dead && Math.sin(now / 140) > 0.25) {
        const bx = h.x + dv.x * c * 0.45;
        const by = h.y + dv.y * c * 0.45;
        const tx = h.x + dv.x * c * 0.85;
        const ty = h.y + dv.y * c * 0.85;
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = c * 0.06;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(tx, ty);
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + dv.x * c * 0.12 + px * c * 0.12, ty + dv.y * c * 0.12 + py * c * 0.12);
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + dv.x * c * 0.12 - px * c * 0.12, ty + dv.y * c * 0.12 - py * c * 0.12);
        ctx.stroke();
      }

      // Eyes
      for (const s of [-1, 1]) {
        const ex = h.x + dv.x * c * 0.14 + px * s * c * 0.2;
        const ey = h.y + dv.y * c * 0.14 + py * s * c * 0.2;
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(ex, ey, c * 0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#111";
        ctx.beginPath();
        ctx.arc(ex + dv.x * c * 0.05, ey + dv.y * c * 0.05, c * 0.075, 0, Math.PI * 2);
        ctx.fill();
      }

      // Red flash on death
      if (dead) {
        const k = Math.max(0, 1 - (now - deathAtRef.current) / 400);
        if (k > 0) {
          ctx.fillStyle = `rgba(239, 68, 68, ${k * 0.35})`;
          ctx.fillRect(0, 0, W, W);
        }
      }
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [step]);

  // --- Swipe ---------------------------------------------------------------
  const touchStart = useRef<Point | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const p = e.touches[0];
    touchStart.current = { x: p.clientX, y: p.clientY };
  };
  const onTouchMove = (e: React.TouchEvent) => {
    const s = touchStart.current;
    if (!s) return;
    const p = e.touches[0];
    const dx = p.clientX - s.x;
    const dy = p.clientY - s.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "RIGHT" : "LEFT") : dy > 0 ? "DOWN" : "UP");
    touchStart.current = { x: p.clientX, y: p.clientY }; // allow chained swipes without lifting
  };
  const onTap = () => {
    if (statusRef.current === "ready" || statusRef.current === "over") start();
    else if (statusRef.current === "paused") togglePause();
  };

  // --- UI ------------------------------------------------------------------
  const dpadBtn = "h-14 w-14 rounded-full active:scale-95 active:bg-primary/20";
  const dpad = (
    <div className="mt-3 grid grid-cols-3 gap-2 md:hidden [@media(pointer:coarse)]:grid">
      <div />
      <Button variant="outline" className={dpadBtn} onPointerDown={() => steer("UP")} aria-label="Up">
        <ArrowUp />
      </Button>
      <div />
      <Button variant="outline" className={dpadBtn} onPointerDown={() => steer("LEFT")} aria-label="Left">
        <ArrowLeft />
      </Button>
      <Button variant="outline" className={dpadBtn} onPointerDown={() => steer("DOWN")} aria-label="Down">
        <ArrowDown />
      </Button>
      <Button variant="outline" className={dpadBtn} onPointerDown={() => steer("RIGHT")} aria-label="Right">
        <ArrowRight />
      </Button>
    </div>
  );

  const ui = (
    <div
      ref={wrapRef}
      className={
        isFs
          ? "flex h-[100dvh] w-screen flex-col items-center bg-background p-3 text-foreground " +
            (pseudoFs ? "fixed inset-0 z-[200] pointer-events-auto" : "")
          : "flex flex-col items-center p-1 md:p-2"
      }
      style={pseudoFs ? { pointerEvents: "auto" } : undefined}
    >
      <div className="mb-3 flex w-full max-w-[640px] items-center justify-between px-1">
        <div className="flex items-center gap-4 text-lg font-bold">
          <span>
            {t("games.score", "Score")}: <span className="text-[#22c55e]">{score}</span>
          </span>
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <Trophy className="h-4 w-4 text-yellow-400" /> {best}
          </span>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={togglePause}
            variant="outline"
            size="icon"
            disabled={status === "over" || status === "ready"}
            aria-label="Pause"
          >
            {status === "running" ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button onClick={start} variant="outline" size="icon" aria-label="Restart">
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button onClick={toggleMute} variant="outline" size="icon" aria-label="Sound">
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </Button>
          <Button onClick={toggleFullscreen} variant="outline" size="icon" aria-label="Fullscreen">
            {isFs ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      <div
        ref={setAreaEl}
        className={isFs ? "flex min-h-0 w-full flex-1 items-center justify-center" : "flex w-full items-center justify-center"}
        style={isFs ? undefined : { height: "min(52svh, 92vw, 480px)" }}
      >
        <div
          className="relative touch-none select-none overflow-hidden rounded-2xl border-4 border-[#14532d] shadow-[0_0_40px_rgba(34,197,94,.2)]"
          style={{ width: size, height: size }}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onClick={onTap}
        >
          <canvas
            ref={canvasRef}
            className="block h-full w-full"
            width={Math.max(1, Math.floor((size - 8) * (window.devicePixelRatio || 1)))}
            height={Math.max(1, Math.floor((size - 8) * (window.devicePixelRatio || 1)))}
          />
          {(status === "ready" || status === "paused" || status === "over") && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-black/60 text-center text-white backdrop-blur-[2px]">
              {status === "over" ? (
                <>
                  <h2 className="text-3xl font-bold">{t("games.gameOver", "Game Over")}</h2>
                  <p className="text-lg">
                    {t("games.score", "Score")}: {score}
                  </p>
                  {score > 0 && score >= best && <p className="text-yellow-300">🏆 {t("games.newBest", "New best!")}</p>}
                  <p className="mt-2 animate-pulse text-sm opacity-80">{t("games.tapReplay", "Tap to play again")}</p>
                </>
              ) : (
                <>
                  <h2 className="text-3xl font-bold">{status === "paused" ? t("games.paused", "Paused") : "Snake"}</h2>
                  <p className="animate-pulse text-sm opacity-80">
                    {status === "paused"
                      ? t("games.tapResume", "Tap to resume")
                      : t("games.tapStart", "Swipe or tap to start")}
                  </p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      {dpad}
    </div>
  );

  return pseudoFs ? createPortal(ui, document.body) : ui;
};
