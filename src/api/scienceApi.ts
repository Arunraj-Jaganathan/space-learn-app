import type { ScienceDifficulty, ScienceQuestion } from "@/data/scienceQuestions";

const apiBase =
  typeof import.meta.env.VITE_SCIENCE_API_BASE_URL === "string" ? import.meta.env.VITE_SCIENCE_API_BASE_URL.replace(/\/$/, "") : "";

type BattlePackResponse = {
  difficulty: string;
  limit: number;
  questions: Array<{
    id: number;
    difficulty: string;
    question: string;
    options: string[];
    answer: number;
  }>;
};

function buildURL(path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${apiBase}${p}`;
}

export async function fetchScienceBattlePack(
  difficulty: ScienceDifficulty,
  limit: number,
): Promise<ScienceQuestion[]> {
  const url = buildURL(`/api/science/battle-pack/${difficulty}?limit=${encodeURIComponent(String(limit))}`);
  const response = await fetch(url);
  if (!response.ok) {
    const detail = await response.text().catch(() => response.statusText);
    throw new Error(detail || `Failed to load questions (${response.status})`);
  }
  const data = (await response.json()) as BattlePackResponse;
  return data.questions.map(({ question, options, answer }) => ({ question, options, answer }));
}
