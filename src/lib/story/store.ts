import { create } from 'zustand';

type StoryState = { progress: number; setProgress(p: number): void };

export const useStory = create<StoryState>((set) => ({
  progress: 0,
  setProgress: (progress) => set({ progress }),
}));
