import { create } from 'zustand';

const MAX_ITEMS = 10;

type RecentlyViewedState = {
  courseIds: string[];
  recordView: (courseId: string) => void;
};

/** Client-only "recently viewed courses" trail — not server data, so it lives outside the API layer. */
export const useRecentlyViewedStore = create<RecentlyViewedState>()(set => ({
  courseIds: [],
  recordView: courseId =>
    set(state => ({
      courseIds: [courseId, ...state.courseIds.filter(id => id !== courseId)].slice(0, MAX_ITEMS),
    })),
}));
