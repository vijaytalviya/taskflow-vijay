import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Container,
  IconButton,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import { Link as RouterLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/AuthProvider";
import { useColorMode } from "../lib/color-mode";

export default function AppShell() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { auth, logout } = useAuth();
  const { mode, toggleMode } = useColorMode();

  return (
    <Box sx={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <AppBar
        position="static"
        elevation={0}
        sx={{
          backgroundColor: "#0052CC",
          color: "#FFFFFF",
          boxShadow: "0 2px 0 rgba(9,30,66,0.18)",
          flexShrink: 0,
        }}
      >
        <Toolbar sx={{ minHeight: { xs: "60px", sm: "64px" }, px: 0 }}>
          <Container
            maxWidth="xl"
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              px: { xs: 2, sm: 3 },
            }}
          >
            <Stack direction="row" spacing={2} alignItems="center">
              <Button
                component={RouterLink}
                to="/projects"
                sx={{
                  textTransform: "none",
                  p: 0,
                  minWidth: 0,
                  color: "#FFFFFF",
                  fontWeight: 700,
                  fontSize: { xs: "1rem", sm: "1.1rem" },
                  "&:hover": {
                    color: "rgba(255,255,255,0.85)",
                    backgroundColor: "transparent",
                  },
                }}
              >
                TaskFlow
              </Button>
            </Stack>
            <Stack
              direction="row"
              spacing={{ xs: 1, sm: 1.5 }}
              alignItems="center"
            >
              <IconButton
                onClick={toggleMode}
                size="small"
                sx={{ color: "rgba(255,255,255,0.85)" }}
              >
                {mode === "light" ? (
                  <DarkModeOutlinedIcon fontSize="small" />
                ) : (
                  <LightModeOutlinedIcon fontSize="small" />
                )}
              </IconButton>
              <Avatar
                sx={{
                  width: 36,
                  height: 36,
                  fontSize: "0.8rem",
                  bgcolor: "rgba(255,255,255,0.25)",
                  color: "#FFFFFF",
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {auth?.user.name.slice(0, 1)}
              </Avatar>
              <Box sx={{ display: { xs: "none", sm: "block" }, minWidth: 0 }}>
                <Typography
                  variant="body2"
                  sx={{
                    color: "#FFFFFF",
                    lineHeight: 1.2,
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                  }}
                >
                  {auth?.user.name}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    display: { xs: "none", md: "block" },
                    color: "rgba(255,255,255,0.72)",
                    lineHeight: 1.1,
                    whiteSpace: "nowrap",
                  }}
                >
                  {auth?.user.email}
                </Typography>
              </Box>
              <Button
                startIcon={<LogoutRoundedIcon fontSize="small" />}
                onClick={async () => {
                  await logout();
                  queryClient.clear();
                  navigate("/login", { replace: true });
                }}
                sx={{
                  color: "rgba(255,255,255,0.85)",
                  textTransform: "none",
                  fontSize: "0.85rem",
                  minWidth: 0,
                  px: { xs: 1, sm: 1.25 },
                  "&:hover": {
                    color: "#FFFFFF",
                    backgroundColor: "rgba(255,255,255,0.1)",
                  },
                }}
              >
                <Box
                  component="span"
                  sx={{ display: { xs: "none", sm: "inline" } }}
                >
                  Logout
                </Box>
              </Button>
            </Stack>
          </Container>
        </Toolbar>
      </AppBar>
      <Box
        sx={{
          flex: 1,
          overflow: "hidden",
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Container
          maxWidth="xl"
          sx={{
            flex: 1,
            py: { xs: 2, md: 3 },
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
            overflow: "hidden",
          }}
        >
          <Outlet />
        </Container>
      </Box>
    </Box>
  );
}
