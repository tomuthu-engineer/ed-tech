import { create } from 'zustand';

/**
 * Simulated connectivity. Since this app runs entirely on a mock API, "offline" is a
 * deliberate toggle (exposed in Settings → Developer, or flipped by the mock client on
 * random failures) rather than a real NetInfo listener. Swapping in `@react-native-community/netinfo`
 * later only touches this store, not call sites.
 */
type NetworkState = {
  isOffline: boolean;
  setOffline: (offline: boolean) => void;
  toggleOffline: () => void;
};

export const useNetworkStore = create<NetworkState>()(set => ({
  isOffline: false,
  setOffline: offline => set({ isOffline: offline }),
  toggleOffline: () => set(state => ({ isOffline: !state.isOffline })),
}));
