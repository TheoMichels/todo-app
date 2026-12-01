import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Platform } from "react-native";
import { colors, darkColors, gradient, darkGradient } from "./colors";

const THEME_STORAGE_KEY = "@todo_theme_v1";

const themes = {
  light: { colors, gradient },
  dark: { colors: darkColors, gradient: darkGradient },
};

type ThemeMode = keyof typeof themes;
type ThemeContextValue = typeof themes[ThemeMode] & {
  mode: ThemeMode;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode | null>(null);
  const preference = useRef<ThemeMode>("light");
  const pendingWrite = useRef(Promise.resolve());

  useEffect(() => {
    let active = true;
    async function restoreTheme() {
      let restored: ThemeMode = "light";
      try {
        if (await AsyncStorage.getItem(THEME_STORAGE_KEY) === "dark") restored = "dark";
      } catch (error) {
        if (__DEV__) console.warn("Impossible de lire la préférence de thème.", error);
      }
      if (active) {
        preference.current = restored;
        setMode(restored);
      }
    }
    void restoreTheme();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (mode && Platform.OS === "web") {
      document.documentElement.style.colorScheme = mode;
      document.documentElement.style.backgroundColor = themes[mode].gradient.colors[0];
    }
  }, [mode]);

  const toggleTheme = useCallback(() => {
    const next = preference.current === "dark" ? "light" : "dark";
    preference.current = next;
    setMode(next);

    pendingWrite.current = pendingWrite.current.then(async () => {
      try {
        await AsyncStorage.setItem(THEME_STORAGE_KEY, next);
      } catch (error) {
        if (__DEV__) console.warn("Impossible d’enregistrer la préférence de thème.", error);
      }
    });
  }, []);

  if (mode === null) return null;

  return (
    <ThemeContext.Provider value={{ ...themes[mode], mode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error("useTheme must be used within ThemeProvider.");
  return theme;
}
