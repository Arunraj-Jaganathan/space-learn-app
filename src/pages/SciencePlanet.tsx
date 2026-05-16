import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Flame, Shield, Swords, Target, Trophy, Zap } from "lucide-react";
import { toast } from "sonner";

import { fetchScienceBattlePack } from "@/api/scienceApi";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import spaceBg from "@/assets/space-bg.jpg";
import marsImg from "@/assets/mars.png";
import { SCIENCE_QUESTION_LIMITS, type ScienceDifficulty, type ScienceQuestion } from "@/data/scienceQuestions";

/* ─────────────────────────────────────────────
   AVATAR STYLES  (injected once into <head>)
───────────────────────────────────────────── */
const AVATAR_CSS = `
/* ── shared card shell ── */
.av3d-card {
  position: relative;
  border-radius: 20px;
  padding: 16px 14px 12px;
  overflow: hidden;
  flex: 1;
}
.av3d-card::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(135deg, rgba(255,255,255,0.07) 0%, transparent 55%);
  pointer-events: none;
  z-index: 0;
}
.av3d-card > * { position: relative; z-index: 1; }

/* hero card */
.av3d-card.hero-card {
  background: linear-gradient(145deg, #0d2b1a 0%, #0a1f13 60%, #071510 100%);
  border: 1.5px solid rgba(50,220,120,0.35);
  box-shadow: 0 0 32px rgba(50,220,120,0.18), inset 0 1px 0 rgba(50,220,120,0.12);
  transition: box-shadow 0.2s;
}
.av3d-card.hero-card.shaking {
  animation: avShake 0.35s ease-in-out;
  box-shadow: 0 0 50px rgba(50,220,120,0.5), inset 0 0 20px rgba(220,50,50,0.25);
}

/* villain card */
.av3d-card.villain-card {
  background: linear-gradient(145deg, #2b0d0d 0%, #1f0a0a 60%, #150707 100%);
  border: 1.5px solid rgba(220,50,50,0.35);
  box-shadow: 0 0 32px rgba(220,50,50,0.18), inset 0 1px 0 rgba(220,50,50,0.12);
  transition: box-shadow 0.2s;
}
.av3d-card.villain-card.shaking {
  animation: avShake 0.35s ease-in-out;
  box-shadow: 0 0 50px rgba(220,50,50,0.5), inset 0 0 20px rgba(220,50,50,0.3);
}

@keyframes avShake {
  0%,100% { transform: translateX(0); }
  20% { transform: translateX(-6px) rotate(-1deg); }
  40% { transform: translateX(6px) rotate(1deg); }
  60% { transform: translateX(-4px); }
  80% { transform: translateX(4px); }
}

/* ── title / labels ── */
.av3d-title {
  font-size: 9px;
  letter-spacing: 0.28em;
  font-weight: 700;
  text-align: center;
  margin-bottom: 8px;
  text-transform: uppercase;
}
.hero-card .av3d-title  { color: rgba(80,255,150,0.8); }
.villain-card .av3d-title { color: rgba(255,80,80,0.8); }

.av3d-name {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-align: center;
  margin-top: 6px;
  text-transform: uppercase;
}
.hero-card .av3d-name  { color: #5aff96; }
.villain-card .av3d-name { color: #ff5a5a; }

.av3d-hp-label {
  font-size: 9px;
  letter-spacing: 0.2em;
  text-align: center;
  margin-top: 2px;
}
.hero-card .av3d-hp-label  { color: rgba(80,255,150,0.6); }
.villain-card .av3d-hp-label { color: rgba(255,80,80,0.6); }

.av3d-hp-track {
  height: 6px;
  border-radius: 3px;
  background: rgba(0,0,0,0.6);
  margin-top: 6px;
  overflow: hidden;
}
.av3d-hp-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.5s ease;
}
.hero-card .av3d-hp-fill {
  background: linear-gradient(90deg, #1a8a4a, #5aff96);
  box-shadow: 0 0 10px rgba(90,255,150,0.5);
}
.villain-card .av3d-hp-fill {
  background: linear-gradient(90deg, #8a1a1a, #ff5a5a);
  box-shadow: 0 0 10px rgba(255,90,90,0.5);
}

/* ── 3D perspective wrapper ── */
.av3d-scene {
  width: 70px;
  height: 90px;
  margin: 0 auto 4px;
  perspective: 420px;
}

/* ─────── HERO RUNNER figure ─────── */
.hero-body {
  width: 70px; height: 90px;
  position: relative;
  transform: rotateY(-14deg) rotateX(5deg);
  transform-style: preserve-3d;
  animation: runnerBob 1.3s ease-in-out infinite;
}
@keyframes runnerBob {
  0%,100% { transform: rotateY(-14deg) rotateX(5deg) translateY(0); }
  50%      { transform: rotateY(-14deg) rotateX(5deg) translateY(-5px); }
}

.r-head {
  width: 28px; height: 28px;
  background: linear-gradient(135deg, #f5c5a0 30%, #e8a87a 100%);
  border-radius: 50% 50% 45% 45%;
  position: absolute; top: 0; left: 50%; transform: translateX(-50%);
  box-shadow: 2px 3px 6px rgba(0,0,0,0.6), inset -2px -2px 4px rgba(0,0,0,0.2), inset 1px 1px 3px rgba(255,255,255,0.3);
}
.r-head::after { /* hair */
  content: '';
  position: absolute;
  top: -5px; left: 2px; right: 2px; height: 13px;
  background: linear-gradient(135deg, #3a1a00, #5c2d00);
  border-radius: 50% 50% 0 0;
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.5);
}
/* headband */
.r-head::before {
  content: '';
  position: absolute;
  top: 12px; left: -1px; right: -1px; height: 4px;
  background: linear-gradient(90deg, #e63946, #ff6b6b);
  border-radius: 1px;
  z-index: 1;
}

.r-torso {
  width: 32px; height: 30px;
  background: linear-gradient(135deg, #1a8a4a 0%, #0d5c30 60%, #094a25 100%);
  border-radius: 4px 4px 6px 6px;
  position: absolute; top: 26px; left: 50%; transform: translateX(-50%);
  box-shadow: 3px 4px 8px rgba(0,0,0,0.7), inset -2px -2px 5px rgba(0,0,0,0.3), inset 1px 1px 3px rgba(255,255,255,0.1);
}
.r-torso::before { /* chest badge */
  content: '';
  position: absolute; top: 7px; left: 50%; transform: translateX(-50%);
  width: 16px; height: 3px;
  background: rgba(90,255,150,0.5);
  border-radius: 2px;
  box-shadow: 0 0 6px rgba(90,255,150,0.7);
}
.r-torso::after { /* bottom seam */
  content: '';
  position: absolute; bottom: 3px; left: 4px; right: 4px; height: 1px;
  background: rgba(0,0,0,0.3);
}

.r-larm, .r-rarm {
  width: 10px; height: 24px;
  background: linear-gradient(165deg, #1a8a4a, #0a4a28);
  border-radius: 5px 5px 4px 4px;
  position: absolute; top: 27px;
  box-shadow: 2px 3px 5px rgba(0,0,0,0.6);
}
.r-larm {
  left: 6px;
  transform-origin: top center;
  animation: heroArmL 0.65s ease-in-out infinite alternate;
}
.r-rarm {
  right: 6px;
  transform-origin: top center;
  animation: heroArmR 0.65s ease-in-out infinite alternate;
}
@keyframes heroArmL {
  from { transform: rotate(22deg); }
  to   { transform: rotate(-14deg); }
}
@keyframes heroArmR {
  from { transform: rotate(-22deg); }
  to   { transform: rotate(14deg); }
}

.r-legs { position: absolute; top: 54px; left: 50%; transform: translateX(-50%); width: 30px; height: 36px; }
.r-lleg, .r-rleg {
  width: 12px; height: 36px;
  background: linear-gradient(165deg, #1a3a8a, #0d2460);
  border-radius: 4px 4px 5px 5px;
  position: absolute;
  box-shadow: 2px 3px 7px rgba(0,0,0,0.7), inset -1px 0 3px rgba(0,0,0,0.3);
}
.r-lleg {
  left: 0;
  transform-origin: top center;
  animation: heroLegL 0.65s ease-in-out infinite alternate;
}
.r-rleg {
  right: 0;
  transform-origin: top center;
  animation: heroLegR 0.65s ease-in-out infinite alternate;
}
@keyframes heroLegL {
  from { transform: rotate(-18deg); }
  to   { transform: rotate(14deg) translateY(-3px); }
}
@keyframes heroLegR {
  from { transform: rotate(18deg); }
  to   { transform: rotate(-14deg) translateY(-3px); }
}
.r-shoe {
  width: 15px; height: 8px;
  background: linear-gradient(135deg, #e63946, #c1121f);
  border-radius: 2px 6px 3px 2px;
  position: absolute; bottom: 0;
  box-shadow: 0 3px 6px rgba(0,0,0,0.8), inset 0 1px 2px rgba(255,255,255,0.15);
}
.r-lleg .r-shoe { left: -1px; }
.r-rleg .r-shoe { right: -1px; }

/* ─────── VILLAIN figure ─────── */
.villain-body {
  width: 70px; height: 90px;
  position: relative;
  transform: rotateY(14deg) rotateX(5deg);
  transform-style: preserve-3d;
  animation: villainFloat 2.2s ease-in-out infinite;
}
@keyframes villainFloat {
  0%,100% { transform: rotateY(14deg) rotateX(5deg) translateY(0) scale(1); }
  50%      { transform: rotateY(16deg) rotateX(7deg) translateY(-5px) scale(1.02); }
}

.v-head {
  width: 30px; height: 26px;
  background: linear-gradient(135deg, #1e0a1e 30%, #2d0d2d 100%);
  border-radius: 45% 45% 38% 38%;
  position: absolute; top: 0; left: 50%; transform: translateX(-50%);
  box-shadow: 2px 3px 6px rgba(0,0,0,0.9), inset -2px -2px 4px rgba(0,0,0,0.4), 0 0 14px rgba(180,0,255,0.3);
}
/* horns */
.v-horn-l, .v-horn-r {
  position: absolute;
  width: 7px; height: 14px;
  background: linear-gradient(to top, #3d0d3d, #7a1a7a);
  clip-path: polygon(50% 0%, 0% 100%, 100% 100%);
  top: -12px;
}
.v-horn-l { left: 5px; transform: rotate(-8deg); }
.v-horn-r { right: 5px; transform: rotate(8deg); }

/* glowing eyes */
.v-eyes {
  position: absolute; top: 10px; left: 6px; right: 6px; height: 5px;
  display: flex; gap: 4px; align-items: center;
}
.v-eye {
  flex: 1; height: 100%;
  background: #ff2020;
  border-radius: 1px;
  box-shadow: 0 0 6px rgba(255,0,0,0.9), 0 0 14px rgba(255,0,0,0.5);
  animation: eyeGlow 1.5s ease-in-out infinite alternate;
}
@keyframes eyeGlow {
  from { opacity: 0.8; box-shadow: 0 0 6px rgba(255,0,0,0.9), 0 0 14px rgba(255,0,0,0.4); }
  to   { opacity: 1;   box-shadow: 0 0 10px rgba(255,0,0,1),   0 0 22px rgba(255,0,0,0.7); }
}

.v-torso {
  width: 36px; height: 32px;
  background: linear-gradient(145deg, #1a0505 0%, #2d0a0a 45%, #1a0505 100%);
  border-radius: 4px 4px 2px 2px;
  position: absolute; top: 24px; left: 50%; transform: translateX(-50%);
  box-shadow: 3px 4px 10px rgba(0,0,0,0.9), inset -3px -3px 6px rgba(0,0,0,0.5), inset 1px 1px 3px rgba(180,0,0,0.15), 0 0 22px rgba(160,0,0,0.12);
}
/* armor ridge */
.v-torso::before {
  content: '';
  position: absolute; top: 4px; left: 50%; transform: translateX(-50%);
  width: 2px; height: 22px;
  background: linear-gradient(to bottom, rgba(200,0,0,0.7), transparent);
  box-shadow: -7px 0 0 rgba(200,0,0,0.25), 7px 0 0 rgba(200,0,0,0.25);
}
/* shoulder guards */
.v-torso::after {
  content: '';
  position: absolute; top: -4px; left: -3px; right: -3px; height: 8px;
  background: linear-gradient(90deg, #2d0a0a, #3d1010, #2d0a0a);
  border-radius: 4px 4px 0 0;
  box-shadow: 0 -2px 6px rgba(180,0,0,0.3);
}

.v-cape {
  position: absolute; top: 20px; left: 50%; transform: translateX(-50%);
  width: 54px; height: 56px;
  background: linear-gradient(165deg, #1a0505 0%, #0d0303 65%, rgba(13,3,3,0) 100%);
  clip-path: polygon(18% 0%, 82% 0%, 100% 100%, 0% 100%);
  opacity: 0.85;
  animation: capeFlow 2s ease-in-out infinite alternate;
}
@keyframes capeFlow {
  from { clip-path: polygon(18% 0%, 82% 0%, 97% 100%, 3% 100%); }
  to   { clip-path: polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%); }
}

.v-arm-l, .v-arm-r {
  width: 11px; height: 28px;
  background: linear-gradient(165deg, #1e0505, #0d0303);
  border-radius: 5px;
  position: absolute; top: 26px;
  box-shadow: 2px 3px 5px rgba(0,0,0,0.8), inset 0 0 4px rgba(160,0,0,0.12);
}
.v-arm-l { left: 4px; transform-origin: top center; animation: villainArmL 2s ease-in-out infinite alternate; }
.v-arm-r { right: 4px; transform-origin: top center; animation: villainArmR 2s ease-in-out infinite alternate; }
@keyframes villainArmL {
  from { transform: rotate(22deg); }
  to   { transform: rotate(12deg); }
}
@keyframes villainArmR {
  from { transform: rotate(-22deg); }
  to   { transform: rotate(-12deg); }
}
/* claw fingers */
.v-claw {
  position: absolute; bottom: -4px; left: 0; right: 0;
  display: flex; gap: 2px; justify-content: center;
}
.v-claw span {
  display: block; width: 2px; height: 5px;
  background: rgba(255,80,80,0.7);
  border-radius: 0 0 1px 1px;
}

.v-legs { position: absolute; top: 54px; left: 50%; transform: translateX(-50%); width: 34px; height: 36px; }
.v-lleg, .v-rleg {
  width: 14px; height: 36px;
  background: linear-gradient(165deg, #0e0303, #060101);
  border-radius: 4px 4px 2px 2px;
  position: absolute;
  box-shadow: 2px 3px 7px rgba(0,0,0,0.9), inset -1px 0 3px rgba(0,0,0,0.5);
}
.v-lleg { left: 0; }
.v-rleg { right: 0; }

.v-boot {
  width: 17px; height: 9px;
  background: linear-gradient(135deg, #1a0a0a, #0d0505);
  border-radius: 2px 7px 3px 2px;
  position: absolute; bottom: 0;
  box-shadow: 0 3px 8px rgba(0,0,0,0.9), inset 0 1px 2px rgba(180,0,0,0.2);
}
.v-lleg .v-boot { left: -2px; }
.v-rleg .v-boot { right: -2px; }

/* ─────── CSS FLAME PROJECTILE ─────── */
.flame-shell {
  position: absolute;
  top: 50%; transform: translateY(-50%);
  pointer-events: none;
}
.flame-shell.from-player {
  animation: flameTravelRight 0.58s cubic-bezier(0.2,0,0.4,1) forwards;
}
.flame-shell.from-enemy {
  animation: flameTravelLeft 0.58s cubic-bezier(0.2,0,0.4,1) forwards;
  transform: translateY(-50%) scaleX(-1);
}
@keyframes flameTravelRight {
  0%   { left: 22%; opacity: 1; }
  90%  { left: 74%; opacity: 1; }
  100% { left: 76%; opacity: 0; }
}
@keyframes flameTravelLeft {
  0%   { left: 70%; opacity: 1; }
  90%  { left: 18%; opacity: 1; }
  100% { left: 16%; opacity: 0; }
}

.flame-orb-wrap {
  position: relative;
  width: 34px; height: 34px;
}
.flame-orb-core {
  position: absolute;
  width: 26px; height: 26px;
  top: 4px; left: 4px;
  border-radius: 50% 50% 38% 38%;
  background: radial-gradient(circle at 38% 58%, #fff9e0 8%, #ffcc00 28%, #ff6600 54%, #cc2200 82%, transparent 100%);
  animation: orbPulse 0.17s ease-in-out infinite alternate;
}
@keyframes orbPulse {
  from { transform: scale(1)    rotate(-4deg); }
  to   { transform: scale(1.12) rotate(4deg);  }
}
.flame-glow-ring {
  position: absolute; inset: 0;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255,140,0,.55) 0%, rgba(255,60,0,.25) 55%, transparent 80%);
  animation: orbPulse 0.23s ease-in-out infinite alternate-reverse;
}
/* tail */
.flame-tail {
  position: absolute;
  top: 50%; transform: translateY(-50%);
  right: 26px; height: 5px; width: 36px;
  background: linear-gradient(to left, rgba(255,140,0,.85), transparent);
  border-radius: 3px;
  animation: tailBreath 0.15s ease-in-out infinite alternate;
}
.flame-tail:nth-child(3) { top: 42%; height: 3px; width: 24px; opacity: .6; right: 26px; }
.flame-tail:nth-child(4) { top: 60%; height: 3px; width: 20px; opacity: .5; right: 26px; }
@keyframes tailBreath {
  from { opacity: .85; width: 36px; }
  to   { opacity: .45; width: 22px; }
}
/* sparks */
.fspark {
  position: absolute;
  width: 4px; height: 4px;
  border-radius: 50%;
  animation: fsparkFly 0.38s ease-out infinite;
}
.fspark:nth-child(5) { top: 2px;  left: 10px; background: #ffdd00; animation-delay: 0s; }
.fspark:nth-child(6) { top: -1px; left: 17px; background: #ff8800; animation-delay: .09s; }
.fspark:nth-child(7) { top: 5px;  left: 22px; background: #ffee55; animation-delay: .05s; }
.fspark:nth-child(8) { top: -2px; left: 13px; background: #ff5500; animation-delay: .14s; }
@keyframes fsparkFly {
  0%   { transform: translate(0,0)   scale(1); opacity: 1; }
  100% { transform: translate(-11px,-13px) scale(0); opacity: 0; }
}

/* impact burst */
.flame-impact {
  position: absolute;
  top: 50%; transform: translateY(-50%) scale(0.3);
  width: 56px; height: 56px;
  opacity: 0;
  pointer-events: none;
  animation: impactBurst 0.38s ease-out var(--impact-delay, 0.52s) forwards;
}
@keyframes impactBurst {
  0%   { transform: translateY(-50%) scale(0.3); opacity: 1; }
  60%  { transform: translateY(-50%) scale(1.5); opacity: .9; }
  100% { transform: translateY(-50%) scale(2.2); opacity: 0; }
}
.impact-ring-a {
  position: absolute; inset: 0;
  border-radius: 50%;
  border: 3px solid rgba(255,140,0,.85);
}
.impact-ring-b {
  position: absolute; inset: 8px;
  border-radius: 50%;
  border: 2px solid rgba(255,60,0,.6);
  animation: impactInner 0.3s ease-out var(--impact-delay, 0.56s) forwards;
  opacity: 0;
}
@keyframes impactInner {
  0%  { opacity: 1; transform: scale(.5); }
  100%{ opacity: 0; transform: scale(1.6); }
}
.impact-flash {
  position: absolute; inset: 7px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255,255,200,.9) 0%, rgba(255,140,0,.5) 55%, transparent 80%);
}
`;

type Phase = "difficulty" | "battle" | "result";

const difficultyMeta: Record<ScienceDifficulty, { label: string; color: string; note: string }> = {
  cadet:    { label: "CADET",    color: "145 80% 55%", note: "Starter mission with quick fundamentals" },
  explorer: { label: "EXPLORER", color: "199 89% 60%", note: "Balanced mission with mixed science concepts" },
  pioneer:  { label: "PIONEER",  color: "20 95% 60%",  note: "Elite mission with advanced science rounds" },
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
  const [battleLoading, setBattleLoading] = useState(false);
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
  const [flameKey, setFlameKey] = useState(0); // forces re-mount of flame anim

  // inject CSS once
  useEffect(() => {
    if (document.getElementById("av3d-styles")) return;
    const tag = document.createElement("style");
    tag.id = "av3d-styles";
    tag.textContent = AVATAR_CSS;
    document.head.appendChild(tag);
  }, []);

  const currentQuestion = battleQuestions[index];
  const totalQuestions = battleQuestions.length;
  const progress = totalQuestions > 0 ? (index / totalQuestions) * 100 : 0;
  const accuracy = correctCount + wrongCount > 0 ? Math.round((correctCount / (correctCount + wrongCount)) * 100) : 0;
  const isBattleOver = phase === "battle" && (playerHealth <= 0 || enemyHealth <= 0 || index >= totalQuestions);
  const isWin = enemyHealth <= 0 || (index >= totalQuestions && enemyHealth < playerHealth);

  useEffect(() => {
    if (isBattleOver) setPhase("result");
  }, [isBattleOver]);

  const startBattle = async (selected: ScienceDifficulty) => {
    const limit = SCIENCE_QUESTION_LIMITS[selected];
    setBattleLoading(true);
    try {
      const picked = shuffle(await fetchScienceBattlePack(selected, limit));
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
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to reach the science question service.";
      toast.error("Science mission aborted", { description: message.slice(0, 220) });
    } finally {
      setBattleLoading(false);
    }
  };

  const handleAnswer = (choice: number) => {
    if (!currentQuestion || !difficulty || isResolving) return;
    setIsResolving(true);
    const isCorrect = choice === currentQuestion.answer;
    const perHit = Math.ceil(100 / SCIENCE_QUESTION_LIMITS[difficulty]);
    setSelectedOption(choice);
    setCorrectOption(currentQuestion.answer);
    setFlameKey((k) => k + 1);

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
                  onClick={() => void startBattle(d)}
                  disabled={battleLoading}
                  className="group relative overflow-hidden rounded-2xl border-2 bg-card/45 p-6 text-left backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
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
                      <span className="font-display text-[10px] tracking-[0.3em] text-muted-foreground">
                        {battleLoading ? "PREPARING" : "QUESTION LIMIT"}
                      </span>
                      <span className="font-display text-lg text-foreground">
                        {battleLoading ? "···" : SCIENCE_QUESTION_LIMITS[d]}
                      </span>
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
              <span>{index + 1}/{totalQuestions}</span>
            </div>
            <Progress value={progress} className="h-2 bg-black/60" />
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-4">
            <HudCard icon={Flame}  label="STREAK"     value={streak}    color="20 95% 60%" />
            <HudCard icon={Target} label="ACCURACY"   value={accuracy}  suffix="%" color="199 89% 60%" />
            <HudCard icon={Zap}    label="MAX STREAK" value={maxStreak} color="280 80% 65%" />
            <HudCard icon={Shield} label="XP CHARGE"  value={xp}        suffix="%" color="45 95% 60%" />
          </div>

          {/* ── AVATAR BATTLE ROW ── */}
          <div className="relative mt-6 flex gap-4">
            {/* Hero */}
            <div className={`av3d-card hero-card ${lastImpact === "player" ? "shaking" : ""}`}>
              <div className="av3d-title">YOUR AVATAR</div>
              <div className="av3d-scene">
                <div className="hero-body">
                  <div className="r-head" />
                  <div className="r-torso" />
                  <div className="r-larm" />
                  <div className="r-rarm" />
                  <div className="r-legs" style={{ position: "absolute", top: 54, left: "50%", transform: "translateX(-50%)", width: 30, height: 36 }}>
                    <div className="r-lleg"><div className="r-shoe" /></div>
                    <div className="r-rleg"><div className="r-shoe" /></div>
                  </div>
                </div>
              </div>
              <div className="av3d-name">NOVA</div>
              <div className="av3d-hp-label">HP {playerHealth}%</div>
              <div className="av3d-hp-track">
                <div className="av3d-hp-fill" style={{ width: `${playerHealth}%` }} />
              </div>
            </div>

            {/* CSS Flame attack projectile */}
            <AnimatePresence>
              {attackFrom && (
                <div
                  key={flameKey}
                  style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 10 }}
                >
                  {/* travelling flame */}
                  <div className={`flame-shell ${attackFrom === "player" ? "from-player" : "from-enemy"}`}>
                    <div className="flame-orb-wrap">
                      {/* tail streaks */}
                      <div className="flame-tail" />
                      <div className="flame-tail" />
                      <div className="flame-tail" />
                      {/* glow ring */}
                      <div className="flame-glow-ring" />
                      {/* core orb */}
                      <div className="flame-orb-core" />
                      {/* sparks */}
                      <div className="fspark" />
                      <div className="fspark" />
                      <div className="fspark" />
                      <div className="fspark" />
                    </div>
                  </div>
                  {/* impact burst at target side */}
                  <div
                    className="flame-impact"
                    style={{
                      [attackFrom === "player" ? "right" : "left"]: "18%",
                      "--impact-delay": "0.54s",
                    } as React.CSSProperties}
                  >
                    <div className="impact-ring-a" />
                    <div className="impact-ring-b" />
                    <div className="impact-flash" />
                  </div>
                </div>
              )}
            </AnimatePresence>

            {/* Villain */}
            <div className={`av3d-card villain-card ${lastImpact === "enemy" ? "shaking" : ""}`}>
              <div className="av3d-title">SYSTEM AVATAR</div>
              <div className="av3d-scene">
                <div className="villain-body">
                  <div className="v-head">
                    <div className="v-horn-l" />
                    <div className="v-horn-r" />
                    <div className="v-eyes">
                      <div className="v-eye" />
                      <div className="v-eye" />
                    </div>
                  </div>
                  <div className="v-cape" />
                  <div className="v-torso" />
                  <div className="v-arm-l">
                    <div className="v-claw">
                      <span /><span /><span />
                    </div>
                  </div>
                  <div className="v-arm-r">
                    <div className="v-claw">
                      <span /><span /><span />
                    </div>
                  </div>
                  <div className="v-legs" style={{ position: "absolute", top: 54, left: "50%", transform: "translateX(-50%)", width: 34, height: 36 }}>
                    <div className="v-lleg"><div className="v-boot" /></div>
                    <div className="v-rleg"><div className="v-boot" /></div>
                  </div>
                </div>
              </div>
              <div className="av3d-name">ROOK</div>
              <div className="av3d-hp-label">HP {enemyHealth}%</div>
              <div className="av3d-hp-track">
                <div className="av3d-hp-fill" style={{ width: `${enemyHealth}%` }} />
              </div>
            </div>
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
                <ResultStat label="Correct"     value={correctCount} color="145 80% 55%" />
                <ResultStat label="Wrong"       value={wrongCount}   color="0 88% 62%" />
                <ResultStat label="Accuracy"    value={accuracy}     suffix="%" color="199 89% 60%" />
                <ResultStat label="Best Streak" value={maxStreak}    color="45 95% 60%" />
              </div>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Button onClick={() => void startBattle(difficulty)} disabled={battleLoading}>Play Again</Button>
                <Button variant="outline" onClick={() => setPhase("difficulty")}>Change Difficulty</Button>
                <Button variant="ghost" onClick={() => navigate("/")}>Go Home</Button>
              </div>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ── HUD card ── (unchanged) */
const HudCard = ({
  icon: Icon, label, value, color, suffix,
}: {
  icon: typeof Flame; label: string; value: number; color: string; suffix?: string;
}) => (
  <div
    className="rounded-xl border bg-black/40 px-3 py-2"
    style={{ borderColor: `hsl(${color} / 0.4)`, boxShadow: `0 0 16px hsl(${color} / 0.2)` }}
  >
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4" style={{ color: `hsl(${color})` }} />
      <div>
        <div className="font-display text-sm text-foreground">{value}{suffix}</div>
        <div className="font-display text-[9px] tracking-[0.25em] text-muted-foreground">{label}</div>
      </div>
    </div>
  </div>
);

/* ── Result stat ── (unchanged) */
const ResultStat = ({
  label, value, color, suffix,
}: {
  label: string; value: number; color: string; suffix?: string;
}) => (
  <div className="rounded-lg border bg-black/35 p-3" style={{ borderColor: `hsl(${color} / 0.45)` }}>
    <div className="font-display text-xl text-foreground" style={{ color: `hsl(${color})` }}>
      {value}{suffix}
    </div>
    <div className="font-display text-[9px] tracking-[0.25em] text-muted-foreground">{label}</div>
  </div>
);

export default SciencePlanet;