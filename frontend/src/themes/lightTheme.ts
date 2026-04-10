import type { ThemeOptions } from "@mui/material/styles";

export const lightThemeOptions: ThemeOptions = {
  palette: {
    mode: "light",
    primary: {
      main: "#0052CC",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#FF5630",
      contrastText: "#FFFFFF",
    },
    background: {
      default: "#F4F5F7",
      paper: "#FFFFFF",
    },
    text: {
      primary: "#172B4D",
      secondary: "#42526E",
    },
    divider: "#DFE1E6",
  },
};
