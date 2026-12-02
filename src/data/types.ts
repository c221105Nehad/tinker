export const PART_NAMES = [
  "seat",
  "backrest",
  "leg_front_left",
  "leg_front_right",
  "leg_back_left",
  "leg_back_right",
  "screw_1",
  "screw_2",
  "screw_3",
  "screw_4",
] as const;

export type PartName = (typeof PART_NAMES)[number];

export function isPartName(value: string): value is PartName {
  return (PART_NAMES as readonly string[]).includes(value);
}

export type Difficulty = "easy" | "medium" | "hard";
export type Category = "furniture" | "electronics" | "bike" | "appliance";

export type Step = {
  id: number;
  title: string;
  description: string;
  tools: string[];
  highlight: PartName[];
  cameraPosition?: [number, number, number];
  cameraTarget?: [number, number, number];
  fallbackImage: string;
};

export type Guide = {
  id: string;
  title: string;
  category: Category;
  difficulty: Difficulty;
  timeEstimate: string;
  modelPath: string;
  parts: PartName[];
  tools: string[];
  steps: Step[];
};
