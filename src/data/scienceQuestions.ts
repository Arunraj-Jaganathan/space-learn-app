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

export const SCIENCE_QUESTIONS: Record<ScienceDifficulty, ScienceQuestion[]> = {
  cadet: [
    {
      question: "Which planet is known as the Red Planet?",
      options: ["Earth", "Mars", "Venus", "Mercury"],
      answer: 1,
    },
    {
      question: "What gas do humans breathe in to survive?",
      options: ["Carbon dioxide", "Nitrogen", "Oxygen", "Hydrogen"],
      answer: 2,
    },
    {
      question: "What is the largest organ in the human body?",
      options: ["Skin", "Liver", "Lung", "Heart"],
      answer: 0,
    },
    {
      question: "Plants make food using sunlight in a process called?",
      options: ["Respiration", "Photosynthesis", "Digestion", "Fermentation"],
      answer: 1,
    },
    {
      question: "Water freezes at what temperature in Celsius?",
      options: ["0C", "10C", "32C", "-10C"],
      answer: 0,
    },
    {
      question: "What force pulls objects toward Earth?",
      options: ["Magnetism", "Gravity", "Friction", "Pressure"],
      answer: 1,
    },
    {
      question: "How many states of matter are commonly taught in school?",
      options: ["2", "3", "4", "6"],
      answer: 2,
    },
  ],
  explorer: [
    {
      question: "Which part of the cell contains genetic material?",
      options: ["Nucleus", "Ribosome", "Membrane", "Cytoplasm"],
      answer: 0,
    },
    {
      question: "Which blood cells help fight infections?",
      options: ["Red blood cells", "Platelets", "White blood cells", "Plasma"],
      answer: 2,
    },
    {
      question: "Which layer protects Earth from harmful UV radiation?",
      options: ["Troposphere", "Mesosphere", "Ozone layer", "Exosphere"],
      answer: 2,
    },
    {
      question: "What is the chemical symbol for sodium?",
      options: ["S", "So", "Na", "N"],
      answer: 2,
    },
    {
      question: "What type of energy is stored in food?",
      options: ["Electrical", "Chemical", "Nuclear", "Thermal"],
      answer: 1,
    },
    {
      question: "Sound travels fastest through which medium?",
      options: ["Air", "Water", "Steel", "Vacuum"],
      answer: 2,
    },
    {
      question: "Which instrument is used to measure atmospheric pressure?",
      options: ["Thermometer", "Barometer", "Hygrometer", "Altimeter"],
      answer: 1,
    },
    {
      question: "What is the main source of energy for Earth?",
      options: ["Moon", "Wind", "Sun", "Core"],
      answer: 2,
    },
    {
      question: "Which vitamin is produced when skin is exposed to sunlight?",
      options: ["Vitamin A", "Vitamin B12", "Vitamin C", "Vitamin D"],
      answer: 3,
    },
  ],
  pioneer: [
    {
      question: "Which organelle is known as the powerhouse of the cell?",
      options: ["Nucleus", "Mitochondria", "Golgi body", "Chloroplast"],
      answer: 1,
    },
    {
      question: "What is the pH value of a neutral solution at 25C?",
      options: ["5", "7", "9", "12"],
      answer: 1,
    },
    {
      question: "Which law explains equal and opposite reaction?",
      options: ["Newton's first law", "Newton's second law", "Newton's third law", "Ohm's law"],
      answer: 2,
    },
    {
      question: "What is the SI unit of electric current?",
      options: ["Volt", "Watt", "Ampere", "Ohm"],
      answer: 2,
    },
    {
      question: "DNA stands for?",
      options: [
        "Deoxyribonucleic Acid",
        "Dinuclear Acid",
        "Deoxy Nitric Acid",
        "Double Ribo Nucleic Acid",
      ],
      answer: 0,
    },
    {
      question: "Which process converts liquid to gas at the surface of a liquid?",
      options: ["Condensation", "Sublimation", "Evaporation", "Deposition"],
      answer: 2,
    },
    {
      question: "Which planet has the most extensive ring system?",
      options: ["Jupiter", "Saturn", "Uranus", "Neptune"],
      answer: 1,
    },
    {
      question: "In ecology, organisms at the top of food chain are called?",
      options: ["Producers", "Primary consumers", "Apex predators", "Decomposers"],
      answer: 2,
    },
    {
      question: "What does CPU stand for?",
      options: ["Central Process Unit", "Central Processing Unit", "Computer Power Unit", "Control Process Utility"],
      answer: 1,
    },
    {
      question: "Which gas is most abundant in Earth's atmosphere?",
      options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Argon"],
      answer: 1,
    },
    {
      question: "Which branch of science studies heredity and variation?",
      options: ["Ecology", "Genetics", "Geology", "Astronomy"],
      answer: 1,
    },
    {
      question: "What is the formula for acceleration?",
      options: ["a = m / v", "a = F x t", "a = change in velocity / time", "a = d x t"],
      answer: 2,
    },
  ],
};
