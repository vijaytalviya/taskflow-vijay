import "dotenv/config";
import cors from "cors";
import express from "express";
import { randomUUID } from "crypto";

const app = express();
const port = Number(process.env.PORT || 4001);
const allowedOrigins = (
  process.env.CLIENT_ORIGINS ||
  [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3100",
    "http://127.0.0.1:5173",
  ].join(",")
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

function isLocalDevOrigin(origin) {
  try {
    const { hostname } = new URL(origin);
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        isLocalDevOrigin(origin)
      ) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
  }),
);
app.use(express.json());

const users = [
  {
    id: randomUUID(),
    name: "Test User",
    email: "test@example.com",
    password: "password123",
  },
  {
    id: randomUUID(),
    name: "Alex Johnson",
    email: "alex@example.com",
    password: "password123",
  },
];

const projects = [
  {
    id: randomUUID(),
    name: "Website Redesign",
    description: "Q2 project",
    owner_id: users[0].id,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const projectMembers = [
  { project_id: projects[0].id, user_id: users[0].id, role: "owner" },
  { project_id: projects[0].id, user_id: users[1].id, role: "member" },
];

const tasks = [
  {
    id: randomUUID(),
    project_id: projects[0].id,
    title: "Plan content hierarchy",
    description: "Define landing page sections and messaging order.",
    status: "todo",
    priority: "high",
    assignee_id: users[0].id,
    due_date: "2026-04-15",
    position: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: randomUUID(),
    project_id: projects[0].id,
    title: "Build responsive hero",
    description: "Implement hero layout for mobile and desktop.",
    status: "in_progress",
    priority: "medium",
    assignee_id: users[1].id,
    due_date: "2026-04-18",
    position: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: randomUUID(),
    project_id: projects[0].id,
    title: "Review analytics baseline",
    description: "Capture current conversion metrics.",
    status: "done",
    priority: "low",
    assignee_id: users[0].id,
    due_date: "2026-04-10",
    position: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const tokenMap = new Map();

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

function issueToken(userId) {
  const token = `${userId}.${randomUUID()}`;
  tokenMap.set(token, userId);
  return token;
}

function getUserByToken(request) {
  const authHeader = request.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.slice(7);
  const userId = tokenMap.get(token);
  return users.find((user) => user.id === userId) || null;
}

function authGuard(request, response, next) {
  const user = getUserByToken(request);

  if (!user) {
    response.status(401).json({ error: "unauthorized" });
    return;
  }

  request.user = user;
  next();
}

function validation(response, fields) {
  response.status(400).json({ error: "validation failed", fields });
}

function hasProjectAccess(projectId, userId) {
  const project = projects.find((item) => item.id === projectId);

  if (!project) {
    return false;
  }

  if (project.owner_id === userId) {
    return true;
  }

  return projectMembers.some(
    (member) => member.project_id === projectId && member.user_id === userId,
  );
}

function projectMembersPayload(projectId) {
  return projectMembers
    .filter((member) => member.project_id === projectId)
    .map((member) => {
      const user = users.find((u) => u.id === member.user_id);
      if (!user) {
        return null;
      }
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: member.role,
      };
    })
    .filter(Boolean);
}

function taskPayload(task) {
  const assignee = users.find((user) => user.id === task.assignee_id);
  return {
    ...task,
    assignee_name: assignee ? assignee.name : null,
  };
}

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.post("/auth/register", (request, response) => {
  const { name, email, password } = request.body || {};
  const fields = {};

  if (!name || String(name).trim().length < 2) {
    fields.name = "must be at least 2 characters";
  }

  if (!email || !String(email).includes("@")) {
    fields.email = "must be a valid email";
  }

  if (!password || String(password).length < 8) {
    fields.password = "must be at least 8 characters";
  }

  if (Object.keys(fields).length) {
    validation(response, fields);
    return;
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = users.find(
    (user) => user.email.toLowerCase() === normalizedEmail,
  );

  if (existing) {
    validation(response, { email: "is already registered" });
    return;
  }

  const user = {
    id: randomUUID(),
    name: String(name).trim(),
    email: normalizedEmail,
    password: String(password),
  };

  users.push(user);

  projects.forEach((project) => {
    const alreadyMember = projectMembers.some(
      (member) =>
        member.project_id === project.id && member.user_id === user.id,
    );

    if (!alreadyMember) {
      projectMembers.push({
        project_id: project.id,
        user_id: user.id,
        role: "member",
      });
    }
  });

  const token = issueToken(user.id);
  response.status(201).json({ token, user: publicUser(user) });
});

app.post("/auth/login", (request, response) => {
  const { email, password } = request.body || {};
  const user = users.find(
    (item) =>
      item.email.toLowerCase() ===
      String(email || "")
        .trim()
        .toLowerCase(),
  );

  if (!user || user.password !== password) {
    response.status(401).json({ error: "unauthorized" });
    return;
  }

  const token = issueToken(user.id);
  response.json({ token, user: publicUser(user) });
});

app.get("/auth/me", authGuard, (request, response) => {
  response.json({ user: publicUser(request.user) });
});

app.post("/auth/logout", authGuard, (request, response) => {
  const authHeader = request.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    tokenMap.delete(token);
  }

  response.status(204).send();
});

app.get("/projects", authGuard, (request, response) => {
  const visible = projects.filter((project) =>
    hasProjectAccess(project.id, request.user.id),
  );
  response.json({ projects: visible });
});

app.post("/projects", authGuard, (request, response) => {
  const { name, description } = request.body || {};

  if (!name || String(name).trim().length < 2) {
    validation(response, { name: "must be at least 2 characters" });
    return;
  }

  const now = new Date().toISOString();
  const project = {
    id: randomUUID(),
    name: String(name).trim(),
    description: description ? String(description) : null,
    owner_id: request.user.id,
    created_at: now,
    updated_at: now,
  };

  projects.push(project);
  projectMembers.push({
    project_id: project.id,
    user_id: request.user.id,
    role: "owner",
  });
  response.status(201).json(project);
});

app.get("/projects/:id", authGuard, (request, response) => {
  const project = projects.find((item) => item.id === request.params.id);

  if (!project || !hasProjectAccess(project.id, request.user.id)) {
    response.status(404).json({ error: "not found" });
    return;
  }

  const data = {
    ...project,
    members: projectMembersPayload(project.id),
    tasks: tasks
      .filter((task) => task.project_id === project.id)
      .sort((a, b) => a.position - b.position)
      .map(taskPayload),
  };

  response.json(data);
});

app.patch("/projects/:id", authGuard, (request, response) => {
  const project = projects.find((item) => item.id === request.params.id);

  if (!project) {
    response.status(404).json({ error: "not found" });
    return;
  }

  if (project.owner_id !== request.user.id) {
    response.status(403).json({ error: "forbidden" });
    return;
  }

  const nextName = request.body?.name;
  const nextDescription = request.body?.description;

  if (nextName !== undefined && String(nextName).trim().length < 2) {
    validation(response, { name: "must be at least 2 characters" });
    return;
  }

  if (nextName !== undefined) {
    project.name = String(nextName).trim();
  }

  if (nextDescription !== undefined) {
    project.description = nextDescription ? String(nextDescription) : null;
  }

  project.updated_at = new Date().toISOString();
  response.json(project);
});

app.delete("/projects/:id", authGuard, (request, response) => {
  const index = projects.findIndex((item) => item.id === request.params.id);

  if (index === -1) {
    response.status(404).json({ error: "not found" });
    return;
  }

  if (projects[index].owner_id !== request.user.id) {
    response.status(403).json({ error: "forbidden" });
    return;
  }

  const projectId = projects[index].id;
  projects.splice(index, 1);

  for (let i = projectMembers.length - 1; i >= 0; i -= 1) {
    if (projectMembers[i].project_id === projectId) {
      projectMembers.splice(i, 1);
    }
  }

  for (let i = tasks.length - 1; i >= 0; i -= 1) {
    if (tasks[i].project_id === projectId) {
      tasks.splice(i, 1);
    }
  }

  response.status(204).send();
});

app.get("/projects/:id/tasks", authGuard, (request, response) => {
  const project = projects.find((item) => item.id === request.params.id);

  if (!project || !hasProjectAccess(project.id, request.user.id)) {
    response.status(404).json({ error: "not found" });
    return;
  }

  const status =
    typeof request.query.status === "string" ? request.query.status : null;
  const assignee =
    typeof request.query.assignee === "string" ? request.query.assignee : null;

  const filtered = tasks
    .filter((task) => task.project_id === project.id)
    .filter((task) => (status ? task.status === status : true))
    .filter((task) => (assignee ? task.assignee_id === assignee : true))
    .sort((a, b) => a.position - b.position)
    .map(taskPayload);

  response.json({ tasks: filtered });
});

app.post("/projects/:id/tasks", authGuard, (request, response) => {
  const project = projects.find((item) => item.id === request.params.id);

  if (!project || !hasProjectAccess(project.id, request.user.id)) {
    response.status(404).json({ error: "not found" });
    return;
  }

  const { title, description, priority, status, assignee_id, due_date } =
    request.body || {};
  const fields = {};

  if (!title || String(title).trim().length < 2) {
    fields.title = "must be at least 2 characters";
  }

  if (!["low", "medium", "high"].includes(priority)) {
    fields.priority = "must be one of low, medium, high";
  }

  if (
    status !== undefined &&
    !["todo", "in_progress", "done"].includes(status)
  ) {
    fields.status = "must be one of todo, in_progress, done";
  }

  if (
    assignee_id &&
    !projectMembers.some(
      (member) =>
        member.project_id === project.id && member.user_id === assignee_id,
    )
  ) {
    fields.assignee_id = "must belong to this project";
  }

  if (Object.keys(fields).length) {
    validation(response, fields);
    return;
  }

  const position =
    Math.max(
      -1,
      ...tasks
        .filter((task) => task.project_id === project.id)
        .map((task) => task.position),
    ) + 1;
  const now = new Date().toISOString();

  const task = {
    id: randomUUID(),
    project_id: project.id,
    title: String(title).trim(),
    description: description ? String(description) : null,
    status: status || "todo",
    priority,
    assignee_id: assignee_id || null,
    due_date: due_date || null,
    position,
    created_at: now,
    updated_at: now,
  };

  tasks.push(task);
  response.status(201).json(taskPayload(task));
});

app.patch("/tasks/:id", authGuard, (request, response) => {
  const task = tasks.find((item) => item.id === request.params.id);

  if (!task) {
    response.status(404).json({ error: "not found" });
    return;
  }

  if (!hasProjectAccess(task.project_id, request.user.id)) {
    response.status(404).json({ error: "not found" });
    return;
  }

  const fields = {};
  const next = request.body || {};

  if (next.title !== undefined && String(next.title).trim().length < 2) {
    fields.title = "must be at least 2 characters";
  }

  if (
    next.status !== undefined &&
    !["todo", "in_progress", "done"].includes(next.status)
  ) {
    fields.status = "must be one of todo, in_progress, done";
  }

  if (
    next.priority !== undefined &&
    !["low", "medium", "high"].includes(next.priority)
  ) {
    fields.priority = "must be one of low, medium, high";
  }

  if (
    next.assignee_id &&
    !projectMembers.some(
      (member) =>
        member.project_id === task.project_id &&
        member.user_id === next.assignee_id,
    )
  ) {
    fields.assignee_id = "must belong to this project";
  }

  if (Object.keys(fields).length) {
    validation(response, fields);
    return;
  }

  if (next.title !== undefined) task.title = String(next.title).trim();
  if (next.description !== undefined)
    task.description = next.description ? String(next.description) : null;
  if (next.status !== undefined) task.status = next.status;
  if (next.priority !== undefined) task.priority = next.priority;
  if (next.assignee_id !== undefined)
    task.assignee_id = next.assignee_id || null;
  if (next.due_date !== undefined) task.due_date = next.due_date || null;
  if (
    next.position !== undefined &&
    Number.isInteger(next.position) &&
    next.position >= 0
  )
    task.position = next.position;
  task.updated_at = new Date().toISOString();

  response.json(taskPayload(task));
});

app.delete("/tasks/:id", authGuard, (request, response) => {
  const index = tasks.findIndex((item) => item.id === request.params.id);

  if (index === -1) {
    response.status(404).json({ error: "not found" });
    return;
  }

  if (!hasProjectAccess(tasks[index].project_id, request.user.id)) {
    response.status(404).json({ error: "not found" });
    return;
  }

  tasks.splice(index, 1);
  response.status(204).send();
});

app.use((_request, response) => {
  response.status(404).json({ error: "not found" });
});

const server = app.listen(port, () => {
  console.log(`TaskFlow mock API listening on ${port}`);
});

server.on("error", (error) => {
  if (error?.code === "EADDRINUSE") {
    console.error(
      `Port ${port} is already in use. Start with an explicit PORT, for example: PORT=4001 npm run dev`,
    );
    process.exit(1);
    return;
  }

  throw error;
});
