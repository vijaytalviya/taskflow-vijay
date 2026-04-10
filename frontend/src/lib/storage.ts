const MODE_KEY = "taskflow.mode";

export function readStoredMode() {
  return localStorage.getItem(MODE_KEY) === "dark" ? "dark" : "light";
}

export function writeStoredMode(mode: "light" | "dark") {
  localStorage.setItem(MODE_KEY, mode);
}
