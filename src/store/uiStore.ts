import { create } from 'zustand';
import type { BadgeTone } from '../components/primitives/Badge';

export type SnackbarTone = Extract<BadgeTone, 'primary' | 'success' | 'warning' | 'error'>;

export type SnackbarMessage = {
  id: string;
  text: string;
  tone: SnackbarTone;
  actionLabel?: string;
  onAction?: () => void;
};

type UiState = {
  snackbarQueue: SnackbarMessage[];
  showSnackbar: (message: Omit<SnackbarMessage, 'id'>) => void;
  dismissSnackbar: (id: string) => void;
};

export const useUiStore = create<UiState>()((set) => ({
  snackbarQueue: [],
  showSnackbar: message =>
    set(state => ({
      snackbarQueue: [...state.snackbarQueue, { ...message, id: `snackbar_${Date.now()}_${Math.random()}` }],
    })),
  dismissSnackbar: id => set(state => ({ snackbarQueue: state.snackbarQueue.filter(m => m.id !== id) })),
}));
