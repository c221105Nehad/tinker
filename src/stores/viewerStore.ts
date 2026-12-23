import { create } from "zustand";
import type { Guide, PartName } from "../data/types";
import { readView3d, writeView3d } from "../lib/preferences";

type ViewerMode = "normal" | "exploded";

type State = {
  guide: Guide | null;
  currentStep: number;
  mode: ViewerMode;
  hoveredPart: PartName | null;
  selectedPart: PartName | null;
  isLoading: boolean;
  view3d: boolean;

  // `step` counts from 0, and is kept inside the guide's range
  setGuide: (g: Guide, step?: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (i: number) => void;
  setMode: (m: ViewerMode) => void;
  setHoveredPart: (p: PartName | null) => void;
  setSelectedPart: (p: PartName | null) => void;
  setLoading: (b: boolean) => void;
  setView3d: (on: boolean) => void;
};

export const useViewer = create<State>((set, get) => ({
  guide: null,
  currentStep: 0,
  mode: "normal",
  hoveredPart: null,
  selectedPart: null,
  isLoading: true,
  view3d: readView3d(),

  setGuide: (guide, step = 0) =>
    set({
      guide,
      currentStep: Math.max(
        0,
        Math.min(Math.trunc(step) || 0, guide.steps.length - 1),
      ),
      mode: "normal",
      hoveredPart: null,
      selectedPart: null,
    }),

  nextStep: () => {
    const { guide, currentStep } = get();
    if (!guide) return;
    set({
      currentStep: Math.min(currentStep + 1, guide.steps.length - 1),
      selectedPart: null,
      hoveredPart: null,
    });
  },

  prevStep: () => {
    const { currentStep } = get();
    set({
      currentStep: Math.max(currentStep - 1, 0),
      selectedPart: null,
      hoveredPart: null,
    });
  },

  goToStep: (i) => {
    const { guide } = get();
    if (!guide) return;
    set({
      currentStep: Math.max(0, Math.min(i, guide.steps.length - 1)),
      selectedPart: null,
      hoveredPart: null,
    });
  },

  setMode: (mode) => set({ mode }),
  setHoveredPart: (hoveredPart) => set({ hoveredPart }),
  setSelectedPart: (selectedPart) => set({ selectedPart }),
  setLoading: (isLoading) => set({ isLoading }),
  setView3d: (view3d) => {
    writeView3d(view3d);
    set({ view3d });
  },
}));
