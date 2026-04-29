import React, { createContext, useContext, useMemo } from "react";
import { Uniwind } from "uniwind";

// Force light theme only
Uniwind.setTheme("light");

type AppThemeContextType = {
  currentTheme: string;
  isLight: boolean;
};

const AppThemeContext = createContext<AppThemeContextType | undefined>(undefined);

export const AppThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const value = useMemo(
    () => ({
      currentTheme: "light",
      isLight: true,
    }),
    [],
  );

  return <AppThemeContext.Provider value={value}>{children}</AppThemeContext.Provider>;
};

export function useAppTheme() {
  const context = useContext(AppThemeContext);
  if (!context) {
    throw new Error("useAppTheme must be used within AppThemeProvider");
  }
  return context;
}
