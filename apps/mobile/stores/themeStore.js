import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useThemeStore = create((set, get) => ({
  isDark: false,
  isLoaded: false,

  loadTheme: async () => {
    try {
      const stored = await AsyncStorage.getItem('theme');
      set({ isDark: stored ? stored === 'dark' : false, isLoaded: true });
    } catch {
      set({ isLoaded: true });
    }
  },

  toggleTheme: async () => {
    const newValue = !get().isDark;
    set({ isDark: newValue });
    await AsyncStorage.setItem('theme', newValue ? 'dark' : 'light');
  },
}));
