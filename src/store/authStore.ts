import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User } from '../types/models';
import { AuthAPI, type Session } from '../api/auth';

export type AuthStatus = 'idle' | 'authenticated' | 'unauthenticated';

type AuthState = {
  status: AuthStatus;
  user: User | null;
  token: string | null;
  rememberMe: boolean;
  hasHydrated: boolean;
  setSession: (session: Session, rememberMe?: boolean) => void;
  updateUser: (patch: Partial<User>) => void;
  logout: () => Promise<void>;
  restore: () => Promise<void>;
  setHasHydrated: (value: boolean) => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      status: 'idle',
      user: null,
      token: null,
      rememberMe: true,
      hasHydrated: false,

      setSession: (session, rememberMe) =>
        set({
          status: 'authenticated',
          user: session.user,
          token: session.token,
          rememberMe: rememberMe ?? get().rememberMe,
        }),

      updateUser: patch => set(state => ({ user: state.user ? { ...state.user, ...patch } : state.user })),

      logout: async () => {
        await AuthAPI.logout();
        set({ status: 'unauthenticated', user: null, token: null });
      },

      restore: async () => {
        const { user, rememberMe } = get();
        if (!user || !rememberMe) {
          set({ status: 'unauthenticated' });
          return;
        }
        try {
          const session = await AuthAPI.restoreSession(user.id);
          set({ status: 'authenticated', user: session.user, token: session.token });
        } catch {
          set({ status: 'unauthenticated', user: null, token: null });
        }
      },

      setHasHydrated: value => set({ hasHydrated: value }),
    }),
    {
      name: 'edtech.auth',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({ user: state.user, token: state.token, rememberMe: state.rememberMe }),
      onRehydrateStorage: () => state => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
