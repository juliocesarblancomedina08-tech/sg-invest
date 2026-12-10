"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode
} from "react";

type Theme = "light" | "dark";

type ThemeContextType = {
  theme: Theme;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
const THEME_STORAGE_KEY = "sg-invest-theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    // Sincronizamos el estado de React con lo que el script del Layout ya pintó en el HTML
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) as Theme | null;
    const currentTheme = (document.documentElement.dataset.theme as Theme) || "light";
    
    setTheme(savedTheme || currentTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((currentTheme) => {
      const newTheme = currentTheme === "light" ? "dark" : "light";
      
      // Cambiamos el atributo en el HTML para que el CSS reaccione
      document.documentElement.dataset.theme = newTheme;

      try {
        localStorage.setItem(THEME_STORAGE_KEY, newTheme);
      } catch {
        // Si falla el guardado (ej. modo incógnito), el tema igual funciona en esta sesión
      }

      return newTheme;
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme debe utilizarse dentro de ThemeProvider");
  }
  return context;
}
