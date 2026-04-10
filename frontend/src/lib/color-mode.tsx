import { createContext, useContext, useEffect, useState } from "react";
import { readStoredMode, writeStoredMode } from "./storage";

type ColorModeContextValue = {
  mode: "light" | "dark";
  toggleMode: () => void;
};

const ColorModeContext = createContext<ColorModeContextValue | undefined>(
  undefined,
);

export function ColorModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<"light" | "dark">(() => readStoredMode());

  useEffect(() => {
    writeStoredMode(mode);
  }, [mode]);

  return (
    <ColorModeContext.Provider
      value={{
        mode,
        toggleMode: () =>
          setMode((currentMode) =>
            currentMode === "light" ? "dark" : "light",
          ),
      }}
    >
      {children}
    </ColorModeContext.Provider>
  );
}

export function useColorMode() {
  const context = useContext(ColorModeContext);

  if (!context) {
    throw new Error("useColorMode must be used within ColorModeProvider");
  }

  return context;
}
