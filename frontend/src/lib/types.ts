export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

export type AuthResponse = {
  token?: string;
  user: AuthUser;
};

export type Project = {
  id: string;
  name: string;
  description: string | null;
  owner_id: string;
  created_at: string;
};

export type ProjectMember = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export type Task = {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assignee_id: string | null;
  assignee_name?: string | null;
  due_date: string | null;
  position: number;
  created_at: string;
  updated_at: string;
};

export type ProjectDetail = Project & {
  members: ProjectMember[];
  tasks: Task[];
};

export type ApiError = {
  error: string;
  fields?: Record<string, string>;
};
