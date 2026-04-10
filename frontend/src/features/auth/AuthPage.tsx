import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  login as loginRequest,
  register as registerRequest,
  toApiError,
} from "../../lib/api";
import { useAuth } from "./AuthProvider";

type Mode = "login" | "register";

const initialLogin = { email: "", password: "" };
const initialRegister = { name: "", email: "", password: "" };

export default function AuthPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [loginForm, setLoginForm] = useState(initialLogin);
  const [registerForm, setRegisterForm] = useState(initialRegister);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const authMutation = useMutation({
    mutationFn: async () =>
      mode === "login"
        ? loginRequest(loginForm)
        : registerRequest(registerForm),
    onSuccess: (data) => {
      login(data);
      navigate("/projects", { replace: true });
    },
    onError: (error) => {
      const apiError = toApiError(error);
      setFormError(apiError.error);
      setFieldErrors(apiError.fields ?? {});
    },
  });

  function validate() {
    const errors: Record<string, string> = {};
    const activeForm = mode === "login" ? loginForm : registerForm;

    if (mode === "register" && registerForm.name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters.";
    }

    if (!activeForm.email.trim()) {
      errors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(activeForm.email)) {
      errors.email = "Enter a valid email address.";
    }

    if (!activeForm.password) {
      errors.password = "Password is required.";
    } else if (mode === "register" && activeForm.password.length < 8) {
      errors.password = "Password must be at least 8 characters.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function submit() {
    setFormError(null);

    if (!validate()) {
      return;
    }

    authMutation.mutate();
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        py: { xs: 4, md: 8 },
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "grid",
            gap: 3,
            gridTemplateColumns: { xs: "1fr", md: "1.1fr 0.9fr" },
            alignItems: "stretch",
          }}
        >
          <Box
            sx={{
              p: { xs: 1, md: 4 },
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 2,
            }}
          >
            <Typography
              variant="overline"
              sx={{ letterSpacing: 3, color: "primary.main" }}
            >
              TaskFlow
            </Typography>
            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: "2.5rem", md: "4.25rem" },
                lineHeight: 1.02,
              }}
            >
              A real task system with the edges left in.
            </Typography>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              sx={{ pt: 2 }}
            >
              <Card
                sx={{
                  flex: 1,
                  backgroundColor: "background.paper",
                  backdropFilter: "blur(12px)",
                }}
              >
                <CardContent>
                  <Typography variant="subtitle2">Seed account</Typography>
                  <Typography variant="body2" color="text.secondary">
                    test@example.com
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    password123
                  </Typography>
                </CardContent>
              </Card>
            </Stack>
          </Box>

          <Card
            sx={{
              backgroundColor: "background.paper",
              backdropFilter: "blur(18px)",
              boxShadow: "0 24px 80px rgba(22, 35, 25, 0.12)",
            }}
          >
            <CardContent sx={{ p: { xs: 3, md: 4 } }}>
              <Tabs
                value={mode}
                onChange={(_event, value) => {
                  setMode(value);
                  setFieldErrors({});
                  setFormError(null);
                }}
              >
                <Tab label="Login" value="login" />
                <Tab label="Register" value="register" />
              </Tabs>
              <Stack spacing={2.5} sx={{ mt: 3 }}>
                {formError ? <Alert severity="error">{formError}</Alert> : null}
                {mode === "register" ? (
                  <TextField
                    label="Name"
                    value={registerForm.name}
                    onChange={(event) =>
                      setRegisterForm((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                    error={Boolean(fieldErrors.name)}
                    helperText={fieldErrors.name}
                    fullWidth
                  />
                ) : null}
                <TextField
                  label="Email"
                  value={
                    mode === "login" ? loginForm.email : registerForm.email
                  }
                  onChange={(event) =>
                    mode === "login"
                      ? setLoginForm((current) => ({
                          ...current,
                          email: event.target.value,
                        }))
                      : setRegisterForm((current) => ({
                          ...current,
                          email: event.target.value,
                        }))
                  }
                  error={Boolean(fieldErrors.email)}
                  helperText={fieldErrors.email}
                  fullWidth
                />
                <TextField
                  label="Password"
                  type="password"
                  value={
                    mode === "login"
                      ? loginForm.password
                      : registerForm.password
                  }
                  onChange={(event) =>
                    mode === "login"
                      ? setLoginForm((current) => ({
                          ...current,
                          password: event.target.value,
                        }))
                      : setRegisterForm((current) => ({
                          ...current,
                          password: event.target.value,
                        }))
                  }
                  error={Boolean(fieldErrors.password)}
                  helperText={fieldErrors.password}
                  fullWidth
                />
                <Button
                  variant="contained"
                  size="large"
                  onClick={submit}
                  disabled={authMutation.isPending}
                  sx={{ minHeight: 52 }}
                >
                  {authMutation.isPending ? (
                    <CircularProgress size={22} color="inherit" />
                  ) : mode === "login" ? (
                    "Log in"
                  ) : (
                    "Create account"
                  )}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Box>
      </Container>
    </Box>
  );
}
