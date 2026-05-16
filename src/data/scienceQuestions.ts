export type ScienceDifficulty = "cadet" | "explorer" | "pioneer";

export interface ScienceQuestion {
  question: string;
  options: string[];
  answer: number;
}

export const SCIENCE_QUESTION_LIMITS: Record<ScienceDifficulty, number> = {
  cadet: 5,
  explorer: 7,
  pioneer: 10,
};
