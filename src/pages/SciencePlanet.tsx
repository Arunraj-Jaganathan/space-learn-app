import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Flame, Shield, Swords, Target, Trophy, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import spaceBg from "@/assets/space-bg.jpg";
import marsImg from "@/assets/mars.png";
import novaAvatar from "@/assets/agent-nova.jpg";
import rookAvatar from "@/assets/agent-rook.jpg";
import {
  SCIENCE_QUESTION_LIMITS,
  SCIENCE_QUESTIONS,
  type ScienceDifficulty,
  type ScienceQuestion,
} from "@/data/scienceQuestions";

type Phase = "difficulty" | "battle" | "result";

const difficultyMeta: Record<ScienceDifficulty, { label: string; color: string; note: string }> = {
  cadet: { label: "CADET", color: "145 80% 55%", note: "Starter mission with quick fundamentals" },
  explorer: { label: "EXPLORER", color: "199 89% 60%", note: "Balanced mission with mixed science concepts" },
  pioneer: { label: "PIONEER", color: "20 95% 60%", note: "Elite mission with advanced science rounds" },
};

const shuffle = <T,>(items: T[]) => {
  const cloned = [...items];
  for (let i = cloned.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
  }
  return cloned;
};

const SciencePlanet = () => {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>("difficulty");
  const [difficulty, setDifficulty] = useState<ScienceDifficulty | null>(null);
  const [battleQuestions, setBattleQuestions] = useState<ScienceQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [playerHealth, setPlayerHealth] = useState(100);
  const [enemyHealth, setEnemyHealth] = useState(100);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [xp, setXp] = useState(0);
  const [lastImpact, setLastImpact] = useState<"player" | "enemy" | null>(null);
  const [isResolving, setIsResolving] = useState(false);
  const [attackFrom, setAttackFrom] = useState<"player" | "enemy" | null>(null);
  const [attackText, setAttackText] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctOption, setCorrectOption] = useState<number | null>(null);

  const currentQuestion = battleQuestions[index];
  const totalQuestions = battleQuestions.length;
  const progress = totalQuestions > 0 ? (index / totalQuestions) * 100 : 0;
  const accuracy = correctCount + wrongCount > 0 ? Math.round((correctCount / (correctCount + wrongCount)) * 100) : 0;
  const isBattleOver = phase === "battle" && (playerHealth <= 0 || enemyHealth <= 0 || index >= totalQuestions);
  const isWin = enemyHealth <= 0 || (index >= totalQuestions && enemyHealth < playerHealth);

  useEffect(() => {
    if (isBattleOver) setPhase("result");
  }, [isBattleOver]);

  const startBattle = (selected: ScienceDifficulty) => {
    const limit = SCIENCE_QUESTION_LIMITS[selected];
    const picked = shuffle(SCIENCE_QUESTIONS[selected]).slice(0, limit);
    setDifficulty(selected);
    setBattleQuestions(picked);
    setIndex(0);
    setPlayerHealth(100);
    setEnemyHealth(100);
    setStreak(0);
    setMaxStreak(0);
    setCorrectCount(0);
    setWrongCount(0);
    setXp(0);
    setLastImpact(null);
    setIsResolving(false);
    setAttackFrom(null);
    setAttackText(null);
    setSelectedOption(null);
    setCorrectOption(null);
    setPhase("battle");
  };

  const handleAnswer = (choice: number) => {
    if (!currentQuestion || !difficulty || isResolving) return;
    setIsResolving(true);
    const isCorrect = choice === currentQuestion.answer;
    const perHit = Math.ceil(100 / SCIENCE_QUESTION_LIMITS[difficulty]);
    setSelectedOption(choice);
    setCorrectOption(currentQuestion.answer);

    if (isCorrect) {
      setCorrectCount((v) => v + 1);
      setStreak((s) => {
        const next = s + 1;
        setMaxStreak((m) => Math.max(m, next));
        return next;
      });
      setEnemyHealth((hp) => Math.max(0, hp - perHit));
      setXp((v) => Math.min(100, v + 10 + Math.min(streak, 5) * 2));
      setLastImpact("enemy");
      setAttackFrom("player");
      setAttackText(`Direct hit! -${perHit}%`);
    } else {
      setWrongCount((v) => v + 1);
      setStreak(0);
      setPlayerHealth((hp) => Math.max(0, hp - perHit));
      setXp((v) => Math.max(0, v - 8));
      setLastImpact("player");
      setAttackFrom("enemy");
      setAttackText(`System strike! -${perHit}%`);
    }

    setTimeout(() => {
      setIndex((i) => i + 1);
      setLastImpact(null);
      setAttackFrom(null);
      setAttackText(null);
      setSelectedOption(null);
      setCorrectOption(null);
      setIsResolving(false);
    }, 1300);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background">
      <img src={spaceBg} alt="Science planet background" className="absolute inset-0 h-full w-full object-cover opacity-75" />
      <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/45 to-background/90" />

      <header className="relative z-20 flex items-center justify-between px-6 py-5 md:px-12">
        <Button variant="ghost" onClick={() => (phase === "battle" ? setPhase("difficulty") : navigate("/"))}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <div className="flex items-center gap-2">
          <img src={marsImg} alt="" className="h-8 w-8 planet-glow" />
          <span className="font-display text-xs tracking-[0.3em] text-foreground text-glow md:text-sm">SCIENCE PLANET</span>
        </div>
      </header>

      {phase === "difficulty" && (
        <section className="relative z-20 mx-auto max-w-6xl px-6 pt-6 text-center">
          <div className="rounded-3xl border border-primary/40 bg-card/30 p-6 backdrop-blur-xl md:p-10">
            <div className="mx-auto flex w-fit items-center gap-2 rounded-full border border-primary/35 bg-black/30 px-4 py-1">
              <Flame className="h-4 w-4 text-orange-300" />
              <p className="font-display text-[10px] tracking-[0.45em] text-muted-foreground">CHOOSE DIFFICULTY</p>
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold tracking-[0.24em] text-foreground text-glow md:text-5xl">
              SCIENCE BATTLE MODE
            </h1>
            <p className="mx-auto mt-4 max-w-3xl font-body text-sm text-muted-foreground md:text-base">
              Pick your mission intensity. Correct answers launch your attack, wrong answers empower the system.
            </p>

            <div className="mt-8 grid gap-3 text-left md:grid-cols-3">
              <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-2">
                <p className="font-display text-[10px] tracking-[0.25em] text-emerald-300">CADET</p>
                <p className="font-body text-xs text-emerald-100/90">Beginner friendly pace</p>
              </div>
              <div className="rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-4 py-2">
                <p className="font-display text-[10px] tracking-[0.25em] text-cyan-300">EXPLORER</p>
                <p className="font-body text-xs text-cyan-100/90">Balanced challenge mode</p>
              </div>
              <div className="rounded-xl border border-orange-400/35 bg-orange-500/10 px-4 py-2">
                <p className="font-display text-[10px] tracking-[0.25em] text-orange-300">PIONEER</p>
                <p className="font-body text-xs text-orange-100/90">High pressure expert mode</p>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {(Object.keys(difficultyMeta) as ScienceDifficulty[]).map((d, i) => {
              const meta = difficultyMeta[d];
              return (
                <motion.button
                  key={d}
                  initial={{ y: 35, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: i * 0.12, duration: 0.4 }}
                  onClick={() => startBattle(d)}
                  className="group relative overflow-hidden rounded-2xl border-2 bg-card/45 p-6 text-left backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:scale-[1.01]"
                  style={{ borderColor: `hsl(${meta.color} / 0.45)`, boxShadow: `0 0 30px hsl(${meta.color} / 0.2)` }}
                >
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100"
                    style={{ background: `linear-gradient(135deg, hsl(${meta.color} / 0.2), transparent 45%)` }}
                  />
                  <div className="relative z-10">
                    <div className="flex items-center justify-between">
                      <div className="font-display text-lg tracking-[0.2em]" style={{ color: `hsl(${meta.color})` }}>
                        {meta.label}
                      </div>
                      <Trophy className="h-4 w-4 text-foreground/60 transition group-hover:text-foreground" />
                    </div>
                    <p className="mt-2 font-body text-sm text-muted-foreground">{meta.note}</p>
                    <div className="mt-5 flex items-center justify-between rounded-lg bg-black/35 px-3 py-2">
                      <span className="font-display text-[10px] tracking-[0.3em] text-muted-foreground">QUESTION LIMIT</span>
                      <span className="font-display text-lg text-foreground">{SCIENCE_QUESTION_LIMITS[d]}</span>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full" style={{ width: `${(i + 1) * 33}%`, background: `hsl(${meta.color})` }} />
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>
      )}

      {phase === "battle" && difficulty && currentQuestion && (
        <section className="relative z-20 mx-auto max-w-6xl px-4 pb-8">
          <div className="mx-auto w-full max-w-3xl">
            <div className="mb-2 flex items-center justify-between font-display text-[10px] tracking-[0.3em] text-primary">
              <span>MISSION PROGRESS</span>
              <span>
                {index + 1}/{totalQuestions}
              </span>
            </div>
            <Progress value={progress} className="h-2 bg-black/60" />
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-4">
            <HudCard icon={Flame} label="STREAK" value={streak} color="20 95% 60%" />
            <HudCard icon={Target} label="ACCURACY" value={accuracy} suffix="%" color="199 89% 60%" />
            <HudCard icon={Zap} label="MAX STREAK" value={maxStreak} color="280 80% 65%" />
            <HudCard icon={Shield} label="XP CHARGE" value={xp} suffix="%" color="45 95% 60%" />
          </div>

          <div className="relative mt-6 grid gap-5 md:grid-cols-2">
            <AvatarCard
              title="YOUR AVATAR"
              hp={playerHealth}
              color="145 80% 55%"
              image={novaAvatar}
              attacked={lastImpact === "player"}
              variant="user"
            />
            <AvatarCard
              title="SYSTEM AVATAR"
              hp={enemyHealth}
              color="0 88% 62%"
              image={rookAvatar}
              attacked={lastImpact === "enemy"}
              variant="system"
            />
            <AnimatePresence>
              {attackFrom && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="pointer-events-none absolute inset-0"
                >
                  <motion.div
                    initial={{
                      left: attackFrom === "player" ? "24%" : "76%",
                      top: "48%",
                      scale: 0.45,
                      opacity: 0,
                    }}
                    animate={{
                      left: attackFrom === "player" ? "76%" : "24%",
                      top: "48%",
                      scale: [0.45, 1.05, 0.9],
                      opacity: [0, 1, 0.2],
                    }}
                    transition={{ duration: 0.52, ease: "easeOut" }}
                    className="fire-attack-shell absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full"
                    style={{
                      ["--fire-hue" as string]: attackFrom === "player" ? "145" : "0",
                    }}
                  >
                    <div className="fire-core" />
                    <div className="fire-tail" />
                    <div className="fire-embers" />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: [0, 1, 0], scale: [0.5, 1.4, 2] }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="fire-impact absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border"
                    style={{
                      ["--fire-hue" as string]: attackFrom === "player" ? "145" : "0",
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-8 rounded-2xl border border-primary/40 bg-card/45 p-6 backdrop-blur-md">
            <div className="flex items-center gap-2 font-display text-[10px] tracking-[0.3em] text-primary">
              <Swords className="h-4 w-4" />
              <span>{difficultyMeta[difficulty].label} ROUND</span>
            </div>
            <h2 className="mt-3 font-body text-xl font-semibold text-foreground md:text-2xl">{currentQuestion.question}</h2>
            {attackText && (
              <p className="mt-2 font-display text-[10px] tracking-[0.2em] text-primary/90">{attackText}</p>
            )}
            {isResolving && selectedOption !== null && correctOption !== null && selectedOption !== correctOption && (
              <p className="mt-2 font-body text-sm text-yellow-300">
                Correct answer: <span className="font-semibold">{currentQuestion.options[correctOption]}</span>
              </p>
            )}

            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {currentQuestion.options.map((option, optionIndex) => (
                <button
                  key={`${option}-${optionIndex}`}
                  onClick={() => handleAnswer(optionIndex)}
                  disabled={isResolving}
                  className={`rounded-xl border-2 px-4 py-3 text-left font-body text-foreground transition disabled:cursor-not-allowed ${
                    isResolving && correctOption === optionIndex
                      ? "border-green-400 bg-green-500/15"
                      : isResolving && selectedOption === optionIndex && selectedOption !== correctOption
                        ? "border-red-400 bg-red-500/15"
                        : "border-primary/40 bg-primary/5 hover:border-primary hover:bg-primary/15 disabled:opacity-60"
                  }`}
                >
                  <span className="font-display text-[10px] tracking-[0.2em] text-muted-foreground">OPTION {optionIndex + 1}</span>
                  <p className="mt-1 text-sm md:text-base">{option}</p>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      <AnimatePresence>
        {phase === "result" && difficulty && (
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.7, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-2xl rounded-2xl border border-primary/50 bg-card/70 p-8 text-center"
            >
              <Trophy className={`mx-auto h-12 w-12 ${isWin ? "text-yellow-400" : "text-red-400"}`} />
              <h2 className="mt-4 font-display text-3xl font-bold tracking-[0.25em] text-foreground md:text-5xl">
                {isWin ? "MISSION WON" : "MISSION LOST"}
              </h2>
              <p className="mt-2 font-body text-muted-foreground">
                Difficulty: {difficultyMeta[difficulty].label} · Questions: {SCIENCE_QUESTION_LIMITS[difficulty]}
              </p>
              <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-4">
                <ResultStat label="Correct" value={correctCount} color="145 80% 55%" />
                <ResultStat label="Wrong" value={wrongCount} color="0 88% 62%" />
                <ResultStat label="Accuracy" value={accuracy} suffix="%" color="199 89% 60%" />
                <ResultStat label="Best Streak" value={maxStreak} color="45 95% 60%" />
              </div>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Button onClick={() => startBattle(difficulty)}>Play Again</Button>
                <Button variant="outline" onClick={() => setPhase("difficulty")}>
                  Change Difficulty
                </Button>
                <Button variant="ghost" onClick={() => navigate("/")}>
                  Go Home
                </Button>
              </div>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
};

const AvatarCard = ({
  title,
  hp,
  color,
  image,
  attacked,
  variant,
}: {
  title: string;
  hp: number;
  color: string;
  image: string;
  attacked: boolean;
  variant: "user" | "system";
}) => (
  <div
    className={`rounded-2xl border bg-black/45 p-4 backdrop-blur-md transition ${attacked ? "animate-[wh-shake_0.35s_ease-in-out]" : ""}`}
    style={{ borderColor: `hsl(${color} / 0.45)`, boxShadow: `0 0 20px hsl(${color} / 0.2)` }}
  >
    <div className="flex items-center gap-3">
      <div className="avatar-shell h-14 w-14" style={{ ["--avatar-color" as string]: color }}>
        <img
          src={image}
          alt={title}
          className={`h-14 w-14 rounded-full border border-white/20 object-cover ${variant === "user" ? "avatar-user" : "avatar-system"}`}
        />
      </div>
      <div>
        <div className="font-display text-xs tracking-[0.25em] text-foreground">{title}</div>
        <div className="font-display text-[10px] tracking-[0.25em] text-muted-foreground">HP {hp}%</div>
      </div>
    </div>
    <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/70">
      <div
        className="h-full transition-all"
        style={{ width: `${hp}%`, background: `hsl(${color})`, boxShadow: `0 0 14px hsl(${color})` }}
      />
    </div>
  </div>
);

const HudCard = ({
  icon: Icon,
  label,
  value,
  color,
  suffix,
}: {
  icon: typeof Flame;
  label: string;
  value: number;
  color: string;
  suffix?: string;
}) => (
  <div
    className="rounded-xl border bg-black/40 px-3 py-2"
    style={{ borderColor: `hsl(${color} / 0.4)`, boxShadow: `0 0 16px hsl(${color} / 0.2)` }}
  >
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4" style={{ color: `hsl(${color})` }} />
      <div>
        <div className="font-display text-sm text-foreground">
          {value}
          {suffix}
        </div>
        <div className="font-display text-[9px] tracking-[0.25em] text-muted-foreground">{label}</div>
      </div>
    </div>
  </div>
);

const ResultStat = ({
  label,
  value,
  color,
  suffix,
}: {
  label: string;
  value: number;
  color: string;
  suffix?: string;
}) => (
  <div className="rounded-lg border bg-black/35 p-3" style={{ borderColor: `hsl(${color} / 0.45)` }}>
    <div className="font-display text-xl text-foreground" style={{ color: `hsl(${color})` }}>
      {value}
      {suffix}
    </div>
    <div className="font-display text-[9px] tracking-[0.25em] text-muted-foreground">{label}</div>
  </div>
);

export default SciencePlanet;