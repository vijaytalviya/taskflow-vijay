const AUTH_TOKEN_KEY = "taskflow.auth-token";

export function readStoredToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function writeStoredToken(token: string | null) {
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    return;
  }

  localStorage.removeItem(AUTH_TOKEN_KEY);
}
