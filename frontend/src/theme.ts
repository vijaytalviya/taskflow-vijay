import { createTheme } from "@mui/material";
import type { ThemeOptions } from "@mui/material/styles";
import { darkThemeOptions } from "./themes/darkTheme";
import { lightThemeOptions } from "./themes/lightTheme";

type AppThemeMode = "light" | "dark";

const sharedThemeOptions: ThemeOptions = {
  shape: {
    borderRadius: 3,
  },
  typography: {
    fontFamily:
      '"Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", sans-serif',
    fontWeightMedium: 500,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: "none", fontWeight: 500 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 3 },
      },
    },
  },
};

export function createAppTheme(mode: AppThemeMode) {
  const modeThemeOptions =
    mode === "light" ? lightThemeOptions : darkThemeOptions;

  return createTheme({
    ...sharedThemeOptions,
    ...modeThemeOptions,
  });
}
