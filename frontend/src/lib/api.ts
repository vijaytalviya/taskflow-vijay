import axios from "axios";
import { ApiError, AuthResponse, Project, ProjectDetail, Task } from "./types";
import { readStoredToken } from "./auth-storage";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:4001",
});

api.interceptors.request.use((config) => {
  const token = readStoredToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export function toApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error) && error.response?.data) {
    return error.response.data as ApiError;
  }

  return { error: "Something went wrong." };
}

export async function login(payload: { email: string; password: string }) {
  const response = await api.post<AuthResponse>("/auth/login", payload);
  return response.data;
}

export async function register(payload: {
  name: string;
  email: string;
  password: string;
}) {
  const response = await api.post<AuthResponse>("/auth/register", payload);
  return response.data;
}

export async function fetchCurrentUser() {
  const response = await api.get<AuthResponse>("/auth/me");
  return response.data;
}

export async function logout() {
  await api.post("/auth/logout");
}

export async function fetchProjects() {
  const response = await api.get<{ projects: Project[] }>("/projects");
  return response.data.projects;
}

export async function createProject(payload: {
  name: string;
  description: string;
}) {
  const response = await api.post<Project>("/projects", payload);
  return response.data;
}

export async function fetchProject(projectId: string) {
  const response = await api.get<ProjectDetail>(`/projects/${projectId}`);
  return response.data;
}

export async function createTask(
  projectId: string,
  payload: {
    title: string;
    description: string;
    priority: string;
    status: string;
    assignee_id: string | null;
    due_date: string | null;
  },
) {
  const response = await api.post<Task>(
    `/projects/${projectId}/tasks`,
    payload,
  );
  return response.data;
}

export async function updateTask(
  taskId: string,
  payload: Partial<
    Pick<
      Task,
      | "title"
      | "description"
      | "status"
      | "priority"
      | "assignee_id"
      | "due_date"
      | "position"
    >
  >,
) {
  const response = await api.patch<Task>(`/tasks/${taskId}`, payload);
  return response.data;
}

export async function deleteTask(taskId: string) {
  await api.delete(`/tasks/${taskId}`);
}
