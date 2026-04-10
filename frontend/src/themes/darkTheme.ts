import type { ThemeOptions } from "@mui/material/styles";

export const darkThemeOptions: ThemeOptions = {
  palette: {
    mode: "dark",
    primary: {
      main: "#4C9AFF",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#FF5630",
      contrastText: "#FFFFFF",
    },
    background: {
      default: "#1D2125",
      paper: "#22272B",
    },
    text: {
      primary: "#B6C2CF",
      secondary: "#8C9BAB",
    },
    divider: "#2C333A",
  },
};
